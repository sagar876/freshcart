import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { notify } from '@/components/ui/toast'
import { ROUTES } from '@/config/routes'
import { useCheckoutStore } from '@/features/checkout/checkout-store'
import { orderKeys } from '@/features/orders/queries'
import { useSessionStore } from './session-store'

/**
 * Demo sign-out: forgets the account and anything of it kept in this browser
 * (checkout details, cached orders) so the next shopper doesn't see it. The cart stays.
 */
export function useSignOut() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return () => {
    useSessionStore.getState().signOut()
    useCheckoutStore.getState().reset()
    queryClient.removeQueries({ queryKey: orderKeys.all })
    notify({ tone: 'success', id: 'session', message: 'You’re signed out' })
    void navigate(ROUTES.home)
  }
}
