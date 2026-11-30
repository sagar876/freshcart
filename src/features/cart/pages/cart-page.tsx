import { ArrowLeft, ChevronRight, ShoppingBasket } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import { Link } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { useExpressCheckout } from '@/features/checkout/use-express-checkout'
import { formatMoney } from '@/domain/money'
import { BillDetails } from '../components/bill-details'
import { CartItemRow } from '../components/cart-item-row'
import { CartNotices } from '../components/cart-notices'
import { RepeatOrderNotice } from '@/features/orders/components/repeat-order-notice'
import { useCartSummary, type CartSummary } from '../queries'
import { useTrackCartView } from '../use-cart-analytics'

function EmptyCart() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-lg border border-line-subtle bg-surface px-6 py-16 text-center">
      <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-surface-selected text-fg-brand">
        <ShoppingBasket className="size-10" strokeWidth={1.5} />
      </span>
      <h2 className="text-h1 text-fg-primary">Your cart is empty</h2>
      <p className="text-body-lg text-fg-secondary">Fresh fruit, bakery and everyday essentials are a tap away.</p>
      <Button asChild size="lg">
        <Link to={ROUTES.home}>Start shopping</Link>
      </Button>
    </div>
  )
}

/** The main action, with the reason spelled out whenever it can't be used (never silently disabled). */
function CheckoutAction({ summary, describedById, compact = false }: { summary: CartSummary; describedById: string; compact?: boolean }) {
  const blockedReason = summary.hasUnavailableItems
    ? 'Remove unavailable items to continue.'
    : summary.isError
      ? "We couldn't confirm your total. Try again."
      : null
  const label = compact ? 'Checkout' : 'Proceed to checkout'
  const express = useExpressCheckout()

  if (summary.canCheckout) {
    return (
      <Button size="lg" fullWidth loading={express.preparing} loadingText="Getting your saved details…" onClick={() => void express.start()}>
        {label} <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
      </Button>
    )
  }
  return (
    <Button size="lg" fullWidth disabled={Boolean(blockedReason)} loading={!blockedReason} loadingText="Updating total…" aria-describedby={blockedReason ? describedById : undefined}>
      {label}
    </Button>
  )
}

export function CartPage() {
  useDocumentTitle('Your cart')
  const summary = useCartSummary()
  useTrackCartView(summary)
  const { lines, breakdown } = summary
  const available = lines.filter((l) => l.state === 'available')
  const unavailable = lines.filter((l) => l.state !== 'available')
  const itemCount = lines.reduce((n, l) => n + l.quantity, 0)

  return (
    <div className="flex flex-col gap-4 pb-28 lg:pb-0">
      <div className="flex flex-col gap-1">
        <Link to={ROUTES.home} className="-ms-2 inline-flex min-h-touch w-fit items-center gap-1 rounded-md px-2 text-label text-fg-brand hover:bg-surface-subtle focus-ring">
          <ArrowLeft aria-hidden="true" className="size-icon-md rtl:-scale-x-100" /> Continue shopping
        </Link>
        <h1 className="text-h1 text-fg-primary md:text-display">
          Your cart
          {!summary.isEmpty ? (
            <span className="mx-2 text-body-lg font-normal text-fg-muted">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          ) : null}
        </h1>
      </div>

      {summary.isEmpty ? (
        <EmptyCart />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
          <div className="flex flex-col gap-4">
            <RepeatOrderNotice />
            <CartNotices />
            {summary.isError ? (
              <Alert
                tone="error"
                title="We couldn't confirm the latest prices"
                action={
                  <Button variant="secondary" onClick={summary.refetch}>
                    Try again
                  </Button>
                }
              >
                The totals below are based on the prices when you added each item.
              </Alert>
            ) : null}

            {available.length > 0 ? (
              <section aria-labelledby="cart-items-title" className="rounded-lg border border-line-subtle bg-surface px-4">
                <h2 id="cart-items-title" className="sr-only">
                  Items in your cart
                </h2>
                <ul className="divide-y divide-line-subtle">
                  {available.map((line) => (
                    <li key={line.productId}>
                      <CartItemRow line={line} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {unavailable.length > 0 ? (
              <section aria-labelledby="cart-unavailable-title" className="rounded-lg border border-warning-border bg-surface px-4 pt-4">
                <h2 id="cart-unavailable-title" className="text-h3 text-fg-primary">
                  Unavailable items
                </h2>
                <p id="cart-blocked-reason" className="text-body-sm text-fg-secondary">
                  These can't be delivered and aren't included in your total. Remove them to continue.
                </p>
                <ul className="divide-y divide-line-subtle">
                  {unavailable.map((line) => (
                    <li key={line.productId}>
                      <CartItemRow line={line} />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside aria-label="Order summary" className="flex flex-col gap-4 rounded-lg border border-line-subtle bg-surface p-4 lg:sticky lg:top-24 lg:p-6">
            <BillDetails breakdown={breakdown} isConfirming={summary.isConfirming} />
            <div className="hidden lg:block">
              <CheckoutAction summary={summary} describedById="cart-blocked-reason" />
            </div>
          </aside>
        </div>
      )}

      {/* Phones and tablets: total and the main action stay in the thumb zone (Figma "Bottom action bar"). */}
      {!summary.isEmpty ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line-subtle bg-surface-elevated px-4 pt-3 pb-[max(var(--fc-space-12),env(safe-area-inset-bottom))] shadow-sticky lg:hidden">
          <div className="mx-auto flex max-w-[45rem] items-center gap-4">
            <div className="flex shrink-0 flex-col">
              <span className="text-caption text-fg-muted">To pay</span>
              <span className="text-price-lg text-fg-primary">{formatMoney(breakdown.total)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <CheckoutAction summary={summary} describedById="cart-blocked-reason" compact />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
