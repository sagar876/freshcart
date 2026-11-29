import type { Fils } from '@/domain/money'

/** Whole-number % off MRP, rounded down so the label never overstates the saving. */
export function discountPercent(price: Fils, mrp: Fils): number {
  if (mrp <= 0 || price >= mrp) return 0
  return Math.floor(((mrp - price) / mrp) * 100)
}
