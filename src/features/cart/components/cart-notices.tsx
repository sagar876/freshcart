import { Alert } from '@/components/ui/alert'
import type { CartIssue } from '@/domain/models'
import { formatMoney } from '@/domain/money'
import { useCartStore } from '../cart-store'

/** Explains changes made to the cart since the shopper last looked: stock caps and price moves. */
export function CartNotices() {
  const notices = useCartStore((s) => s.notices)
  const lines = useCartStore((s) => s.lines)
  const dismiss = useCartStore((s) => s.dismissNotices)
  if (notices.length === 0) return null

  const nameOf = (productId: string) => lines.find((l) => l.productId === productId)?.snapshot.name ?? 'An item'
  const describe = (issue: CartIssue): string | null => {
    switch (issue.type) {
      case 'quantity_reduced':
        return `${nameOf(issue.productId)}: only ${issue.available} available, so we updated your quantity.`
      case 'price_changed':
        return `${nameOf(issue.productId)} is now ${formatMoney(issue.currentPrice)} (was ${formatMoney(issue.previousPrice)}).`
      default:
        return null
    }
  }
  const messages = notices.map(describe).filter((m): m is string => m !== null)
  if (messages.length === 0) return null

  return (
    <Alert tone="warning" title="Your cart has been updated" onDismiss={dismiss}>
      <ul className="flex flex-col gap-1">
        {messages.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
    </Alert>
  )
}
