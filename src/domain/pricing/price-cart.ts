import type { Discount, Fee, PriceBreakdown, PricedLine, Tax } from '@/domain/models'
import { CURRENCY, formatMoney, percentOf, type Fils } from '@/domain/money'
import { DEFAULT_PRICING_CONFIG, type PricingConfig, type PromoRule } from './pricing-config'

export interface PricingLineInput {
  productId: string
  quantity: number
  unitPrice: Fils
  unitMrp: Fils
}

export interface PriceCartInput {
  /** Only orderable lines (in stock, still sold) — unavailable lines are never charged. */
  lines: readonly PricingLineInput[]
  promoCode?: string | undefined
}

export type PromoEvaluation =
  | { ok: true; discount: Discount }
  | { ok: false; code: string; reason: string }

export function evaluatePromo(code: string, subtotal: Fils, config: PricingConfig = DEFAULT_PRICING_CONFIG): PromoEvaluation {
  const normalised = code.trim().toUpperCase()
  const rule = config.promos.find((p) => p.code === normalised)
  if (!rule) return { ok: false, code: normalised, reason: "This code isn't valid." }
  if (rule.minSubtotal !== undefined && subtotal < rule.minSubtotal) {
    return { ok: false, code: normalised, reason: `Add ${formatMoney(rule.minSubtotal - subtotal)} more to use this code.` }
  }
  return { ok: true, discount: { code: rule.code, label: rule.label, amount: Math.min(promoAmount(rule, subtotal), subtotal) } }
}

function promoAmount(rule: PromoRule, subtotal: Fils): Fils {
  if (rule.type === 'fixed') return rule.amount
  const amount = percentOf(subtotal, rule.percent)
  return rule.maxAmount === undefined ? amount : Math.min(amount, rule.maxAmount)
}

/**
 * The single pricing function. Every total in the app — cart, checkout,
 * order, mock server — comes from here.
 *
 *   subtotal        = Σ unitPrice × qty
 *   discount        = promo, applied to items only, never below zero
 *   fees            = delivery + service (non-empty carts only)
 *   tax             = inclusive: informational; exclusive: added
 *   total           = subtotal − discount + fees (+ exclusive tax)
 */
export function priceCart(input: PriceCartInput, config: PricingConfig = DEFAULT_PRICING_CONFIG): PriceBreakdown & { promoError: PromoEvaluation | null } {
  const lines: PricedLine[] = input.lines
    .filter((l) => l.quantity > 0)
    .map((l) => ({
      productId: l.productId,
      quantity: l.quantity,
      unitPrice: l.unitPrice,
      unitMrp: Math.max(l.unitMrp, l.unitPrice),
      lineTotal: l.unitPrice * l.quantity,
      lineMrpTotal: Math.max(l.unitMrp, l.unitPrice) * l.quantity,
    }))

  const itemCount = lines.reduce((n, l) => n + l.quantity, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
  const mrpTotal = lines.reduce((sum, l) => sum + l.lineMrpTotal, 0)
  const isEmpty = itemCount === 0

  let discount: Discount | null = null
  let promoError: PromoEvaluation | null = null
  if (input.promoCode && !isEmpty) {
    const result = evaluatePromo(input.promoCode, subtotal, config)
    if (result.ok) discount = result.discount
    else promoError = result
  }
  const discountedSubtotal = subtotal - (discount?.amount ?? 0)

  const fees: Fee[] = isEmpty
    ? []
    : [
        (() => {
          const waived = config.delivery.freeAbove !== null && subtotal >= config.delivery.freeAbove
          return {
            kind: 'delivery' as const,
            label: 'Delivery fee',
            description: config.delivery.description,
            originalAmount: config.delivery.fee,
            amount: waived ? 0 : config.delivery.fee,
            waived,
          }
        })(),
        {
          kind: 'service' as const,
          label: 'Service fee',
          description: config.service.description,
          originalAmount: config.service.fee,
          amount: config.service.fee,
          waived: false,
        },
      ]
  const feeTotal = fees.reduce((sum, f) => sum + f.amount, 0)
  const taxableAmount = discountedSubtotal + feeTotal

  let tax: Tax | null = null
  if (config.tax && !isEmpty) {
    const { ratePercent, mode, label } = config.tax
    const amount =
      mode === 'inclusive'
        ? Math.round((taxableAmount * ratePercent) / (100 + ratePercent))
        : percentOf(taxableAmount, ratePercent)
    tax = { label, ratePercent, mode, amount }
  }

  const total = taxableAmount + (tax?.mode === 'exclusive' ? tax.amount : 0)
  const productSavings = mrpTotal - subtotal
  const waivedFees = fees.reduce((sum, f) => sum + (f.originalAmount - f.amount), 0)

  return {
    currency: CURRENCY,
    lines,
    itemCount,
    mrpTotal,
    subtotal,
    productSavings,
    discount,
    fees,
    tax,
    total,
    totalSavings: productSavings + (discount?.amount ?? 0) + waivedFees,
    promoError,
  }
}

/** Sum of the fees actually charged (after waivers) — for "incl. AED 20.00 fees" style summaries. */
export function chargedFees(breakdown: Pick<PriceBreakdown, 'fees'>): Fils {
  return breakdown.fees.reduce((sum, fee) => sum + fee.amount, 0)
}
