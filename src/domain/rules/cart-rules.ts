import type { CartIssue, CartLine, CartQuote, PriceBreakdown } from '@/domain/models'
import { priceCart } from '@/domain/pricing/price-cart'
import { MAX_QUANTITY_PER_PRODUCT } from './inventory'

/** Clamp a requested quantity to what can be ordered (0 removes the line). */
export function clampQuantity(requested: number, maxOrderQuantity = MAX_QUANTITY_PER_PRODUCT): number {
  if (!Number.isFinite(requested)) return 0
  return Math.max(0, Math.min(Math.floor(requested), maxOrderQuantity, MAX_QUANTITY_PER_PRODUCT))
}

/** Lines that can be priced and ordered (in stock, still sold). */
export function orderableLines(lines: readonly CartLine[], quote: CartQuote | undefined): CartLine[] {
  if (!quote) return [...lines]
  const blocked = new Set(
    quote.issues.filter((i) => i.type === 'out_of_stock' || i.type === 'unavailable').map((i) => i.productId),
  )
  return lines.filter((line) => !blocked.has(line.productId))
}

/**
 * Applies a fresh quote to the cart: caps quantities to available stock and
 * refreshes price snapshots. Out-of-stock and discontinued lines stay in the
 * cart (shown as unavailable) until the shopper removes them.
 */
export function reconcileCart(lines: readonly CartLine[], quote: CartQuote): CartLine[] {
  const byProduct = new Map(quote.availability.map((a) => [a.productId, a]))
  return lines.map((line) => {
    const current = byProduct.get(line.productId)
    if (!current || !current.available || current.inventoryStatus === 'out_of_stock') return line
    const quantity = Math.min(line.quantity, current.maxOrderQuantity)
    const priceChanged = current.price !== line.snapshot.price || current.mrp !== line.snapshot.mrp
    if (quantity === line.quantity && !priceChanged) return line
    return {
      ...line,
      quantity,
      snapshot: priceChanged ? { ...line.snapshot, price: current.price, mrp: current.mrp } : line.snapshot,
    }
  })
}

/** True when the cart can proceed to checkout: something orderable and no blocking issue. */
export function hasBlockingIssues(issues: readonly CartIssue[]): boolean {
  return issues.some((i) => i.type === 'out_of_stock' || i.type === 'unavailable')
}

/**
 * Instant client-side pricing from the cart's own snapshots, using the same
 * priceCart() rules as the server. Lines the last quote marked unavailable are
 * excluded and quantities are capped to the last known stock. The server quote
 * replaces this as soon as it arrives.
 */
export function estimateCart(lines: readonly CartLine[], lastQuote: CartQuote | undefined, promoCode: string | null): PriceBreakdown {
  const availability = new Map(lastQuote?.availability.map((a) => [a.productId, a]))
  const pricingLines = lines.flatMap((line) => {
    const a = availability.get(line.productId)
    if (a && (!a.available || a.inventoryStatus === 'out_of_stock')) return []
    const quantity = a ? Math.min(line.quantity, a.maxOrderQuantity) : line.quantity
    return [{ productId: line.productId, quantity, unitPrice: line.snapshot.price, unitMrp: line.snapshot.mrp }]
  })
  // Drop the promo error field: estimates never surface promo validation.
  const { promoError: _promoError, ...breakdown } = priceCart({ lines: pricingLines, promoCode: promoCode ?? undefined })
  return breakdown
}
