import { z } from 'zod'
import { CartLineInputSchema } from './cart'
import { AddressSchema, DeliverySlotSchema } from './checkout'
import { PriceBreakdownSchema } from './pricing'

export const OrderStatusSchema = z.enum(['pending_payment', 'confirmed', 'cancelled'])
export type OrderStatus = z.infer<typeof OrderStatusSchema>

export const OrderLineSchema = z.object({
  productId: z.string(),
  name: z.string(),
  categoryId: z.string(),
  brand: z.string(),
  unit: z.string(),
  image: z.object({ src: z.string(), alt: z.string() }),
  quantity: z.number().int().positive(),
  unitPrice: z.number().int(),
  lineTotal: z.number().int(),
})
export type OrderLine = z.infer<typeof OrderLineSchema>

/** How an order was (or will be) paid — never contains card numbers, only brand and last 4. */
export const PaymentSummarySchema = z.object({
  type: z.enum(['card', 'apple_pay', 'cash_on_delivery']),
  label: z.string(),
  brand: z.enum(['visa', 'mastercard', 'amex', 'unknown']).optional(),
  last4: z.string().length(4).optional(),
})
export type PaymentSummary = z.infer<typeof PaymentSummarySchema>

export const OrderContactSchema = z.object({ name: z.string(), email: z.string(), phone: z.string() })

export const OrderSchema = z.object({
  id: z.string(),
  /** Human-friendly reference, e.g. "FC-1129-0001". */
  number: z.string(),
  status: OrderStatusSchema,
  createdAt: z.string(),
  lines: z.array(OrderLineSchema),
  breakdown: PriceBreakdownSchema,
  contact: OrderContactSchema,
  address: AddressSchema,
  instructions: z.string(),
  slot: DeliverySlotSchema,
  /** Set when paid (or at creation for cash on delivery). */
  payment: PaymentSummarySchema.nullable(),
  /** Signed-in customer who placed it; absent for guest orders (not shown in any order history). */
  customerId: z.string().optional(),
})
export type Order = z.infer<typeof OrderSchema>

export const CreateOrderRequestSchema = z.object({
  /** Same key → same order: protects against double submits creating two orders. */
  idempotencyKey: z.string().min(8),
  lines: z.array(CartLineInputSchema).min(1),
  contact: OrderContactSchema,
  addressId: z.string(),
  instructions: z.string(),
  slotId: z.string(),
  paymentType: z.enum(['online', 'cash_on_delivery']),
  promoCode: z.string().optional(),
  /** Total the shopper agreed to; the order is refused if the server total differs. */
  expectedTotal: z.number().int(),
  /** Set when a signed-in customer checks out, so the order appears in their order history. */
  customerId: z.string().optional(),
})
export type CreateOrderRequest = z.infer<typeof CreateOrderRequestSchema>

export const PaymentInstrumentSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('saved_card'), paymentMethodId: z.string() }),
  /** A token from the payment provider — the shop's API never sees card details. */
  z.object({ type: z.literal('card_token'), token: z.string() }),
  z.object({ type: z.literal('apple_pay'), token: z.string() }),
])
export type PaymentInstrument = z.infer<typeof PaymentInstrumentSchema>

export const PaymentRequestSchema = z.object({
  orderId: z.string(),
  /** Same key → same result; protects against double charges on retry. */
  idempotencyKey: z.string().min(8),
  instrument: PaymentInstrumentSchema,
})
export type PaymentRequest = z.infer<typeof PaymentRequestSchema>

export const DECLINE_REASONS = ['insufficient_funds', 'card_declined', 'expired_card', 'processing_error'] as const
export type DeclineReason = (typeof DECLINE_REASONS)[number]

export const PaymentResultSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('succeeded'), paymentId: z.string(), order: OrderSchema }),
  z.object({ status: z.literal('declined'), paymentId: z.string(), reason: z.enum(DECLINE_REASONS), order: OrderSchema }),
  /** The bank wants the shopper to verify (simulated 3-D Secure). Confirm or cancel via /payments/:id/confirm. */
  z.object({ status: z.literal('requires_action'), paymentId: z.string(), order: OrderSchema }),
  z.object({ status: z.literal('cancelled'), paymentId: z.string(), order: OrderSchema }),
])
export type PaymentResult = z.infer<typeof PaymentResultSchema>

/** Mock payment provider (tokenisation) contracts. */
export const CardTokenRequestSchema = z.object({
  number: z.string(),
  expMonth: z.number().int(),
  expYear: z.number().int(),
  cvc: z.string(),
  name: z.string(),
})
export type CardTokenRequest = z.infer<typeof CardTokenRequestSchema>

export const PaymentTokenSchema = z.object({
  token: z.string(),
  brand: z.enum(['visa', 'mastercard', 'amex', 'unknown']),
  last4: z.string().length(4),
})
export type PaymentToken = z.infer<typeof PaymentTokenSchema>
