import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { notify } from '@/components/ui/toast'
import { ROUTES } from '@/config/routes'
import type { Address } from '@/domain/models'
import { combineDeliveryInstructions, type Contact } from '@/domain/validation/contact-address'
import { useSessionStore } from '@/features/account/session-store'
import { AppError } from '@/lib/errors'
import { createAddress } from './api'
import { trackDetailsCompleted, useCheckoutEcommerce } from './checkout-analytics'
import { useCheckoutStore } from './checkout-store'
import { isNewAddress, type DetailsFormOutput } from './details-form'
import { checkoutKeys, useAddresses } from './queries'
import { checkoutNavState } from './steps'

/**
 * Confirms the details step: uses the chosen saved address or creates the new
 * one (saved to the account if asked), stores everything for later steps and
 * moves on to delivery time.
 */
export function useDetailsStep() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signedIn = useSessionStore((s) => s.customer !== null)
  const addresses = useAddresses()
  const commerce = useCheckoutEcommerce()

  return useMutation({
    mutationFn: async (values: DetailsFormOutput): Promise<{ contact: Contact; address: Address; instructions: string }> => {
      const { contact } = values
      const instructions = combineDeliveryInstructions(values.instructionPreset, values.instructions)
      if (!isNewAddress(values)) {
        const saved = addresses.data?.find((a) => a.id === values.addressChoice)
        if (!saved) throw new AppError('validation', 'Saved address missing', { userMessage: 'That address is no longer available. Choose another.' })
        if (!saved.deliverable) {
          throw new AppError('validation', 'Address not deliverable', {
            apiCode: 'address_not_deliverable',
            userMessage: `We don't deliver to ${saved.area} yet. Choose another address.`,
          })
        }
        return { contact, address: saved, instructions }
      }

      const fields = values.address
      const save = signedIn && values.saveAddress
      const building = [fields.unit, fields.building].filter(Boolean).join(', ')
      // Same address as before (e.g. the shopper came back to edit their note): keep it, and with it the held delivery time.
      const current = useCheckoutStore.getState().address
      if (
        current &&
        !save &&
        current.building === building &&
        current.street === fields.street &&
        current.area === fields.area &&
        current.city === fields.emirate &&
        current.recipientName === contact.name &&
        current.phone === contact.phone
      ) {
        return { contact, address: current, instructions }
      }
      const address = await createAddress({
        label: save ? fields.area : 'Delivery address',
        recipientName: contact.name,
        phone: contact.phone,
        building,
        street: fields.street,
        area: fields.area,
        city: fields.emirate,
        save,
      })
      return { contact, address, instructions }
    },
    onSuccess: (details, values) => {
      useCheckoutStore.getState().confirmDetails(details)
      trackDetailsCompleted(commerce, signedIn ? 'returning' : 'guest', isNewAddress(values) ? 'new' : 'saved', isNewAddress(values) && signedIn && values.saveAddress)
      if (isNewAddress(values) && signedIn && values.saveAddress) notify({ tone: 'success', message: 'Address saved to your account' })
      void queryClient.invalidateQueries({ queryKey: checkoutKeys.addresses })
      void navigate(ROUTES.checkoutDeliveryTime, { state: checkoutNavState('details') })
    },
  })
}

