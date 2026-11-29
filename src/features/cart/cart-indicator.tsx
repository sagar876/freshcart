import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'

interface CartIndicatorProps {
  itemCount: number
  className?: string
}

function itemsLabel(count: number) {
  return count === 1 ? '1 item' : `${count} items`
}

/**
 * Header cart link. Mobile: 44px icon with a count bubble. Desktop: a labelled
 * button that turns solid brand green once the cart has items.
 */
export function CartIndicator({ itemCount, className }: CartIndicatorProps) {
  const hasItems = itemCount > 0
  const displayCount = itemCount > 99 ? '99+' : String(itemCount)

  return (
    <Link
      to={ROUTES.cart}
      aria-label={hasItems ? `Cart, ${itemsLabel(itemCount)}` : 'Cart, empty'}
      className={cn(
        'relative inline-flex size-touch shrink-0 items-center justify-center rounded-md text-icon transition-colors transition-fast hover:bg-surface-subtle focus-ring',
        'lg:h-control-md lg:w-auto lg:gap-2 lg:px-4 lg:text-button',
        hasItems
          ? 'lg:bg-action lg:text-fg-inverse lg:hover:bg-action-hover lg:active:bg-action-pressed'
          : 'lg:border lg:border-line-subtle lg:text-fg-primary',
        className,
      )}
    >
      <ShoppingCart aria-hidden="true" className="size-icon-lg lg:size-icon-md" />
      <span aria-hidden="true" className="hidden lg:inline">
        {hasItems ? itemsLabel(itemCount) : 'Cart'}
      </span>
      {hasItems ? (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-action px-1 text-caption text-fg-inverse tabular-nums ring-2 ring-surface lg:hidden"
        >
          {displayCount}
        </span>
      ) : null}
    </Link>
  )
}
