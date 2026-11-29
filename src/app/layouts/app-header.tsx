import { ReceiptText } from 'lucide-react'
import { Link } from 'react-router'
import { Container } from '@/components/layout/container'
import { ROUTES } from '@/config/routes'
import { Wordmark } from '@/components/shared/wordmark'
import { CartIndicator } from '@/features/cart/cart-indicator'
import { LocationSelector } from '@/features/location/location-selector'
import { SearchEntry } from '@/features/search/search-entry'

interface AppHeaderProps {
  cartItemCount: number
}

/**
 * Sticky app header.
 * - Mobile (<600): location + cart on the first row, full-width search below.
 * - Tablet (600–1023): wordmark joins the first row; search stays below.
 * - Desktop (≥1024): one 72px row — wordmark, location, search, cart.
 */
export function AppHeader({ cartItemCount }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-surface pt-[env(safe-area-inset-top)]">
      <Container className="flex flex-col gap-3 py-2 lg:h-18 lg:flex-row lg:items-center lg:gap-6 lg:py-0">
        <div className="flex min-w-0 items-center gap-1 md:gap-4 lg:contents">
          <Wordmark className="hidden md:inline-flex lg:order-1" />
          <LocationSelector className="min-w-0 flex-1 lg:order-2 lg:max-w-72 lg:flex-initial" />
          <Link
            to={ROUTES.orders}
            aria-label="Your orders"
            className="inline-flex size-touch shrink-0 items-center justify-center rounded-md text-icon transition-colors transition-fast hover:bg-surface-subtle focus-ring lg:order-4 lg:h-control-md lg:w-auto lg:gap-2 lg:px-3 lg:text-button lg:text-fg-primary"
          >
            <ReceiptText aria-hidden="true" className="size-icon-lg lg:size-icon-md" />
            <span aria-hidden="true" className="hidden lg:inline">
              Orders
            </span>
          </Link>
          <CartIndicator itemCount={cartItemCount} className="lg:order-5" />
        </div>
        <SearchEntry className="pb-1 lg:order-3 lg:flex-1 lg:pb-0" />
      </Container>
    </header>
  )
}
