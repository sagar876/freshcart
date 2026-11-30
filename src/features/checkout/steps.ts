import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '@/config/routes'

/** The three checkout steps (cart and confirmation aren't counted — Figma progress indicator). */
export const CHECKOUT_STEPS = [
  { id: 'details', title: 'Your details', path: ROUTES.checkoutDetails },
  { id: 'delivery-time', title: 'Delivery time', path: ROUTES.checkoutDeliveryTime },
  { id: 'payment', title: 'Payment & review', path: ROUTES.checkoutPayment },
] as const

export type CheckoutStepId = (typeof CHECKOUT_STEPS)[number]['id']

/** Route handle for checkout step routes. */
export interface CheckoutStepHandle {
  checkoutStep: CheckoutStepId
}

export function stepIndex(id: CheckoutStepId): number {
  return CHECKOUT_STEPS.findIndex((s) => s.id === id)
}

/** Where the shopper came from, set on every forward move so Back can return through browser history. */
export interface CheckoutNavigationState {
  checkoutFrom: CheckoutStepId | 'cart'
}

export function checkoutNavState(from: CheckoutNavigationState['checkoutFrom']): CheckoutNavigationState {
  return { checkoutFrom: from }
}

/**
 * The Back action for a checkout step. When the shopper arrived from the
 * previous step it steps back through browser history, so the on-screen Back
 * and the browser's Back always agree; otherwise (a refresh or a direct link)
 * it replaces the current entry with the previous step. Entered details,
 * the held delivery time and the chosen payment method live in the checkout
 * store, so nothing is lost either way.
 */
export function useCheckoutBack(step: CheckoutStepId) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const index = stepIndex(step)
  // Express checkout (returning customers) jumps from the cart straight to payment: Back returns to the cart.
  const cameFromCart = (state as Partial<CheckoutNavigationState> | null)?.checkoutFrom === 'cart'
  const previous = index > 0 && !cameFromCart ? CHECKOUT_STEPS[index - 1] : undefined
  const target = previous
    ? { id: previous.id, path: previous.path, label: `Back to ${previous.title.toLowerCase()}` }
    : { id: 'cart' as const, path: ROUTES.cart, label: 'Back to cart' }

  const goBack = () => {
    if ((state as Partial<CheckoutNavigationState> | null)?.checkoutFrom === target.id) void navigate(-1)
    else void navigate(target.path, { replace: true })
  }
  return { label: target.label, href: target.path, goBack }
}
