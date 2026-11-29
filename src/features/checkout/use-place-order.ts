import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { CreateOrderRequest, DeclineReason, Order, PaymentInstrument, PaymentResult } from '@/domain/models'
import type { CardFormValues } from '@/domain/validation/card'
import { useSessionStore } from '@/features/account/session-store'
import { useCartStore } from '@/features/cart/cart-store'
import { cartKeys, useCartQuote } from '@/features/cart/queries'
import { orderKeys } from '@/features/orders/queries'
import { productKeys } from '@/features/products/queries'
import { stableHash } from '@/lib/hash'
import { AppError, isApiError, toAppError } from '@/lib/errors'
import { paymentGateway } from '@/services/payments/payment-gateway'
import { confirmPayment, createOrder, fetchPaymentStatus, payForOrder } from './api'
import { useCheckoutStore } from './checkout-store'

/** How the shopper chose to pay. Card details are read only at the moment of tokenisation, never stored. */
export type PaymentChoice =
  | { kind: 'saved_card'; paymentMethodId: string }
  | { kind: 'new_card'; readCard: () => CardFormValues }
  | { kind: 'apple_pay' }
  | { kind: 'cash_on_delivery' }

export type PlaceOrderOutcome =
  | { status: 'confirmed'; order: Order }
  | { status: 'declined'; order: Order; reason: DeclineReason }
  | { status: 'requires_action'; order: Order; paymentId: string }
  | { status: 'cancelled'; order: Order }

const STATUS_CHECK_ATTEMPTS = 4
const STATUS_CHECK_INTERVAL_MS = 2_000
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * After a timeout or dropped connection we don't know if the payment went
 * through, so ask. 404 = it never happened (safe to retry with the same key).
 */
async function resolveUnknownPayment(idempotencyKey: string): Promise<PaymentResult> {
  for (let attempt = 0; attempt < STATUS_CHECK_ATTEMPTS; attempt++) {
    try {
      return await fetchPaymentStatus(idempotencyKey)
    } catch (error) {
      if (toAppError(error).code === 'not_found') break
      await wait(STATUS_CHECK_INTERVAL_MS)
    }
  }
  throw new AppError('network', 'Payment status unknown', {
    apiCode: 'payment_unconfirmed',
    userMessage: "We couldn't confirm your payment. You haven't been charged twice — try again and we'll pick up where you left off.",
  })
}

function toOutcome(result: PaymentResult): PlaceOrderOutcome {
  switch (result.status) {
    case 'succeeded':
      return { status: 'confirmed', order: result.order }
    case 'declined':
      return { status: 'declined', order: result.order, reason: result.reason }
    case 'requires_action':
      return { status: 'requires_action', order: result.order, paymentId: result.paymentId }
    case 'cancelled':
      return { status: 'cancelled', order: result.order }
  }
}

/**
 * Places the order and takes payment.
 * - Order creation uses a key derived from the order's contents, so repeated
 *   submits (double taps, retries) return the same order instead of a new one.
 * - Payment uses a stored idempotency key that only changes after a decline or
 *   cancellation, so a retry after a timeout can never charge twice.
 * - Card details go straight to the payment provider for a token.
 *
 * UI-relevant API errors (AppError.apiCode): price_changed, insufficient_stock
 * (cart re-quoted automatically), slot_unavailable, address_not_deliverable,
 * promo_invalid, payment_unconfirmed, and provider card errors.
 */
export interface PlaceOrderOptions {
  /**
   * Called when an order is confirmed, even if the payment screen has already
   * unmounted (the checkout redirects as soon as the cart clears).
   */
  onConfirmed?: (order: Order) => void
}

export function usePlaceOrder({ onConfirmed }: PlaceOrderOptions = {}) {
  const queryClient = useQueryClient()
  const quote = useCartQuote().data

  const finish = (outcome: PlaceOrderOutcome) => {
    queryClient.setQueryData(orderKeys.detail(outcome.order.id), outcome.order)
    const checkout = useCheckoutStore.getState()
    if (outcome.status === 'confirmed') {
      try {
        onConfirmed?.(outcome.order)
      } catch {
        // Side effects such as analytics must never block a confirmed order.
      }
      checkout.completeOrder(outcome.order.id)
      // Clear the cart only once the order is confirmed.
      useCartStore.getState().clear()
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
      void queryClient.invalidateQueries({ queryKey: [...orderKeys.all, 'history'] })
    } else if (outcome.status === 'declined' || outcome.status === 'cancelled') {
      // A new attempt (e.g. with another card) needs a fresh payment key.
      checkout.rotatePaymentKey()
    }
  }

  const place = useMutation({
    mutationKey: ['place-order'],
    mutationFn: async (choice: PaymentChoice): Promise<PlaceOrderOutcome> => {
      const cart = useCartStore.getState()
      const checkout = useCheckoutStore.getState()
      const { address, contact, slot } = checkout
      if (!address || !contact || !slot) {
        throw new AppError('validation', 'Checkout is incomplete', {
          userMessage: 'Add your delivery details and a delivery time first.',
        })
      }
      if (!quote) {
        throw new AppError('network', 'No confirmed total', {
          userMessage: "We couldn't confirm your total. Check your connection and try again — you haven't been charged.",
        })
      }

      const customerId = useSessionStore.getState().customer?.id
      const orderable = new Map(quote.breakdown.lines.map((l) => [l.productId, l.quantity]))
      const content: Omit<CreateOrderRequest, 'idempotencyKey'> = {
        lines: cart.lines.filter((l) => orderable.has(l.productId)).map((l) => ({ productId: l.productId, quantity: orderable.get(l.productId) ?? l.quantity })),
        contact,
        addressId: address.id,
        instructions: checkout.instructions,
        slotId: slot.id,
        paymentType: choice.kind === 'cash_on_delivery' ? 'cash_on_delivery' : 'online',
        ...(cart.promoCode ? { promoCode: cart.promoCode } : {}),
        expectedTotal: quote.breakdown.total,
        // Signed-in orders appear in the customer's order history.
        ...(customerId ? { customerId } : {}),
      }
      const order = await createOrder({ ...content, idempotencyKey: `${checkout.checkoutNonce}:${stableHash(JSON.stringify(content))}` })
      checkout.setPendingOrder(order.id)
      if (order.status === 'confirmed') return { status: 'confirmed', order }

      let instrument: PaymentInstrument
      if (choice.kind === 'saved_card') instrument = { type: 'saved_card', paymentMethodId: choice.paymentMethodId }
      else if (choice.kind === 'new_card') instrument = { type: 'card_token', token: (await paymentGateway.tokenizeCard(choice.readCard())).token }
      else instrument = { type: 'apple_pay', token: (await paymentGateway.tokenizeApplePay()).token }

      const idempotencyKey = checkout.ensurePaymentKey()
      try {
        return toOutcome(await payForOrder({ orderId: order.id, idempotencyKey, instrument }))
      } catch (error) {
        const appError = toAppError(error)
        if (appError.code === 'timeout' || appError.code === 'network') return toOutcome(await resolveUnknownPayment(idempotencyKey))
        throw error
      }
    },
    onSuccess: finish,
    onError: (error) => {
      if (isApiError(error, 'price_changed') || isApiError(error, 'insufficient_stock')) {
        // Nothing was created; re-quote so the shopper sees exactly what changed.
        void queryClient.invalidateQueries({ queryKey: cartKeys.all })
        void queryClient.invalidateQueries({ queryKey: productKeys.all })
      }
      if (isApiError(error, 'slot_unavailable')) {
        useCheckoutStore.getState().clearSlot()
        void queryClient.invalidateQueries({ queryKey: ['delivery-slots'] })
      }
      if (isApiError(error, 'token_used') || isApiError(error, 'invalid_token')) useCheckoutStore.getState().rotatePaymentKey()
    },
  })

  /** Simulated bank verification: approve completes the payment, cancel leaves the order unpaid. */
  const verify = useMutation({
    mutationKey: ['verify-payment'],
    mutationFn: async ({ paymentId, approved }: { paymentId: string; approved: boolean }) => toOutcome(await confirmPayment(paymentId, approved)),
    onSuccess: finish,
  })

  return { place, verify }
}

