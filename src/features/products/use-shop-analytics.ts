import { useCallback, useEffect, useRef } from 'react'
import type { Product } from '@/domain/models'
import { analytics } from '@/services/analytics/analytics-service'
import { productItem } from '@/services/analytics/items'
import type { ShopSection } from './use-shop-sections'

const LIST = { item_list_id: 'shop_home', item_list_name: 'Shop groceries' } as const
let seenThisView = new Set<string>()

/** product_list_viewed (GA4 view_item_list) once per visit to the shop page. */
export function useTrackProductList(sections: readonly ShopSection[]) {
  const tracked = useRef(false)
  useEffect(() => {
    if (tracked.current || sections.length === 0) return
    tracked.current = true
    seenThisView = new Set()
    const products = sections.flatMap((s) => s.products)
    analytics.track('product_list_viewed', { ...LIST, items: products.map((p, i) => productItem(p, 1, i)) })
  }, [sections])
}

/**
 * product_viewed when a card is at least 60% on screen for the first time in
 * this page view. Returns a ref callback for the card element.
 */
export function useProductImpression(product: Product, index: number) {
  const observer = useRef<IntersectionObserver | null>(null)
  return useCallback(
    (element: HTMLElement | null) => {
      observer.current?.disconnect()
      if (!element || seenThisView.has(product.id) || typeof IntersectionObserver === 'undefined') return
      observer.current = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting) || seenThisView.has(product.id)) return
          seenThisView.add(product.id)
          observer.current?.disconnect()
          analytics.track('product_viewed', { item_list_id: LIST.item_list_id, items: [productItem(product, 1, index)] })
        },
        { threshold: 0.6 },
      )
      observer.current.observe(element)
    },
    [product, index],
  )
}
