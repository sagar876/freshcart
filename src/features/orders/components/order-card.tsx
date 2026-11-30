import { ChevronDown, Clock, CreditCard, MapPin, RotateCcw } from 'lucide-react'
import { useId, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Order } from '@/domain/models'
import { formatMoney } from '@/domain/money'
import { BillDetails } from '@/features/cart/components/bill-details'
import { slotText } from '@/features/checkout/format'
import { ProductImage } from '@/features/products/components/product-image'
import type { CategoryId } from '@/domain/models'
import { cn } from '@/lib/utils'
import { ORDER_STATUS_LABEL, orderDisplayStatus, type OrderDisplayStatus } from '../order-status'

const STATUS_TONE: Record<OrderDisplayStatus, 'success' | 'info' | 'warning' | 'neutral' | 'brand'> = {
  delivered: 'success',
  out_for_delivery: 'brand',
  scheduled: 'info',
  awaiting_payment: 'warning',
  cancelled: 'neutral',
}

const ORDER_DATE = new Intl.DateTimeFormat('en-AE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' })

interface OrderCardProps {
  order: Order
  onRepeat: (order: Order) => void
  repeating: boolean
  /** Another order is being repeated; wait for it. */
  busy: boolean
}

/** One past order: the summary at a glance, full details on demand, and Repeat order. */
export function OrderCard({ order, onRepeat, repeating, busy }: OrderCardProps) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const titleId = useId()
  const status = orderDisplayStatus(order)
  const units = order.lines.reduce((n, l) => n + l.quantity, 0)
  const shown = order.lines.slice(0, 3)
  const more = order.lines.length - shown.length
  const payment = order.payment ? (order.payment.last4 ? `${order.payment.label} •• ${order.payment.last4}` : order.payment.label) : 'Not paid'

  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-4 rounded-lg border border-line-subtle bg-surface p-4 md:p-5">
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-col">
          <h2 id={titleId} className="text-h3 text-fg-primary">
            Order {order.number}
          </h2>
          <p className="text-body-sm text-fg-secondary">
            {ORDER_DATE.format(new Date(order.createdAt))} · {units} {units === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Badge tone={STATUS_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
      </header>

      <div className="flex items-center gap-3">
        <ul className="flex shrink-0 -space-x-2" aria-hidden="true">
          {shown.map((line) => (
            <li key={line.productId} className="size-11 overflow-hidden rounded-md border-2 border-surface bg-surface-subtle">
              <ProductImage src={line.image.src} alt="" categoryId={line.categoryId as CategoryId} sizes="48px" className="size-full" />
            </li>
          ))}
        </ul>
        <p className="min-w-0 text-body-sm text-fg-primary">
          {shown.map((l) => `${l.name} × ${l.quantity}`).join(', ')}
          {more > 0 ? <span className="text-fg-muted">, and {more} more</span> : null}
        </p>
      </div>

      <dl className="grid gap-2 text-body-sm sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <dt className="sr-only">Delivery</dt>
          <Clock aria-hidden="true" className="mt-0.5 size-icon-sm shrink-0 text-icon-muted" />
          <dd className="text-fg-secondary">{slotText(order.slot)}</dd>
        </div>
        <div className="flex items-start justify-between gap-2 sm:justify-end">
          <dt className="text-fg-secondary">Total incl. fees</dt>
          <dd className="text-price text-fg-primary">{formatMoney(order.breakdown.total)}</dd>
        </div>
      </dl>

      <div id={detailsId} hidden={!open} className="flex flex-col gap-4 border-t border-line-subtle pt-4">
        <ul className="flex flex-col gap-2 text-body-sm">
          {order.lines.map((line) => (
            <li key={line.productId} className="flex justify-between gap-3">
              <span className="min-w-0 text-fg-primary">
                {line.name} <span className="text-fg-muted">· {line.unit} × {line.quantity}</span>
              </span>
              <span className="shrink-0 tabular-nums text-fg-secondary">{formatMoney(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <BillDetails breakdown={order.breakdown} />
        <p className="flex items-start gap-2 text-body-sm text-fg-secondary">
          <MapPin aria-hidden="true" className="mt-0.5 size-icon-sm shrink-0 text-icon-muted" />
          <span>
            {order.address.label}: {order.address.building}, {order.address.street}, {order.address.area}
          </span>
        </p>
        <p className="flex items-start gap-2 text-body-sm text-fg-secondary">
          <CreditCard aria-hidden="true" className="mt-0.5 size-icon-sm shrink-0 text-icon-muted" />
          <span>Paid with {payment}</span>
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row-reverse sm:items-center sm:justify-between">
        <Button
          onClick={() => onRepeat(order)}
          loading={repeating}
          loadingText="Checking stock…"
          disabled={busy && !repeating}
          className="sm:w-auto"
          fullWidth
          aria-describedby={`${titleId}-repeat-hint`}
        >
          <RotateCcw aria-hidden="true" /> Repeat order
        </Button>
        <span id={`${titleId}-repeat-hint`} className="sr-only">
          Adds these products to your cart at today's prices and stock, for you to review.
        </span>
        <Button variant="tertiary" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((v) => !v)} className="-ms-3 self-start">
          {open ? 'Hide details' : 'Order details'}
          <ChevronDown aria-hidden="true" className={cn('transition-transform transition-fast', open && 'rotate-180')} />
        </Button>
      </div>
    </article>
  )
}
