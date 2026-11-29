import { z } from 'zod'

export const AddressSchema = z.object({
  id: z.string(),
  label: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  building: z.string(),
  street: z.string(),
  area: z.string(),
  city: z.string(),
  landmark: z.string().optional(),
  isDefault: z.boolean(),
  /** False when the address is outside the delivery zone. */
  deliverable: z.boolean(),
})
export type Address = z.infer<typeof AddressSchema>

export const DeliverySlotSchema = z.object({
  id: z.string(),
  kind: z.enum(['express', 'scheduled']),
  /** ISO 8601 with Dubai offset. */
  start: z.string(),
  end: z.string(),
  /** Calendar date in Dubai, YYYY-MM-DD. */
  date: z.string(),
  label: z.string(),
  available: z.boolean(),
})
export type DeliverySlot = z.infer<typeof DeliverySlotSchema>

export const DeliverySlotDaySchema = z.object({
  date: z.string(),
  label: z.string(),
  slots: z.array(DeliverySlotSchema),
})
export type DeliverySlotDay = z.infer<typeof DeliverySlotDaySchema>

export const SlotHoldSchema = z.object({
  slot: DeliverySlotSchema,
  /** ISO time the hold ends; the time must be confirmed before then. */
  heldUntil: z.string(),
})
export type SlotHold = z.infer<typeof SlotHoldSchema>

export const PaymentMethodSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string(),
    type: z.literal('card'),
    label: z.string(),
    brand: z.enum(['visa', 'mastercard', 'amex']),
    last4: z.string().length(4),
    expiry: z.string(),
    isDefault: z.boolean(),
  }),
  z.object({ id: z.string(), type: z.literal('apple_pay'), label: z.string(), isDefault: z.boolean() }),
  z.object({ id: z.string(), type: z.literal('cash_on_delivery'), label: z.string(), isDefault: z.boolean() }),
])
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>
export type PaymentMethodType = PaymentMethod['type']

export const CustomerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
})
export type Customer = z.infer<typeof CustomerSchema>

/** A new delivery address. `save: false` creates a one-off address (guests). */
export const CreateAddressRequestSchema = z.object({
  label: z.string().trim().min(1).max(30),
  recipientName: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  building: z.string().trim().min(1),
  street: z.string().trim().min(1),
  area: z.string().trim().min(1),
  city: z.string().trim().min(1),
  landmark: z.string().trim().optional(),
  save: z.boolean(),
})
export type CreateAddressRequest = z.infer<typeof CreateAddressRequestSchema>
