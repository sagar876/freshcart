import { z } from 'zod'

const fils = z.number().int()

export const FeeSchema = z.object({
  kind: z.enum(['delivery', 'service']),
  label: z.string(),
  /** Plain-language explanation shown next to the fee. */
  description: z.string(),
  /** Amount charged after any waiver. */
  amount: fils,
  /** Amount before waiver, so a waived fee can be shown struck through. */
  originalAmount: fils,
  waived: z.boolean(),
})
export type Fee = z.infer<typeof FeeSchema>

export const DiscountSchema = z.object({
  code: z.string(),
  label: z.string(),
  amount: fils,
})
export type Discount = z.infer<typeof DiscountSchema>

export const TaxSchema = z.object({
  label: z.string(),
  ratePercent: z.number(),
  /** 'inclusive': already inside prices (shown for information); 'exclusive': added to the total. */
  mode: z.enum(['inclusive', 'exclusive']),
  amount: fils,
})
export type Tax = z.infer<typeof TaxSchema>

export const PricedLineSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  unitPrice: fils,
  unitMrp: fils,
  lineTotal: fils,
  lineMrpTotal: fils,
})
export type PricedLine = z.infer<typeof PricedLineSchema>

/** The one shape every total in the app is read from. */
export const PriceBreakdownSchema = z.object({
  currency: z.literal('AED'),
  lines: z.array(PricedLineSchema),
  itemCount: z.number().int().nonnegative(),
  /** Σ MRP × qty — what the items would cost at full price. */
  mrpTotal: fils,
  /** Σ price × qty. */
  subtotal: fils,
  /** mrpTotal − subtotal. */
  productSavings: fils,
  discount: DiscountSchema.nullable(),
  fees: z.array(FeeSchema),
  tax: TaxSchema.nullable(),
  /** Final payable amount. */
  total: fils,
  /** productSavings + promo discount + waived fees. */
  totalSavings: fils,
})
export type PriceBreakdown = z.infer<typeof PriceBreakdownSchema>
