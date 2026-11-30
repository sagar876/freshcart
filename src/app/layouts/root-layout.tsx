import { Outlet } from 'react-router'
import { Container } from '@/components/layout/container'
import { BackToTop } from '@/components/shared/back-to-top'
import { selectItemCount, useCartStore } from '@/features/cart/cart-store'
import { AppHeader } from './app-header'

/** Shopping layout (shop and cart): full app header with location, search and cart. */
export function RootLayout() {
  const cartItemCount = useCartStore(selectItemCount)

  return (
    <>
      <AppHeader cartItemCount={cartItemCount} />
      <main id="main" tabIndex={-1} className="flex-1 py-4 outline-none md:py-6">
        <Container>
          <Outlet />
        </Container>
      </main>
      <BackToTop />
    </>
  )
}
