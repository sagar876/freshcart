import { aed, type Fils } from '@/domain/money'

export type PromoRule =
  | { code: string; label: string; type: 'fixed'; amount: Fils; minSubtotal?: Fils }
  | { code: string; label: string; type: 'percent'; percent: number; maxAmount?: Fils; minSubtotal?: Fils }

export interface PricingConfig {
  delivery: {
    fee: Fils
    /** Subtotal at or above which delivery is free; null = always charged. */
    freeAbove: Fils | null
    description: string
  }
  service: {
    fee: Fils
    description: string
  }
  /** null = no tax line. 'inclusive' shows the VAT already in prices; 'exclusive' adds it. */
  tax: { label: string; ratePercent: number; mode: 'inclusive' | 'exclusive' } | null
  promos: readonly PromoRule[]
}

/**
 * Case-study baseline: AED 15 delivery and AED 5 service on every order,
 * item prices include 5% UAE VAT. Change values here only — every quote,
 * order and screen reads from this config through priceCart().
 */
export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  delivery: {
    fee: aed(15),
    freeAbove: null,
    description: 'Flat fee for every delivery, whatever slot you choose.',
  },
  service: {
    fee: aed(5),
    description: 'Covers picking, packing and keeping chilled items cold.',
  },
  tax: { label: 'VAT', ratePercent: 5, mode: 'inclusive' },
  promos: [
    { code: 'FRESH5', label: 'FRESH5 · AED 10 off', type: 'fixed', amount: aed(10) },
    { code: 'WELCOME20', label: 'WELCOME20 · 20% off (up to AED 30)', type: 'percent', percent: 20, maxAmount: aed(30), minSubtotal: aed(75) },
  ],
}
