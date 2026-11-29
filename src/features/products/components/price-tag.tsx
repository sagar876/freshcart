import { formatMoney, type Fils } from '@/domain/money'
import { cn } from '@/lib/utils'

interface PriceTagProps {
  price: Fils
  mrp: Fils
  muted?: boolean
  className?: string
}

/** Selling price, with the full price struck through when discounted. */
export function PriceTag({ price, mrp, muted = false, className }: PriceTagProps) {
  const discounted = mrp > price
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-1.5', className)}>
      <span className={cn('text-price', muted ? 'text-fg-muted' : 'text-fg-primary')}>{formatMoney(price)}</span>
      {discounted ? (
        <span className="text-caption text-fg-muted tabular-nums">
          <span className="sr-only">, was </span>
          <s>{formatMoney(mrp)}</s>
        </span>
      ) : null}
    </p>
  )
}
