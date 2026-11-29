import { ArrowLeft, Lock } from 'lucide-react'
import { Link, Navigate, Outlet, useMatches } from 'react-router'
import { Container } from '@/components/layout/container'
import { Wordmark } from '@/components/shared/wordmark'
import { ROUTES } from '@/config/routes'
import { useCartStore } from '@/features/cart/cart-store'
import { useCheckoutStepAnalytics } from '@/features/checkout/checkout-analytics'
import { useCheckoutStore } from '@/features/checkout/checkout-store'
import { OrderSummaryPanel } from '@/features/checkout/components/order-summary-panel'
import { ProgressIndicator } from '@/features/checkout/components/progress-indicator'
import { CHECKOUT_STEPS, stepIndex, type CheckoutStepHandle } from '@/features/checkout/steps'

function useCurrentStep() {
  const matches = useMatches()
  const handle = matches.map((m) => m.handle as Partial<CheckoutStepHandle> | undefined).find((h) => h?.checkoutStep)
  return handle?.checkoutStep ?? 'details'
}

/**
 * Checkout layout (Figma "Header / Checkout" and "Desktop header"): no site
 * navigation, a back link, "Secure checkout", the step progress and — on
 * desktop — the order summary beside the step.
 */
export function CheckoutLayout() {
  const hasItems = useCartStore((s) => s.lines.length > 0)
  const lastOrderId = useCheckoutStore((s) => s.lastConfirmedOrderId)
  const step = useCurrentStep()
  useCheckoutStepAnalytics(step)
  // After a successful order the cart is empty: show that order rather than an empty cart.
  if (!hasItems) return <Navigate to={lastOrderId ? `/orders/${lastOrderId}` : ROUTES.cart} replace />

  const index = stepIndex(step)
  const back = index === 0 ? { to: ROUTES.cart, label: 'Back to cart' } : { to: CHECKOUT_STEPS[index - 1]?.path ?? ROUTES.cart, label: 'Back' }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line-subtle bg-surface pt-[env(safe-area-inset-top)]">
        <Container className="flex h-14 items-center gap-2 lg:h-18">
          <Link
            to={back.to}
            aria-label={back.label}
            className="-ml-2 inline-flex size-touch items-center justify-center rounded-md text-icon hover:bg-surface-subtle focus-ring lg:hidden"
          >
            <ArrowLeft aria-hidden="true" className="size-icon-lg" />
          </Link>
          <Wordmark className="hidden lg:inline-flex" />
          <p className="flex-1 text-center text-h3 text-fg-primary lg:hidden">Checkout</p>
          <p className="flex items-center gap-2 text-label text-fg-secondary lg:ml-auto">
            <Lock aria-hidden="true" className="size-icon-md text-icon-muted" />
            <span className="sr-only lg:not-sr-only">Secure checkout</span>
          </p>
        </Container>
      </header>
      <main id="main" tabIndex={-1} data-clarity-mask="True" className="flex-1 pt-4 pb-32 outline-none md:pt-6 lg:pb-12">
        <Container className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="mx-auto flex w-full max-w-[40rem] flex-col gap-6 lg:mx-0">
            <ProgressIndicator current={step} />
            <Outlet />
          </div>
          <OrderSummaryPanel />
        </Container>
      </main>
    </>
  )
}
