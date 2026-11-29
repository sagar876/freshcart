import { useLocation } from 'react-router'
import { Container } from '@/components/layout/container'
import { ROUTES } from '@/config/routes'
import { Wordmark } from '@/components/shared/wordmark'
import { AccountMenu } from '@/features/account/account-menu'
import { CartIndicator } from '@/features/cart/cart-indicator'
import { LocationSelector } from '@/features/location/location-selector'
import { SearchEntry } from '@/features/search/search-entry'

interface AppHeaderProps {
  cartItemCount: number
}

/**
 * Sticky app header.
 * Search appears only on the shop and search results pages.
 * - Mobile (<600): location + cart on the first row, full-width search below.
 * - Tablet (600–1023): wordmark joins the first row; search stays below.
 * - Desktop (≥1024): one 72px row — wordmark, location, search, cart.
 */
export function AppHeader({ cartItemCount }: AppHeaderProps) {
  // Search only where it helps: the product listing and its results page.
  const { pathname } = useLocation()
  const showSearch = pathname === ROUTES.home || pathname === ROUTES.search
  return (
    <header className="sticky top-0 z-40 border-b border-line-subtle bg-surface pt-[env(safe-area-inset-top)]">
      <Container className="flex flex-col gap-3 py-2 lg:h-18 lg:flex-row lg:items-center lg:gap-6 lg:py-0">
        <div className="flex min-w-0 items-center gap-1 md:gap-4 lg:contents">
          <Wordmark className="hidden md:inline-flex lg:order-1" />
          <LocationSelector className="min-w-0 flex-1 lg:order-2 lg:max-w-72 lg:flex-initial" />
          <AccountMenu className="lg:order-4" />
          <CartIndicator itemCount={cartItemCount} className="lg:order-5" />
        </div>
        {showSearch ? (
          <SearchEntry className="pb-1 lg:order-3 lg:flex-1 lg:pb-0" />
        ) : (
          // Keeps account and cart on the right on desktop when there's no search box.
          <span aria-hidden="true" className="hidden lg:order-3 lg:block lg:flex-1" />
        )}
      </Container>
    </header>
  )
}
