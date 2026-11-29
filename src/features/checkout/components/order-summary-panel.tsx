import { formatMoney } from '@/domain/money'
import { BillDetails } from '@/features/cart/components/bill-details'
import { useCartSummary } from '@/features/cart/queries'
import { ProductImage } from '@/features/products/components/product-image'

/** Desktop side panel: what's being ordered and the full bill, the same numbers as the cart. */
export function OrderSummaryPanel() {
  const { lines, breakdown, isConfirming } = useCartSummary()
  const orderable = lines.filter((l) => l.state === 'available')
  return (
    <aside aria-label="Order summary" className="hidden flex-col gap-5 rounded-lg border border-line-subtle bg-surface p-6 lg:sticky lg:top-24 lg:flex">
      <div className="flex flex-col gap-3">
        <h2 className="text-h2 text-fg-primary">Your order</h2>
        <ul className="flex flex-col gap-3">
          {orderable.map((line) => (
            <li key={line.productId} className="flex items-center gap-3">
              <ProductImage src={line.snapshot.image.src} alt="" sizes="48px" className="size-12 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-body-sm text-fg-primary">
                {line.snapshot.name}
                <span className="text-fg-muted"> × {line.quantity}</span>
              </span>
              <span className="text-body-sm text-fg-primary tabular-nums">{line.lineTotal !== null ? formatMoney(line.lineTotal) : ''}</span>
            </li>
          ))}
        </ul>
      </div>
      <BillDetails breakdown={breakdown} isConfirming={isConfirming} className="border-t border-line-subtle pt-5" />
    </aside>
  )
}
