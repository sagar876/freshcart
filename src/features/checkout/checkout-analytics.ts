import { useEffect } from 'react'
import type { DeliverySlot, PriceBreakdown } from '@/domain/models'
import { useCartSummary } from '@/features/cart/queries'
import { analytics } from '@/services/analytics/analytics-service'
import type { CustomerType, PaymentType } from '@/services/analytics/events'
import { cartLineItem, ecommerce, toAed } from '@/services/analytics/items'
import { useCheckoutStore } from './checkout-store'
import { CHECKOUT_STEPS, stepIndex, type CheckoutStepId } from './steps'

const BEGUN_KEY = 'freshcart.analytics.checkout-begun'
const BEGUN_AT_KEY = 'freshcart.analytics.checkout-begun-at'
const PURCHASES_KEY = 'freshcart.analytics.purchases'

/** Cart contents as GA4 ecommerce params, valued at the current total. */
export function useCheckoutEcommerce() {
  const summary = useCartSummary()
  const items = summary.lines.filter((l) => l.state === 'available').map((l) => cartLineItem(l))
  return ecommerce(items, toAed(summary.breakdown.total))
}

/** begin_checkout once per checkout, checkout_step_viewed on every step. */
export function useCheckoutStepAnalytics(step: CheckoutStepId) {
  const nonce = useCheckoutStore((s) => s.checkoutNonce)
  const commerce = useCheckoutEcommerce()
  const commerceRef = commerce

  // Fires once per checkout (keyed by its nonce), however often the layout re-renders.
  useEffect(() => {
    // An empty cart means the checkout just finished (or never started) — nothing to begin.
    if (commerce.items.length === 0) return
    try {
      if (sessionStorage.getItem(BEGUN_KEY) !== nonce) {
        sessionStorage.setItem(BEGUN_KEY, nonce)
        sessionStorage.setItem(BEGUN_AT_KEY, String(Date.now()))
        analytics.track('begin_checkout', commerce)
      }
    } catch {
      // Storage unavailable: skip de-duplication rather than break checkout.
    }
  }, [nonce, commerce])

  useEffect(() => {
    const index = stepIndex(step)
    analytics.track('checkout_step_viewed', { step_name: CHECKOUT_STEPS[index]?.id ?? step, step_number: index + 1 })
    // GA4 add_payment_info: the payment step was reached (not a payment attempt).
    if (step === 'payment' && commerceRef.items.length > 0) analytics.track('payment_step_reached', commerceRef)
    // Only when the step changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])
}

/** Whole days between today (Dubai) and a slot's date. */
export function daysAhead(slot: Pick<DeliverySlot, 'date'>, now = new Date()): number {
  const today = new Date(now.getTime() + 4 * 3_600_000).toISOString().slice(0, 10)
  return Math.round((Date.parse(`${slot.date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000)
}

export function trackSlotSelected(slot: DeliverySlot, commerce: ReturnType<typeof ecommerce>) {
  analytics.track('delivery_slot_selected', {
    ...commerce,
    shipping_tier: slot.kind,
    days_ahead: daysAhead(slot),
    slot_start_hour: Number(slot.start.slice(11, 13)),
  })
}

export function trackSlotUnavailable(slot: DeliverySlot, reason: 'taken_on_select' | 'taken_before_continue' | 'previous_choice_gone') {
  analytics.track('delivery_slot_unavailable', { reason, days_ahead: daysAhead(slot) })
}

export function trackDetailsCompleted(
  commerce: ReturnType<typeof ecommerce>,
  customerType: CustomerType,
  addressChoice: 'saved' | 'new',
  savedNewAddress: boolean,
) {
  analytics.track('delivery_details_completed', { ...commerce, customer_type: customerType, address_choice: addressChoice, saved_new_address: savedNewAddress })
}

/** A submit blocked by validation: which fields (keys only, never values) and how many. */
export function trackValidationFailed(form: 'delivery_details' | 'card', fieldKeys: string[]) {
  if (fieldKeys.length === 0) return
  analytics.track('form_validation_failed', { form, error_count: fieldKeys.length, fields: fieldKeys.join(',').slice(0, 100) })
}

export function trackPurchase(params: {
  orderNumber: string
  breakdown: PriceBreakdown
  items: ReturnType<typeof ecommerce>['items']
  paymentType: PaymentType
  slot: DeliverySlot
  customerType: CustomerType
  attempt: number
}) {
  // At most one purchase event per order, even if confirmation logic runs twice.
  try {
    const seen = JSON.parse(sessionStorage.getItem(PURCHASES_KEY) ?? '[]') as string[]
    if (seen.includes(params.orderNumber)) return
    sessionStorage.setItem(PURCHASES_KEY, JSON.stringify([...seen, params.orderNumber].slice(-20)))
  } catch {
    // Storage unavailable: send anyway rather than lose the purchase.
  }
  const begunAt = Number(sessionStorage.getItem(BEGUN_AT_KEY) ?? NaN)
  const shipping = params.breakdown.fees.reduce((sum, f) => sum + f.amount, 0)
  analytics.track('purchase_completed', {
    ...(Number.isFinite(begunAt) ? { checkout_duration_sec: Math.round((Date.now() - begunAt) / 1000) } : {}),
    ...ecommerce(params.items, toAed(params.breakdown.total)),
    // Prefixed so a demo order can never be mistaken for a real transaction.
    transaction_id: `DEMO-${params.orderNumber}`,
    shipping: toAed(shipping),
    tax: toAed(params.breakdown.tax?.amount ?? 0),
    payment_type: params.paymentType,
    shipping_tier: params.slot.kind,
    customer_type: params.customerType,
    attempt: params.attempt,
  })
}
