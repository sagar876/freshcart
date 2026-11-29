import { OrderSchema } from '@/domain/models'
import { apiRequest } from '@/services/api/client'

export function fetchOrder(orderId: string, signal?: AbortSignal) {
  return apiRequest(`/orders/${encodeURIComponent(orderId)}`, { schema: OrderSchema, signal: signal ?? null })
}
