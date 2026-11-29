import { useEffect, useRef } from 'react'
import { analytics } from '@/services/analytics/analytics-service'
import { cartLineItem, ecommerce, toAed } from '@/services/analytics/items'
import type { CartSummary } from './queries'

/** cart_viewed (GA4 view_cart) once per visit, after the server has confirmed the total. */
export function useTrackCartView(summary: CartSummary) {
  const tracked = useRef(false)
  useEffect(() => {
    if (tracked.current || summary.isEmpty || summary.isConfirming || !summary.quote) return
    tracked.current = true
    const available = summary.lines.filter((l) => l.state === 'available')
    analytics.track('cart_viewed', {
      ...ecommerce(available.map((l) => cartLineItem(l)), toAed(summary.breakdown.total)),
      item_count: summary.breakdown.itemCount,
      has_unavailable_items: summary.hasUnavailableItems,
    })
  }, [summary])
}
