/** Single source for app paths; build links from here, never from string literals. */
export const ROUTES = {
  home: '/',
  search: '/search',
  cart: '/cart',
  orders: '/orders',
  checkout: '/checkout',
  checkoutDetails: '/checkout/details',
  checkoutDeliveryTime: '/checkout/delivery-time',
  checkoutPayment: '/checkout/payment',
} as const

export function searchPath(query: string) {
  const params = new URLSearchParams({ q: query })
  return `${ROUTES.search}?${params.toString()}`
}
