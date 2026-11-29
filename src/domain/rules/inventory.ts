import type { InventoryStatus } from '@/domain/models'

/** Most of one product a single order may contain, regardless of stock. */
export const MAX_QUANTITY_PER_PRODUCT = 10
/** At or below this many units a product is shown as "low stock". */
export const LOW_STOCK_THRESHOLD = 5

export function inventoryStatusFor(stock: number): InventoryStatus {
  if (stock <= 0) return 'out_of_stock'
  if (stock <= LOW_STOCK_THRESHOLD) return 'low_stock'
  return 'in_stock'
}

export function maxOrderQuantityFor(stock: number): number {
  return Math.max(0, Math.min(stock, MAX_QUANTITY_PER_PRODUCT))
}
