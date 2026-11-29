import {
  Apple,
  Carrot,
  Coffee,
  Croissant,
  Milk,
  Package,
  Popcorn,
  ShowerHead,
  SprayCan,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import type { CategoryId } from '@/domain/models'
import { cn } from '@/lib/utils'

const categoryIcon: Record<CategoryId, LucideIcon> = {
  fruits: Apple,
  vegetables: Carrot,
  'dairy-eggs': Milk,
  bakery: Croissant,
  snacks: Popcorn,
  beverages: Coffee,
  staples: Wheat,
  'personal-care': ShowerHead,
  household: SprayCan,
}

interface ProductImageProps {
  src: string
  alt: string
  categoryId?: CategoryId | undefined
  /**
   * Visible on first paint: load eagerly with no fade-in. 'high' also asks the browser
   * to fetch it first (the page's largest image, e.g. the first product photos).
   */
  priority?: boolean | 'high'
  /** Displayed width for choosing the right file; defaults to a product-grid card. */
  sizes?: string
  className?: string
}

/** Product photos ship at 200, 400 and 600px wide (name-200.webp, name-400.webp, name.webp). */
const PRODUCT_PHOTO = /^(\/images\/products\/[a-z0-9-]+)\.webp$/
const CARD_SIZES = '(min-width: 1440px) 200px, (min-width: 1024px) 23vw, (min-width: 600px) 31vw, 47vw'

function productSrcSet(src: string): string | undefined {
  const m = PRODUCT_PHOTO.exec(src)
  return m ? `${m[1]}-200.webp 200w, ${m[1]}-400.webp 400w, ${src} 600w` : undefined
}

/**
 * Square product photo on a neutral tile. While loading, the tile shows; if the
 * image is missing or fails, it falls back to the category's line icon so the
 * layout never collapses or shows a broken image.
 */
export function ProductImage({ src, alt, categoryId, priority = false, sizes = CARD_SIZES, className }: ProductImageProps) {
  const srcSet = productSrcSet(src)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error')
  const Icon = categoryId ? categoryIcon[categoryId] : Package

  return (
    <div className={cn('relative aspect-square overflow-hidden rounded-md bg-surface-subtle', className)}>
      {status === 'error' ? (
        <div role="img" aria-label={alt} className="flex size-full items-center justify-center text-icon-muted">
          <Icon aria-hidden="true" className="size-1/3 max-h-16 max-w-16" strokeWidth={1.25} />
        </div>
      ) : (
        <img
          src={src}
          {...(srcSet ? { srcSet, sizes } : {})}
          alt={alt}
          width={600}
          height={600}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority === 'high' ? 'high' : 'auto'}
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'size-full object-cover',
            // First-paint images appear as soon as they arrive; the rest fade in.
            !priority && 'transition-opacity transition-base',
            priority || status === 'loaded' ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  )
}
