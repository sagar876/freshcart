import { z } from 'zod'
import { CartQuoteSchema, InventoryItemSchema, type CartQuoteRequest } from '@/domain/models'
import { apiRequest } from '@/services/api/client'

export function fetchCartQuote(request: CartQuoteRequest, signal?: AbortSignal) {
  return apiRequest('/cart/quote', { method: 'POST', body: request, schema: CartQuoteSchema, signal: signal ?? null })
}

export function fetchInventory(productIds: readonly string[], signal?: AbortSignal) {
  return apiRequest('/inventory', {
    schema: z.array(InventoryItemSchema),
    query: { ids: productIds },
    signal: signal ?? null,
  })
}
