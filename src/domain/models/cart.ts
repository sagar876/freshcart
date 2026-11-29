import { z } from 'zod'
import { InventoryStatusSchema } from './catalog'
import { PriceBreakdownSchema } from './pricing'

export const CartLineInputSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
})
export type CartLineInput = z.infer<typeof CartLineInputSchema>

/** What the cart remembers about a product when it was added, for display and change detection. */
export const CartProductSnapshotSchema = z.object({
  name: z.string(),
  /** Optional for carts saved before categories were recorded. */
  categoryId: z.string().optional(),
  brand: z.string(),
  unit: z.string(),
  image: z.object({ src: z.string(), alt: z.string() }),
  price: z.number().int(),
  mrp: z.number().int(),
})
export type CartProductSnapshot = z.infer<typeof CartProductSnapshotSchema>

export const CartLineSchema = CartLineInputSchema.extend({
  snapshot: CartProductSnapshotSchema,
  addedAt: z.string(),
})
export type CartLine = z.infer<typeof CartLineSchema>

export const CartIssueSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('out_of_stock'), productId: z.string() }),
  z.object({ type: z.literal('unavailable'), productId: z.string() }),
  z.object({
    type: z.literal('quantity_reduced'),
    productId: z.string(),
    requested: z.number().int(),
    available: z.number().int(),
  }),
  z.object({
    type: z.literal('price_changed'),
    productId: z.string(),
    previousPrice: z.number().int(),
    currentPrice: z.number().int(),
  }),
  z.object({ type: z.literal('promo_invalid'), code: z.string(), reason: z.string() }),
])
export type CartIssue = z.infer<typeof CartIssueSchema>

export const CartQuoteRequestSchema = z.object({
  lines: z.array(
    CartLineInputSchema.extend({
      /** Price the shopper last saw, so the server can report changes. */
      expectedUnitPrice: z.number().int().optional(),
    }),
  ),
  promoCode: z.string().trim().toUpperCase().optional(),
})
export type CartQuoteRequest = z.infer<typeof CartQuoteRequestSchema>

export const CartQuoteSchema = z.object({
  breakdown: PriceBreakdownSchema,
  /** Current stock state of every requested product. */
  availability: z.array(
    z.object({
      productId: z.string(),
      inventoryStatus: InventoryStatusSchema,
      maxOrderQuantity: z.number().int().nonnegative(),
      price: z.number().int(),
      mrp: z.number().int(),
      available: z.boolean(),
    }),
  ),
  issues: z.array(CartIssueSchema),
})
export type CartQuote = z.infer<typeof CartQuoteSchema>
