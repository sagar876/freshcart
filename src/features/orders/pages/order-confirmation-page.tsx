import { CircleCheck, Clock, MapPin, Package, Phone, Truck } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { ROUTES } from '@/config/routes'
import { formatMoney } from '@/domain/money'
import { BillDetails } from '@/features/cart/components/bill-details'
import { slotText } from '@/features/checkout/format'
import { ProductImage } from '@/features/products/components/product-image'
import { getErrorMessage } from '@/lib/errors'
import { useOrder } from '../queries'

const NEXT_STEPS = [
  { icon: Package, title: 'We pick and pack your order', body: 'Chilled items stay cold until they leave the store.' },
  { icon: Phone, title: 'We text you when it’s on its way', body: 'Your driver may call if they need directions.' },
  { icon: Truck, title: 'Your groceries arrive', body: 'Need to change something? Contact us before packing starts.' },
]

/** Order confirmation (Figma M5): what was ordered, when and where it's coming, what was paid, what happens next. */
export function OrderConfirmationPage() {
  useDocumentTitle('Order confirmed')
  const { orderId = '' } = useParams()
  const order = useOrder(orderId)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (order.data) headingRef.current?.focus()
  }, [order.data])

  if (order.isPending) {
    return (
      <SkeletonGroup label="Loading your order" className="mx-auto flex max-w-2xl flex-col gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </SkeletonGroup>
    )
  }
  if (order.isError) {
    return (
      <div className="mx-auto max-w-2xl">
        <Alert tone="error" title="We couldn't load this order" action={<Button variant="secondary" onClick={() => void order.refetch()}>Try again</Button>}>
          {getErrorMessage(order.error)}
        </Alert>
      </div>
    )
  }

  const o = order.data
  const firstName = o.contact.name.split(' ')[0]
  const paidOnline = o.payment && o.payment.type !== 'cash_on_delivery'

  return (
    <div data-clarity-mask="True" className="mx-auto flex max-w-2xl flex-col gap-6 pb-12">
      <section className="flex flex-col items-center gap-3 rounded-lg border border-line-subtle bg-surface px-6 py-8 text-center">
        <CircleCheck aria-hidden="true" className="size-14 text-success-fg" strokeWidth={1.5} />
        <h1 ref={headingRef} tabIndex={-1} className="text-display text-fg-primary outline-none">
          Order confirmed
        </h1>
        <p className="text-body-lg text-fg-secondary">Thanks, {firstName}. We've sent a confirmation to {o.contact.email}.</p>
        <p className="rounded-md bg-surface-selected px-3 py-1 text-label text-fg-brand">Order {o.number}</p>
      </section>

      <Alert tone="info" title="Prototype order">
        This order was placed in a prototype. No real payment was taken and nothing will be delivered.
      </Alert>

      <section aria-labelledby="delivery-title" className="flex flex-col gap-3 rounded-lg border border-line-subtle bg-surface p-4">
        <h2 id="delivery-title" className="text-h2 text-fg-primary">
          Delivery
        </h2>
        <p className="flex items-start gap-3 text-body-sm">
          <Clock aria-hidden="true" className="mt-0.5 size-icon-md shrink-0 text-fg-brand" />
          <span className="text-label text-fg-primary">{slotText(o.slot)}</span>
        </p>
        <p className="flex items-start gap-3 text-body-sm text-fg-secondary">
          <MapPin aria-hidden="true" className="mt-0.5 size-icon-md shrink-0 text-fg-brand" />
          <span>
            <span className="block text-label text-fg-primary">{o.contact.name}</span>
            {o.address.building}, {o.address.street}, {o.address.area}, {o.address.city}
            {o.instructions ? <span className="block text-fg-muted">Delivery instructions: {o.instructions}</span> : null}
          </span>
        </p>
      </section>

      <section aria-labelledby="items-title" className="flex flex-col gap-3 rounded-lg border border-line-subtle bg-surface p-4">
        <h2 id="items-title" className="text-h2 text-fg-primary">
          Your items
        </h2>
        <ul className="flex flex-col gap-3">
          {o.lines.map((line) => (
            <li key={line.productId} className="flex items-center gap-3 text-body-sm">
              <ProductImage src={line.image.src} alt="" sizes="48px" className="size-12 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-fg-primary">{line.name}</span>
                <span className="text-fg-muted">
                  {line.unit} × {line.quantity}
                </span>
              </span>
              <span className="tabular-nums text-fg-primary">{formatMoney(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Payment" className="flex flex-col gap-4 rounded-lg border border-line-subtle bg-surface p-4">
        <BillDetails breakdown={o.breakdown} />
        <p className="rounded-md bg-surface-subtle px-3 py-2 text-label text-fg-primary">
          {paidOnline
            ? `Paid ${formatMoney(o.breakdown.total)} with ${o.payment?.label}${o.payment?.last4 ? ` •• ${o.payment.last4}` : ''}`
            : `Pay ${formatMoney(o.breakdown.total)} on delivery, by cash or card`}
        </p>
      </section>

      <section aria-labelledby="next-title" className="flex flex-col gap-4 rounded-lg border border-line-subtle bg-surface p-4">
        <h2 id="next-title" className="text-h2 text-fg-primary">
          What happens next
        </h2>
        <ol className="flex flex-col gap-4">
          {NEXT_STEPS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-3">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-selected text-fg-brand">
                <Icon className="size-icon-md" />
              </span>
              <span className="flex flex-col">
                <span className="text-label text-fg-primary">{title}</span>
                <span className="text-body-sm text-fg-secondary">{body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <Button asChild size="lg" fullWidth>
        <Link to={ROUTES.home}>Continue shopping</Link>
      </Button>
    </div>
  )
}
