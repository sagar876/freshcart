import { Plus } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import type { Badge as BadgeType, Product } from '@/domain/models'
import { cn } from '@/lib/utils'
import { PriceTag } from './price-tag'
import { ProductImage } from './product-image'

const badgeLabel: Record<BadgeType, string> = {
  bestseller: 'Bestseller',
  organic: 'Organic',
  new: 'New',
  local: 'Local',
  vegan: 'Vegan',
  'value-pack': 'Value pack',
}

export interface ProductCardProps {
  product: Product
  quantity: number
  canAdd: boolean
  max: number
  limitMessage: string | null
  onAdd: () => void
  onIncrement: () => void
  onDecrement: () => void
  /** First row on screen: load eagerly; 'high' also fetches it first. */
  priority?: boolean | 'high'
}

/**
 * Figma "Product card": photo, name, pack size, price, then Add → quantity
 * stepper. Out of stock shows a badge and no action. Purely presentational.
 */
export function ProductCard({
  product,
  quantity,
  canAdd,
  max,
  limitMessage,
  onAdd,
  onIncrement,
  onDecrement,
  priority = false,
}: ProductCardProps) {
  const nameId = useId()
  const limitId = useId()
  const outOfStock = !canAdd
  const lowStock = product.inventoryStatus === 'low_stock'
  const highlight = product.badges[0]

  // Add and the stepper replace each other; keep keyboard focus on the control that replaces the one used.
  const addRef = useRef<HTMLButtonElement>(null)
  const incrementRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef<'stepper' | 'add' | null>(null)
  const inCart = quantity > 0
  useEffect(() => {
    if (restoreFocus.current === 'stepper' && inCart) incrementRef.current?.focus()
    if (restoreFocus.current === 'add' && !inCart) addRef.current?.focus()
    restoreFocus.current = null
  }, [inCart])

  const handleAdd = () => {
    restoreFocus.current = 'stepper'
    onAdd()
  }
  const handleDecrement = () => {
    if (quantity <= 1 && document.activeElement?.closest('[role="group"]')) restoreFocus.current = 'add'
    onDecrement()
  }

  return (
    <article
      aria-labelledby={nameId}
      className="flex h-full flex-col gap-3 rounded-lg border border-line-subtle bg-surface p-2 transition-shadow transition-base hover:shadow-raised sm:p-3"
    >
      <div className="relative">
        <ProductImage
          src={product.image.src}
          alt={product.image.alt}
          categoryId={product.categoryId}
          priority={priority}
          className={cn(outOfStock && 'opacity-50 grayscale')}
        />
        {product.discountPercent > 0 && !outOfStock ? (
          <Badge tone="brand" className="absolute top-2 start-2 bg-action text-fg-inverse">
            {product.discountPercent}% off
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-1">
        <p className="text-caption text-fg-muted">{product.brand}</p>
        <h3 id={nameId} className={cn('line-clamp-2 text-label', outOfStock ? 'text-fg-muted' : 'text-fg-primary')}>
          {product.name}
        </h3>
        <p className="text-body-sm text-fg-muted">{product.unit}</p>
        <div className="mt-auto flex flex-col gap-1 pt-1">
          <PriceTag price={product.price} mrp={product.mrp} muted={outOfStock} />
          {outOfStock ? null : lowStock ? (
            <p className="text-caption text-warning-fg">Only {product.stock} left</p>
          ) : highlight ? (
            <p>
              <Badge tone={highlight === 'bestseller' ? 'highlight' : 'neutral'}>{badgeLabel[highlight]}</Badge>
            </p>
          ) : null}
        </div>
      </div>

      <div className="px-1 pb-1">
        {outOfStock ? (
          <p className="flex h-control-md items-center justify-center rounded-full bg-surface-subtle text-label text-fg-muted">
            Out of stock
          </p>
        ) : inCart ? (
          <>
            <QuantityStepper
              value={quantity}
              max={max}
              itemName={product.name}
              onIncrement={onIncrement}
              onDecrement={handleDecrement}
              limitDescriptionId={limitMessage ? limitId : undefined}
              incrementRef={incrementRef}
              className="w-full"
            />
            {limitMessage ? (
              <p id={limitId} className="mt-1 text-center text-caption text-fg-muted">
                {limitMessage}
              </p>
            ) : null}
          </>
        ) : (
          <Button ref={addRef} variant="secondary" fullWidth onClick={handleAdd} aria-label={`Add ${product.name} to cart`} className="rounded-full">
            <Plus aria-hidden="true" /> Add
          </Button>
        )}
      </div>
    </article>
  )
}
