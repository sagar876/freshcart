import { useCallback } from 'react'
import { notify } from '@/components/ui/toast'
import { announce } from '@/lib/announce'
import type { Product } from '@/domain/models'
import { MAX_QUANTITY_PER_PRODUCT } from '@/domain/rules/inventory'
import { analytics } from '@/services/analytics/analytics-service'
import { ecommerce, productItem } from '@/services/analytics/items'
import { selectQuantity, useCartStore } from './cart-store'

export interface ProductCartControls {
  quantity: number
  /** False when out of stock — the Add action must not be offered. */
  canAdd: boolean
  atMax: boolean
  max: number
  /** Why the shopper can't add more, when at the limit. */
  limitMessage: string | null
  add: () => void
  increment: () => void
  decrement: () => void
}

/**
 * Cart actions for one product, with shopper feedback. Quantity rules live in
 * the cart store and domain; this hook only connects them to the UI.
 */
export function useProductCartControls(product: Product): ProductCartControls {
  const quantity = useCartStore(selectQuantity(product.id))
  const max = product.maxOrderQuantity
  const canAdd = max > 0
  const atMax = quantity >= max

  const add = useCallback(() => {
    const { addItem } = useCartStore.getState()
    addItem(product, 1)
    const next = useCartStore.getState().lines.find((l) => l.productId === product.id)?.quantity ?? 0
    if (next > 0) {
      // No toast: it would cover the cart bar's checkout button. Screen readers are told instead.
      announce(`${product.name} added to cart. ${next} in cart.`)
      analytics.track('product_added_to_cart', { ...ecommerce([productItem(product, 1)]), source: 'listing' })
    }
  }, [product])

  const increment = useCallback(() => {
    useCartStore.getState().increment(product)
    const next = useCartStore.getState().lines.find((l) => l.productId === product.id)?.quantity ?? 0
    announce(`${product.name}: ${next} in cart.`)
    analytics.track('product_quantity_updated', { ...ecommerce([productItem(product, 1)]), source: 'listing', quantity_delta: 1, new_quantity: next })
  }, [product])

  const decrement = useCallback(() => {
    const before = useCartStore.getState().lines.find((l) => l.productId === product.id)?.quantity ?? 0
    useCartStore.getState().decrement(product.id)
    analytics.track('product_quantity_updated', {
      ...ecommerce([productItem(product, 1)]),
      source: 'listing',
      quantity_delta: -1,
      new_quantity: Math.max(0, before - 1),
    })
    if (before <= 1) {
      notify({
        id: `cart-${product.id}`,
        message: `${product.name} removed from your cart`,
        action: { label: 'Undo', onClick: () => useCartStore.getState().addItem(product, 1) },
      })
    } else {
      announce(`${product.name}: ${before - 1} in cart.`)
    }
  }, [product])

  const limitMessage = !atMax
    ? null
    : max < MAX_QUANTITY_PER_PRODUCT
      ? `Only ${max} available`
      : `Limit ${MAX_QUANTITY_PER_PRODUCT} per order`

  return { quantity, canAdd, atMax, max, limitMessage, add, increment, decrement }
}
