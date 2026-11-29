import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import type { CartLine, CartQuote, CartQuoteRequest, PriceBreakdown } from '@/domain/models'
import { estimateCart, hasBlockingIssues } from '@/domain/rules/cart-rules'
import { MAX_QUANTITY_PER_PRODUCT } from '@/domain/rules/inventory'
import { fetchCartQuote } from './api'
import { useCartStore } from './cart-store'

export const cartKeys = {
  all: ['cart'] as const,
  quote: (request: CartQuoteRequest) => [...cartKeys.all, 'quote', request] as const,
}

function toQuoteRequest(lines: readonly CartLine[], promoCode: string | null): CartQuoteRequest {
  return {
    lines: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, expectedUnitPrice: l.snapshot.price })),
    ...(promoCode ? { promoCode } : {}),
  }
}

/**
 * The server-priced cart. Every cart total shown anywhere comes from this
 * quote (computed by the shared priceCart() rules) — never from components.
 * Each fresh quote is reconciled into the cart store (stock caps, price updates).
 */
export function useCartQuote() {
  const { lines, promoCode, reconcile } = useCartStore(
    useShallow((s) => ({ lines: s.lines, promoCode: s.promoCode, reconcile: s.reconcile })),
  )
  const request = useMemo(() => toQuoteRequest(lines, promoCode), [lines, promoCode])

  const query = useQuery({
    queryKey: cartKeys.quote(request),
    queryFn: ({ signal }) => fetchCartQuote(request, signal),
    enabled: lines.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    if (query.data && !query.isPlaceholderData) reconcile(query.data)
  }, [query.data, query.isPlaceholderData, reconcile])

  return query
}

export type CartLineState = 'available' | 'out_of_stock' | 'unavailable'

export type CartSummaryLine = CartLine & {
  state: CartLineState
  /** Most the shopper can order right now (stock and per-order limit). */
  maxOrderQuantity: number
  /** Priced line total, or null when the line isn't charged (unavailable). */
  lineTotal: number | null
  lineMrpTotal: number | null
}

export interface CartSummary {
  lines: CartSummaryLine[]
  /** Totals to show now: the server quote when current, else an instant estimate from the same pricing rules. */
  breakdown: PriceBreakdown
  quote: CartQuote | undefined
  /** True while the shown totals are an estimate the server hasn't confirmed yet. */
  isConfirming: boolean
  isEmpty: boolean
  isError: boolean
  refetch: () => void
  /** Unavailable items in the cart that must be removed before checkout. */
  hasUnavailableItems: boolean
  /** True when there's something orderable, nothing blocks checkout and the server has confirmed the total. */
  canCheckout: boolean
}

/** Cart lines joined with live availability and priced totals — everything a cart view needs. */
export function useCartSummary(): CartSummary {
  const lines = useCartStore((s) => s.lines)
  const promoCode = useCartStore((s) => s.promoCode)
  const query = useCartQuote()
  const quote = query.data
  const isCurrent = Boolean(quote) && !query.isPlaceholderData

  const breakdown = useMemo(
    () => (isCurrent && quote ? quote.breakdown : estimateCart(lines, quote, promoCode)),
    [isCurrent, quote, lines, promoCode],
  )

  const summaryLines = useMemo(() => {
    const availability = new Map(quote?.availability.map((a) => [a.productId, a]))
    const priced = new Map(breakdown.lines.map((l) => [l.productId, l]))
    return lines.map((line): CartSummaryLine => {
      const a = availability.get(line.productId)
      const state: CartLineState = !a ? 'available' : !a.available ? 'unavailable' : a.inventoryStatus === 'out_of_stock' ? 'out_of_stock' : 'available'
      const p = priced.get(line.productId)
      return {
        ...line,
        state,
        maxOrderQuantity: a?.maxOrderQuantity ?? MAX_QUANTITY_PER_PRODUCT,
        lineTotal: p?.lineTotal ?? null,
        lineMrpTotal: p?.lineMrpTotal ?? null,
      }
    })
  }, [lines, quote, breakdown])

  const hasUnavailableItems = summaryLines.some((l) => l.state !== 'available')

  return {
    lines: summaryLines,
    breakdown,
    quote,
    isConfirming: lines.length > 0 && !isCurrent,
    isEmpty: lines.length === 0,
    isError: query.isError,
    refetch: () => void query.refetch(),
    hasUnavailableItems,
    canCheckout: isCurrent && breakdown.itemCount > 0 && !hasBlockingIssues(quote?.issues ?? []),
  }
}
