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
