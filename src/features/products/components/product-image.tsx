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
  /** Eager-load images that are visible on first paint (e.g. the first row of a grid). */
  priority?: boolean
  className?: string
}

/**
 * Square product photo on a neutral tile. While loading, the tile shows; if the
 * image is missing or fails, it falls back to the category's line icon so the
 * layout never collapses or shows a broken image.
 */
export function ProductImage({ src, alt, categoryId, priority = false, className }: ProductImageProps) {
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
          alt={alt}
          width={600}
          height={600}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'size-full object-cover transition-opacity transition-base',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  )
}
