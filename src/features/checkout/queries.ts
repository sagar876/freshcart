import { queryOptions, useQuery } from '@tanstack/react-query'
import type { Address } from '@/domain/models'
import { useSessionStore } from '@/features/account/session-store'
import { useLocationStore } from '@/features/location/location-store'
import { fetchAddresses, fetchDeliverySlots, fetchPaymentMethods } from './api'

export const checkoutKeys = {
  addresses: ['addresses'] as const,
  slots: (addressId: string) => ['delivery-slots', addressId] as const,
  paymentMethods: ['payment-methods'] as const,
}

export const addressesOptions = () =>
  queryOptions({ queryKey: checkoutKeys.addresses, queryFn: ({ signal }) => fetchAddresses(signal), staleTime: 5 * 60_000 })

/** Saved addresses belong to an account: nothing is fetched for guests. */
export function useAddresses() {
  const signedIn = useSessionStore((s) => s.customer !== null)
  return useQuery({ ...addressesOptions(), enabled: signedIn })
}

/** The delivery address in use: the shopper's choice, else their default. */
export function useSelectedAddress(): { address: Address | null; isLoading: boolean; isError: boolean } {
  const selectedId = useLocationStore((s) => s.selectedAddressId)
  const { data, isLoading, isError } = useAddresses()
  const address = data?.find((a) => a.id === selectedId) ?? data?.find((a) => a.isDefault) ?? null
  return { address, isLoading, isError }
}

export const useDeliverySlots = (addressId: string | null) =>
  useQuery({
    queryKey: checkoutKeys.slots(addressId ?? ''),
    queryFn: ({ signal }) => fetchDeliverySlots(addressId ?? '', signal),
    enabled: Boolean(addressId),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  })

export const usePaymentMethods = () =>
  useQuery({ queryKey: checkoutKeys.paymentMethods, queryFn: ({ signal }) => fetchPaymentMethods(signal), staleTime: 5 * 60_000 })
