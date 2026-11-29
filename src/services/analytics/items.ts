import type { CartLine, OrderLine, PriceBreakdown, Product } from '@/domain/models'
import type { AnalyticsItem } from './events'

/** Fils → AED decimal for analytics. */
export const toAed = (fils: number) => Math.round(fils) / 100

export function productItem(product: Product, quantity = 1, index?: number): AnalyticsItem {
  return {
    item_id: product.id,
    item_name: product.name,
    item_brand: product.brand,
    item_category: product.categoryId,
    price: toAed(product.price),
    quantity,
    ...(product.mrp > product.price ? { discount: toAed(product.mrp - product.price) } : {}),
    ...(index !== undefined ? { index } : {}),
  }
}

export function cartLineItem(line: Pick<CartLine, 'productId' | 'quantity' | 'snapshot'>, quantity = line.quantity): AnalyticsItem {
  return {
    item_id: line.productId,
    item_name: line.snapshot.name,
    item_brand: line.snapshot.brand,
    item_category: line.snapshot.categoryId ?? 'unknown',
    price: toAed(line.snapshot.price),
    quantity,
  }
}

export function orderLineItem(line: OrderLine): AnalyticsItem {
  return {
    item_id: line.productId,
    item_name: line.name,
    item_brand: line.brand,
    item_category: line.categoryId,
    price: toAed(line.unitPrice),
    quantity: line.quantity,
  }
}

export function ecommerce(items: AnalyticsItem[], value?: number) {
  return { currency: 'AED' as const, value: value ?? items.reduce((sum, i) => sum + i.price * i.quantity, 0), items }
}

export function breakdownValue(breakdown: PriceBreakdown) {
  return toAed(breakdown.total)
}
