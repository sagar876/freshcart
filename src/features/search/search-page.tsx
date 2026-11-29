import { SearchX, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/skeleton'
import { ROUTES } from '@/config/routes'
import { CartBar } from '@/features/cart/cart-bar'
import { ProductGrid } from '@/features/products/components/product-grid'
import { ShopProductCard } from '@/features/products/components/shop-product-card'
import { useProductSearch } from '@/features/products/queries'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { cn } from '@/lib/utils'

const MIN_QUERY_LENGTH = 2

function ResultsSkeleton() {
  return (
    <SkeletonGroup label="Searching" className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-6">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className={cn('flex flex-col gap-3 rounded-lg border border-line-subtle bg-surface p-3', i > 1 && 'hidden md:flex')}>
          <Skeleton className="aspect-square w-full" />
          <SkeletonText lines={2} />
          <Skeleton className="h-control-md w-full rounded-full" />
        </div>
      ))}
    </SkeletonGroup>
  )
}

function Message({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-line-subtle bg-surface px-6 py-12 text-center">
      {icon}
      <h2 className="text-h2 text-fg-primary">{title}</h2>
      {children}
    </div>
  )
}

/** Search results for the header search box; updates as the shopper types. */
export function SearchPage() {
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  useDocumentTitle(q ? `Search: ${q}` : 'Search')
  const search = useProductSearch(q, { pageSize: 100 })
  const tooShort = q.length < MIN_QUERY_LENGTH
  const results = search.data?.items ?? []

  return (
    <div className="flex flex-col gap-6 pb-28 md:gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary md:text-display">{q ? `Results for “${q}”` : 'Search groceries'}</h1>
        <p aria-live="polite" className="text-body-sm text-fg-secondary md:text-body-lg">
          {tooShort
            ? q
              ? 'Keep typing to see results.'
              : 'Type in the search box to find products.'
            : search.isPending
              ? 'Searching…'
              : search.isError
                ? ''
                : `${search.data?.total ?? 0} ${search.data?.total === 1 ? 'product' : 'products'} found`}
        </p>
      </header>

      {tooShort ? (
        <Message icon={<Search aria-hidden="true" className="size-12 text-icon-muted" />} title="What are you looking for?">
          <p className="max-w-sm text-body-sm text-fg-secondary">Try a product or category, like “milk”, “bananas” or “bread”.</p>
        </Message>
      ) : search.isPending ? (
        <ResultsSkeleton />
      ) : search.isError ? (
        <Alert
          tone="error"
          title="We couldn't search right now"
          action={
            <Button variant="secondary" onClick={() => void search.refetch()}>
              Try again
            </Button>
          }
        >
          {getErrorMessage(search.error)}
        </Alert>
      ) : results.length === 0 ? (
        <Message icon={<SearchX aria-hidden="true" className="size-12 text-icon-muted" />} title={`No products match “${q}”`}>
          <p className="max-w-sm text-body-sm text-fg-secondary">Check the spelling, try a shorter word, or search for a category like “fruit” or “dairy”.</p>
          <Button asChild variant="secondary">
            <Link to={ROUTES.home}>Browse all groceries</Link>
          </Button>
        </Message>
      ) : (
        <div className={cn('transition-opacity transition-fast', search.isPlaceholderData && 'opacity-60')} aria-busy={search.isPlaceholderData || undefined}>
          <ProductGrid>
            {results.map((product, i) => (
              <li key={product.id}>
                <ShopProductCard product={product} index={i} priority={i < 2 ? 'high' : i < 6} />
              </li>
            ))}
          </ProductGrid>
        </div>
      )}

      <CartBar />
    </div>
  )
}
