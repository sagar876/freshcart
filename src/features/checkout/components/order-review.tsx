import { Clock, MapPin, ShoppingBasket } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/config/routes'
import type { Address, DeliverySlot } from '@/domain/models'
import { formatMoney } from '@/domain/money'
import type { Contact } from '@/domain/validation/contact-address'
import type { CartSummaryLine } from '@/features/cart/queries'
import { ProductImage } from '@/features/products/components/product-image'
import { slotText } from '../format'

function ReviewRow({ icon, title, to, changeLabel, children }: { icon: ReactNode; title: string; to: string; changeLabel: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-4">
      <span aria-hidden="true" className="mt-0.5 text-fg-brand [&_svg]:size-icon-md">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-body-sm">
        <h3 className="text-caption text-fg-muted">{title}</h3>
        {children}
      </div>
      <Link
        to={to}
        aria-label={changeLabel}
        className="-my-2 -me-2 inline-flex min-h-touch shrink-0 items-center rounded-md px-3 text-label text-fg-brand hover:bg-surface-subtle focus-ring"
      >
        Change
      </Link>
    </div>
  )
}

interface OrderReviewProps {
  contact: Contact
  address: Address
  instructions: string
  slot: DeliverySlot
  lines: CartSummaryLine[]
}

/** Everything about the order in one place, each part editable — nothing changes at payment. */
export function OrderReview({ contact, address, instructions, slot, lines }: OrderReviewProps) {
  const orderable = lines.filter((l) => l.state === 'available')
  return (
    <section aria-labelledby="review-title" className="flex flex-col">
      <h2 id="review-title" className="text-h2 text-fg-primary">
        Review your order
      </h2>
      <div className="mt-3 divide-y divide-line-subtle rounded-lg border border-line-subtle bg-surface px-4">
        <ReviewRow icon={<MapPin />} title="Delivering to" to={ROUTES.checkoutDetails} changeLabel="Change delivery details">
          <p className="text-label text-fg-primary">{contact.name}</p>
          <p className="text-fg-secondary">
            {address.building}, {address.street}, {address.area}, {address.city}
          </p>
          <p className="text-fg-secondary">{contact.phone}</p>
          {instructions ? <p className="text-fg-muted">Delivery instructions: {instructions}</p> : null}
        </ReviewRow>
        <ReviewRow icon={<Clock />} title="Delivery time" to={ROUTES.checkoutDeliveryTime} changeLabel="Change delivery time">
          <p className="text-label text-fg-primary">{slotText(slot)}</p>
        </ReviewRow>
        <ReviewRow icon={<ShoppingBasket />} title={`Items (${orderable.reduce((n, l) => n + l.quantity, 0)})`} to={ROUTES.cart} changeLabel="Change items in your cart">
          <ul className="mt-1 flex flex-col gap-2">
            {orderable.map((line) => (
              <li key={line.productId} className="flex items-center gap-3">
                <ProductImage src={line.snapshot.image.src} alt="" sizes="48px" className="size-10 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-fg-primary">
                  {line.snapshot.name} <span className="text-fg-muted">× {line.quantity}</span>
                </span>
                <span className="tabular-nums text-fg-primary">{line.lineTotal !== null ? formatMoney(line.lineTotal) : ''}</span>
              </li>
            ))}
          </ul>
        </ReviewRow>
      </div>
    </section>
  )
}
