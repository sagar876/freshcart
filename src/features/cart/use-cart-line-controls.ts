import { useCallback } from 'react'
import { notify } from '@/components/ui/toast'
import { announce } from '@/lib/announce'
import { MAX_QUANTITY_PER_PRODUCT } from '@/domain/rules/inventory'
import { analytics } from '@/services/analytics/analytics-service'
import { cartLineItem, ecommerce } from '@/services/analytics/items'
import { useCartStore } from './cart-store'
import type { CartSummaryLine } from './queries'

/** Quantity and removal actions for one cart line, with undoable removal and screen-reader feedback. */
export function useCartLineControls(line: CartSummaryLine) {
  const { productId, snapshot, maxOrderQuantity } = line
  const name = snapshot.name

  /** Removes the line. Only − at quantity 1 shows the Undo toast; the Remove button just removes it. */
  const removeLine = useCallback((withUndo: boolean) => {
    const { lines, removeItem, restoreLine } = useCartStore.getState()
    const index = lines.findIndex((l) => l.productId === productId)
    const removed = lines[index]
    if (!removed) return
    removeItem(productId)
    analytics.track('cart_item_removed', { ...ecommerce([cartLineItem(removed)]), source: 'cart' })
    announce(`${name} removed from cart.`)
    if (!withUndo) return
    notify({
      id: `cart-${productId}`,
      message: `${name} removed from your cart`,
      action: { label: 'Undo', onClick: () => restoreLine(removed, index) },
    })
  }, [productId, name])

  const remove = useCallback(() => removeLine(false), [removeLine])

  const increment = useCallback(() => {
    const current = useCartStore.getState().lines.find((l) => l.productId === productId)?.quantity ?? 0
    useCartStore.getState().setQuantity(productId, current + 1, maxOrderQuantity)
    const next = Math.min(current + 1, maxOrderQuantity)
    if (next > current) {
      announce(`${name}: ${next} in cart.`)
      analytics.track('cart_quantity_updated', { ...ecommerce([cartLineItem(line, 1)]), source: 'cart', quantity_delta: 1, new_quantity: next })
    }
  }, [productId, name, maxOrderQuantity, line])

  const decrement = useCallback(() => {
    const current = useCartStore.getState().lines.find((l) => l.productId === productId)?.quantity ?? 0
    if (current <= 1) {
      removeLine(true)
      return
    }
    useCartStore.getState().setQuantity(productId, current - 1, maxOrderQuantity)
    announce(`${name}: ${current - 1} in cart.`)
    analytics.track('cart_quantity_updated', { ...ecommerce([cartLineItem(line, 1)]), source: 'cart', quantity_delta: -1, new_quantity: current - 1 })
  }, [productId, name, maxOrderQuantity, removeLine, line])

  const atMax = line.quantity >= maxOrderQuantity
  const limitMessage = !atMax
    ? null
    : maxOrderQuantity < MAX_QUANTITY_PER_PRODUCT
      ? `Only ${maxOrderQuantity} available`
      : `Limit ${MAX_QUANTITY_PER_PRODUCT} per order`

  return { increment, decrement, remove, limitMessage }
}
