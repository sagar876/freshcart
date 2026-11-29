/**
 * Money is always an integer number of fils (1 AED = 100 fils) inside the
 * domain, so totals never suffer floating-point drift. Convert at the edges.
 */
export type Fils = number

export const CURRENCY = 'AED' as const

/** AED amount → fils, e.g. aed(6.95) === 695. For fixtures and config only. */
export function aed(amount: number): Fils {
  return Math.round(amount * 100)
}

const formatter = new Intl.NumberFormat('en-AE', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** "AED 6.95" — presentation only. */
export function formatMoney(fils: Fils): string {
  return formatter.format(fils / 100).replace(/ /g, ' ')
}

/** Percentage of an amount, rounded half-up to the nearest fils. */
export function percentOf(fils: Fils, percent: number): Fils {
  return Math.round((fils * percent) / 100)
}
