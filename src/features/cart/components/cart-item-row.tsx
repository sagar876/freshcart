import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { QuantityStepper } from '@/components/ui/quantity-stepper'
import { formatMoney } from '@/domain/money'
import { ProductImage } from '@/features/products/components/product-image'
import { cn } from '@/lib/utils'
import type { CartSummaryLine } from '../queries'
import { useCartLineControls } from '../use-cart-line-controls'

const unavailableLabel = {
  out_of_stock: 'Out of stock',
  unavailable: 'No longer available',
} as const

/** One cart line: photo, name, pack size, unit price, quantity stepper and line total (Figma "Cart item"). */
export function CartItemRow({ line }: { line: CartSummaryLine }) {
  const { increment, decrement, remove, limitMessage } = useCartLineControls(line)
  const nameId = useId()
  const limitId = useId()
  const { snapshot } = line
  const available = line.state === 'available'

  return (
    <article aria-labelledby={nameId} className="flex gap-3 py-4 sm:gap-4">
      <ProductImage
        src={snapshot.image.src}
        alt={snapshot.image.alt}
        sizes="80px"
        className={cn('size-18 shrink-0 sm:size-20', !available && 'opacity-50 grayscale')}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 id={nameId} className={cn('text-label', available ? 'text-fg-primary' : 'text-fg-muted')}>
            {snapshot.name}
          </h3>
          <p className="text-body-sm text-fg-muted">{snapshot.unit}</p>
          {available ? (
            <p className="text-body-sm text-fg-secondary tabular-nums">
              {formatMoney(snapshot.price)} each
              {snapshot.mrp > snapshot.price ? (
                <span className="mx-1.5 text-caption text-fg-muted">
                  <span className="sr-only">, was </span>
                  <s>{formatMoney(snapshot.mrp)}</s>
                </span>
              ) : null}
            </p>
          ) : (
            <p className="text-body-sm text-warning-fg">{line.state === 'available' ? null : unavailableLabel[line.state]}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1">
          {available ? (
            <>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <QuantityStepper
                  value={line.quantity}
                  max={line.maxOrderQuantity}
                  itemName={snapshot.name}
                  onIncrement={increment}
                  onDecrement={decrement}
                  limitDescriptionId={limitMessage ? limitId : undefined}
                  className="w-32"
                />
                {limitMessage ? (
                  <p id={limitId} className="text-caption text-fg-muted">
                    {limitMessage}
                  </p>
                ) : null}
              </div>
              <p className="text-price text-fg-primary sm:order-first">
                <span className="sr-only">Item total: </span>
                {line.lineTotal !== null ? formatMoney(line.lineTotal) : '—'}
              </p>
            </>
          ) : (
            <Button variant="tertiary" onClick={remove} aria-label={`Remove ${snapshot.name} from cart`} className="-ms-3 sm:ms-0">
              Remove
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
