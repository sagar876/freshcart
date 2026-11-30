import { ChevronRight, ShoppingCart } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Spinner } from '@/components/ui/spinner'
import { ROUTES } from '@/config/routes'
import { formatMoney } from '@/domain/money'
import { chargedFees } from '@/domain/pricing/price-cart'
import { cn } from '@/lib/utils'
import { selectItemCount, useCartStore } from './cart-store'
import { useCartSummary } from './queries'

/**
 * Fixed cart summary on the shop page (Figma "Bottom action bar"): item count
 * and the server-priced total, including fees, next to the one main action.
 * Full width on phones; a floating bar from tablet up. Renders nothing when empty.
 */
export function CartBar() {
  const itemCount = useCartStore(selectItemCount)
  const summary = useCartSummary()
  const [bump, setBump] = useState(false)
  const previousCount = useRef(itemCount)

  // Brief visual pulse when items are added (motion-safe only).
  useEffect(() => {
    if (itemCount > previousCount.current) {
      setBump(true)
      const t = window.setTimeout(() => setBump(false), 300)
      previousCount.current = itemCount
      return () => window.clearTimeout(t)
    }
    previousCount.current = itemCount
    return undefined
  }, [itemCount])

  // Lift toasts above the bar while it's on screen.
  const visible = itemCount > 0
  useEffect(() => {
    if (!visible) return undefined
    const root = document.documentElement.style
    root.setProperty('--fc-toast-offset-bottom', '120px')
    root.setProperty('--fc-toast-offset-bottom-mobile', '100px')
    return () => {
      root.removeProperty('--fc-toast-offset-bottom')
      root.removeProperty('--fc-toast-offset-bottom-mobile')
    }
  }, [visible])

  if (!visible) return null

  // Instant estimate first, confirmed by the server quote (same pricing rules either way).
  const { breakdown } = summary
  const fees = chargedFees(breakdown)

  return (
    <aside
      aria-label="Cart summary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line-subtle bg-surface-elevated px-4 pt-3 pb-[max(var(--fc-space-12),env(safe-area-inset-bottom))] shadow-sticky md:inset-x-auto md:bottom-6 md:left-1/2 md:w-full md:max-w-[30rem] md:-translate-x-1/2 md:rounded-xl md:border md:p-3 md:shadow-overlay"
    >
      <Link
        to={ROUTES.cart}
        className={cn(
          'flex min-h-control-lg items-center gap-3 rounded-lg bg-action px-4 py-2 text-fg-inverse transition-[background-color,transform] transition-fast hover:bg-action-hover active:bg-action-pressed focus-ring',
          bump && 'motion-safe:scale-[1.02]',
        )}
      >
        <span aria-hidden="true" className="hidden size-10 shrink-0 items-center justify-center rounded-md bg-fg-inverse/15 sm:flex">
          <ShoppingCart className="size-icon-md" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2 text-price">
            {formatMoney(breakdown.total)}
            {summary.isConfirming ? <Spinner className="text-fg-inverse/70" /> : null}
          </span>
          <span className="text-caption text-fg-inverse/85">
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
            {fees > 0 ? ` · incl. ${formatMoney(fees)} fees` : null}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 text-button">
          View cart <ChevronRight aria-hidden="true" className="size-icon-md rtl:-scale-x-100" />
        </span>
      </Link>
    </aside>
  )
}
