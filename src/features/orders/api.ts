import { z } from 'zod'
import { OrderSchema } from '@/domain/models'
import { apiRequest } from '@/services/api/client'

export function fetchOrder(orderId: string, signal?: AbortSignal) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}`, { schema: OrderSchema, signal: signal ?? null })
}

/** The signed-in customer's orders, newest first. */
export function fetchOrders(customerId: string, signal?: AbortSignal) {
  return apiRequest('/orders', { schema: z.array(OrderSchema), signal: signal ?? null, query: { customerId } })
}
