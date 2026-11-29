import { createBrowserRouter, Navigate } from 'react-router'
import { AppShell } from '@/app/layouts/app-shell'
import { CheckoutLayout } from '@/app/layouts/checkout-layout'
import { RootLayout } from '@/app/layouts/root-layout'
import { ROUTES } from '@/config/routes'
import type { CheckoutStepHandle } from '@/features/checkout/steps'
import { ShopPage } from '@/features/products/pages/shop-page'
import { RouteError } from './route-error'

/** Route tree. Pages are lazy-loaded so each route ships only its own code. */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        path: '/',
        element: <RootLayout />,
        children: [
          // The shop is the landing page: bundled with the app (not lazy) so its products render without another round trip.
          { index: true, Component: ShopPage },
          {
            path: 'search',
            lazy: async () => {
              const { SearchPage } = await import('@/features/search/search-page')
              return { Component: SearchPage }
            },
          },
          {
            path: 'cart',
            lazy: async () => {
              const { CartPage } = await import('@/features/cart/pages/cart-page')
              return { Component: CartPage }
            },
          },
          {
            path: 'orders',
            lazy: async () => {
              const { OrderHistoryPage } = await import('@/features/orders/pages/order-history-page')
              return { Component: OrderHistoryPage }
            },
          },
          {
            path: 'orders/:orderId',
            lazy: async () => {
              const { OrderConfirmationPage } = await import('@/features/orders/pages/order-confirmation-page')
              return { Component: OrderConfirmationPage }
            },
          },
        ],
      },
      {
        path: ROUTES.checkout,
        element: <CheckoutLayout />,
        children: [
          { index: true, element: <Navigate to={ROUTES.checkoutDetails} replace /> },
          {
            path: 'details',
            handle: { checkoutStep: 'details' } satisfies CheckoutStepHandle,
            lazy: async () => {
              const { DetailsPage } = await import('@/features/checkout/pages/details-page')
              return { Component: DetailsPage }
            },
          },
          {
            path: 'delivery-time',
            handle: { checkoutStep: 'delivery-time' } satisfies CheckoutStepHandle,
            lazy: async () => {
              const { DeliveryTimePage } = await import('@/features/checkout/pages/delivery-time-page')
              return { Component: DeliveryTimePage }
            },
          },
          {
            path: 'payment',
            handle: { checkoutStep: 'payment' } satisfies CheckoutStepHandle,
            lazy: async () => {
              const { PaymentPage } = await import('@/features/checkout/pages/payment-page')
              return { Component: PaymentPage }
            },
          },
        ],
      },
    ],
  },
])
