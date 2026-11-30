import { PackageOpen } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/skeleton'
import { CartBar } from '@/features/cart/cart-bar'
import { PrivacyChoicesButton } from '@/features/consent/consent-banner'
import { DisplayPreferences } from '@/features/preferences/display-preferences'
import { getErrorMessage } from '@/lib/errors'
import { CategoryNav } from '../components/category-nav'
import { ProductGrid } from '../components/product-grid'
import { ShopProductCard } from '../components/shop-product-card'
import { useTrackProductList } from '../use-shop-analytics'
import { useShopSections } from '../use-shop-sections'

function ShopSkeleton() {
  return (
    <SkeletonGroup label="Loading products" className="flex flex-col gap-8">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-32 shrink-0 rounded-full" />
        ))}
      </div>
      {Array.from({ length: 2 }, (_, s) => (
        <div key={s} className="flex flex-col gap-4">
          <Skeleton className="h-6 w-40" />
          <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={i > 3 ? 'hidden xl:block' : i > 2 ? 'hidden lg:block' : i > 1 ? 'hidden md:block' : undefined}>
                <div className="flex flex-col gap-3 rounded-lg border border-line-subtle bg-surface p-3">
                  <Skeleton className="aspect-square w-full" />
                  <SkeletonText lines={2} />
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-control-md w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </SkeletonGroup>
  )
}

/** Shop home: every category as a section of product cards, with a fixed cart bar once the cart has items. */
export function ShopPage() {
  useDocumentTitle('Shop groceries')
  const { sections, isPending, isError, error, refetch } = useShopSections()
  useTrackProductList(sections)

  return (
    <div className="flex flex-col gap-6 pb-28 md:gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary md:text-display">Shop groceries</h1>
        <p className="text-body-sm text-fg-secondary md:text-body-lg">Fresh produce and everyday essentials, delivered to your door.</p>
      </header>

      {isPending ? (
        <ShopSkeleton />
      ) : isError ? (
        <Alert
          tone="error"
          title="We couldn't load the shop"
          action={
            <Button variant="secondary" onClick={refetch}>
              Try again
            </Button>
          }
        >
          {getErrorMessage(error)}
        </Alert>
      ) : sections.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-line-subtle bg-surface px-6 py-16 text-center">
          <PackageOpen aria-hidden="true" className="size-12 text-icon-muted" />
          <h2 className="text-h2 text-fg-primary">Nothing on the shelves right now</h2>
          <p className="max-w-sm text-body-sm text-fg-secondary">We're restocking. Please check back soon.</p>
        </div>
      ) : (
        <>
          <CategoryNav categories={sections.map((s) => s.category)} />
          {sections.map(({ category, products }, sectionIndex) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              aria-labelledby={`category-${category.id}-title`}
              className="flex scroll-mt-36 flex-col gap-3 md:scroll-mt-40 lg:scroll-mt-24"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 id={`category-${category.id}-title`} className="text-h2 text-fg-primary">
                  {category.name}
                </h2>
                <p className="text-caption text-fg-muted">
                  {products.length} {products.length === 1 ? 'item' : 'items'}
                </p>
              </div>
              <ProductGrid>
                {products.map((product, i) => (
                  <li key={product.id}>
                    <ShopProductCard product={product} index={i} priority={sectionIndex === 0 && i < 6 ? (i < 2 ? 'high' : true) : false} />
                  </li>
                ))}
              </ProductGrid>
            </section>
          ))}
        </>
      )}

      <footer className="flex flex-col items-center gap-4 border-t border-line-subtle pt-4">
        <DisplayPreferences />
        <PrivacyChoicesButton />
      </footer>

      <CartBar />
    </div>
  )
}
