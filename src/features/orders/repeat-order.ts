import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { create } from 'zustand'
import { notify } from '@/components/ui/toast'
import { ROUTES } from '@/config/routes'
import type { Fils } from '@/domain/money'
import type { Order, Product } from '@/domain/models'
import { useCartStore } from '@/features/cart/cart-store'
import { productOptions } from '@/features/products/queries'
import { AppError } from '@/lib/errors'

/** What happened to each line of the order when it was added to the cart again. */
export interface RepeatOrderResult {
  orderNumber: string
  addedUnits: number
  notSold: string[]
  outOfStock: string[]
  /** Added, but fewer than last time (stock or the per-order limit). */
  reduced: { name: string; wanted: number; added: number }[]
  /** Added at today's price, which differs from what was paid. */
  priceChanged: { name: string; was: Fils; now: Fils }[]
}

export function hasRepeatIssues(r: RepeatOrderResult) {
  return r.notSold.length + r.outOfStock.length + r.reduced.length + r.priceChanged.length > 0
}

/** The last repeat's result, shown on the cart until dismissed (memory only). */
export const useRepeatNoticeStore = create<{ result: RepeatOrderResult | null; set: (r: RepeatOrderResult | null) => void }>()((set) => ({
  result: null,
  set: (result) => set({ result }),
}))

/**
 * "Repeat order": adds a past order's products to the cart at today's prices and
 * stock, through the cart's normal rules (so limits and stock caps apply), then
 * opens the cart for review. Only products are copied — never the old delivery
 * time, address choice or payment. Checkout then validates everything again.
 */
export function useRepeatOrder() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [pendingId, setPendingId] = useState<string | null>(null)

  const repeat = async (order: Order) => {
    if (pendingId) return
    setPendingId(order.id)
    try {
      // Check every product first, so a network problem adds nothing rather than half an order.
      const current = await Promise.all(
        order.lines.map(async (line) => {
          try {
            const product = await queryClient.fetchQuery({ ...productOptions(line.productId), staleTime: 0 })
            return { line, product: product as Product | null }
          } catch (error) {
            if (error instanceof AppError && error.status === 404) return { line, product: null }
            throw error
          }
        }),
      )

      const result: RepeatOrderResult = { orderNumber: order.number, addedUnits: 0, notSold: [], outOfStock: [], reduced: [], priceChanged: [] }
      const cart = useCartStore.getState()
      for (const { line, product } of current) {
        if (!product) {
          result.notSold.push(line.name)
          continue
        }
        if (product.maxOrderQuantity === 0 || product.inventoryStatus === 'out_of_stock') {
          result.outOfStock.push(product.name)
          continue
        }
        const before = cart.lines.find((l) => l.productId === product.id)?.quantity ?? 0
        useCartStore.getState().addItem(product, line.quantity)
        const after = useCartStore.getState().lines.find((l) => l.productId === product.id)?.quantity ?? 0
        const added = after - before
        result.addedUnits += added
        if (added < line.quantity) result.reduced.push({ name: product.name, wanted: line.quantity, added })
        if (product.price !== line.unitPrice) result.priceChanged.push({ name: product.name, was: line.unitPrice, now: product.price })
      }

      useRepeatNoticeStore.getState().set(hasRepeatIssues(result) ? result : null)
      if (result.addedUnits > 0) {
        notify({
          tone: 'success',
          id: `repeat-${order.id}`,
          message: `${result.addedUnits} ${result.addedUnits === 1 ? 'item' : 'items'} from ${order.number} added to your cart`,
        })
      } else {
        notify({ tone: 'error', id: `repeat-${order.id}`, message: `Nothing from ${order.number} could be added right now` })
      }
      void navigate(ROUTES.cart)
    } catch {
      notify({ tone: 'error', id: `repeat-${order.id}`, message: "We couldn't check today's stock. Nothing was added. Try again." })
    } finally {
      setPendingId(null)
    }
  }

  return { repeat, pendingId }
}
