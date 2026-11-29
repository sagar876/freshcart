import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchOrder } from './api'

export const orderKeys = {
  all: ['orders'] as const,
  detail: (id: string) => [...orderKeys.all, id] as const,
}

export const orderOptions = (id: string) =>
  queryOptions({ queryKey: orderKeys.detail(id), queryFn: ({ signal }) => fetchOrder(id, signal), staleTime: 60_000 })

export const useOrder = (id: string | null) => useQuery({ ...orderOptions(id ?? ''), enabled: Boolean(id) })
