import { z } from 'zod'
import {
  AddressSchema,
  DeliverySlotDaySchema,
  OrderSchema,
  PaymentMethodSchema,
  PaymentResultSchema,
  SlotHoldSchema,
  type CreateAddressRequest,
  type CreateOrderRequest,
  type PaymentRequest,
} from '@/domain/models'
import { apiRequest } from '@/services/api/client'

export function fetchAddresses(signal?: AbortSignal) {
  return apiRequest('/addresses', { schema: z.array(AddressSchema), signal: signal ?? null })
}

export function fetchDeliverySlots(addressId: string, signal?: AbortSignal) {
  return apiRequest('/delivery-slots', { schema: z.array(DeliverySlotDaySchema), query: { addressId }, signal: signal ?? null })
}

export function fetchPaymentMethods(signal?: AbortSignal) {
  return apiRequest('/payment-methods', { schema: z.array(PaymentMethodSchema), signal: signal ?? null })
}

export function createOrder(request: CreateOrderRequest) {
  return apiRequest('/orders', { method: 'POST', body: request, schema: OrderSchema })
}

/** How long the app waits for a payment response before checking its status instead. */
export const PAYMENT_TIMEOUT_MS = 10_000

export function payForOrder(request: PaymentRequest) {
  return apiRequest('/payments', { method: 'POST', body: request, schema: PaymentResultSchema, timeoutMs: PAYMENT_TIMEOUT_MS })
}

/** What happened to a payment attempt (after a timeout or dropped connection). 404 = it never went through. */
export function fetchPaymentStatus(idempotencyKey: string) {
  return apiRequest(`/payments/${encodeURIComponent(idempotencyKey)}`, { schema: PaymentResultSchema, timeoutMs: PAYMENT_TIMEOUT_MS })
}

/** Simulated bank verification: approve or cancel a payment that requires action. */
export function confirmPayment(paymentId: string, approved: boolean) {
  return apiRequest(`/payments/${encodeURIComponent(paymentId)}/confirm`, {
    method: 'POST',
    body: { approved },
    schema: PaymentResultSchema,
    timeoutMs: PAYMENT_TIMEOUT_MS,
  })
}

export function createAddress(request: CreateAddressRequest) {
  return apiRequest('/addresses', { method: 'POST', body: request, schema: AddressSchema })
}

/** Holds (or renews the hold on) a delivery time. 409 slot_unavailable when it's been booked. */
export function holdDeliverySlot(request: { slotId: string; addressId: string }) {
  return apiRequest('/delivery-slots/hold', { method: 'POST', body: request, schema: SlotHoldSchema })
}
