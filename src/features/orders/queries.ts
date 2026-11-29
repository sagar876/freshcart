import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchOrder, fetchOrders } from './api'

export const orderKeys = {
  all: ['orders'] as const,
  detail: (id: string) => [...orderKeys.all, id] as const,
  history: (customerId: string) => [...orderKeys.all, 'history', customerId] as const,
}

export const orderOptions = (id: string) =>
  queryOptions({ queryKey: orderKeys.detail(id), queryFn: ({ signal }) => fetchOrder(id, signal), staleTime: 60_000 })

export const useOrder = (id: string | null) => useQuery({ ...orderOptions(id ?? ''), enabled: Boolean(id) })

/** Order history for the signed-in customer; nothing is fetched for guests. */
export const useOrderHistory = (customerId: string | null) =>
  useQuery({
    queryKey: orderKeys.history(customerId ?? ''),
    queryFn: ({ signal }) => fetchOrders(customerId ?? '', signal),
    enabled: Boolean(customerId),
    staleTime: 30_000,
  })
