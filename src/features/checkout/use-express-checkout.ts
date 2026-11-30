import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/config/routes'
import type { DeliverySlot } from '@/domain/models'
import { isSavedCardExpired } from '@/domain/validation/card'
import { useSessionStore } from '@/features/account/session-store'
import { useLocationStore } from '@/features/location/location-store'
import { fetchDeliverySlots, fetchPaymentMethods, holdDeliverySlot } from './api'
import { trackDetailsCompleted, trackSlotSelected, useCheckoutEcommerce } from './checkout-analytics'
import { useCheckoutStore } from './checkout-store'
import { addressesOptions, checkoutKeys } from './queries'
import { checkoutNavState } from './steps'

/** Navigation state marking a checkout that skipped straight to payment. */
export interface ExpressCheckoutState {
  express: true
}

/**
 * Returning customers skip straight to Payment & review: their saved address,
 * a delivery time (the one they already hold, else Express, else the earliest open)
 * and their saved card are filled in, each changeable from the review. Everything
 * goes through the normal API calls (address check, slot hold, payment validation).
 * Guests, and anyone without a deliverable saved address and a usable saved card,
 * get the normal three steps.
 */
export function useExpressCheckout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const commerce = useCheckoutEcommerce()
  const [preparing, setPreparing] = useState(false)

  const normal = () => void navigate(ROUTES.checkoutDetails, { state: checkoutNavState('cart') })

  const start = async () => {
    const customer = useSessionStore.getState().customer
    if (!customer) return normal()
    setPreparing(true)
    try {
      const [addresses, methods] = await Promise.all([
        queryClient.fetchQuery(addressesOptions()),
        queryClient.fetchQuery({ queryKey: checkoutKeys.paymentMethods, queryFn: ({ signal }) => fetchPaymentMethods(signal), staleTime: 5 * 60_000 }),
      ])
      const chosenId = useLocationStore.getState().selectedAddressId
      const address =
        addresses.find((a) => a.id === chosenId && a.deliverable) ?? addresses.find((a) => a.isDefault && a.deliverable) ?? addresses.find((a) => a.deliverable)
      const hasUsableCard = methods.some((m) => m.type === 'card' && !isSavedCardExpired(m.expiry))
      if (!address || !hasUsableCard) return normal()

      const checkout = useCheckoutStore.getState()
      checkout.confirmDetails({
        contact: { name: customer.name, email: customer.email, phone: customer.phone },
        address,
        instructions: checkout.instructions,
      })

      // Keep a time the customer already holds; otherwise Express, else the earliest open time.
      const days = await fetchDeliverySlots(address.id)
      const open = days.flatMap((d) => d.slots).filter((s) => s.available)
      const held = useCheckoutStore.getState().slot
      const slot: DeliverySlot | undefined = (held && open.find((s) => s.id === held.id)) || open.find((s) => s.kind === 'express') || open[0]
      if (!slot) return void navigate(ROUTES.checkoutDeliveryTime, { state: checkoutNavState('cart') })
      const hold = await holdDeliverySlot({ slotId: slot.id, addressId: address.id })
      useCheckoutStore.getState().holdSlot(hold.slot, hold.heldUntil)

      trackDetailsCompleted(commerce, 'returning', 'saved', false)
      trackSlotSelected(hold.slot, commerce)
      const state: ExpressCheckoutState & ReturnType<typeof checkoutNavState> = { ...checkoutNavState('cart'), express: true }
      void navigate(ROUTES.checkoutPayment, { state })
    } catch {
      // Anything unexpected (network, a time taken meanwhile): fall back to the normal steps.
      normal()
    } finally {
      setPreparing(false)
    }
  }

  return { start, preparing }
}
