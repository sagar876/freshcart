import { z } from 'zod'

export const CATEGORY_IDS = [
  'fruits',
  'vegetables',
  'dairy-eggs',
  'bakery',
  'snacks',
  'beverages',
  'staples',
  'personal-care',
  'household',
] as const

export const CategoryIdSchema = z.enum(CATEGORY_IDS)
export type CategoryId = z.infer<typeof CategoryIdSchema>

export const CategorySchema = z.object({
  id: CategoryIdSchema,
  name: z.string(),
  image: z.string(),
  productCount: z.number().int().nonnegative(),
})
export type Category = z.infer<typeof CategorySchema>

export const BADGES = ['bestseller', 'organic', 'new', 'local', 'vegan', 'value-pack'] as const
export const BadgeSchema = z.enum(BADGES)
export type Badge = z.infer<typeof BadgeSchema>

export const InventoryStatusSchema = z.enum(['in_stock', 'low_stock', 'out_of_stock'])
export type InventoryStatus = z.infer<typeof InventoryStatusSchema>

export const ProductImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
})

export const ProductSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  brand: z.string(),
  description: z.string(),
  categoryId: CategoryIdSchema,
  image: ProductImageSchema,
  /** Pack size shown to shoppers, e.g. "1 kg", "6 × 1.5 L". */
  unit: z.string(),
  /** Selling price in fils (VAT-inclusive). */
  price: z.number().int().nonnegative(),
  /** Maximum retail price in fils. Equal to price when there's no discount. */
  mrp: z.number().int().nonnegative(),
  /** Whole-number percentage off MRP, derived from price and MRP. */
  discountPercent: z.number().int().min(0).max(100),
  stock: z.number().int().nonnegative(),
  inventoryStatus: InventoryStatusSchema,
  /** Most a shopper can add to the cart right now (limit per order, capped by stock). */
  maxOrderQuantity: z.number().int().nonnegative(),
  badges: z.array(BadgeSchema),
})
export type Product = z.infer<typeof ProductSchema>

export const SORT_OPTIONS = ['relevance', 'price-asc', 'price-desc', 'discount', 'name'] as const
export const SortOptionSchema = z.enum(SORT_OPTIONS)
export type SortOption = z.infer<typeof SortOptionSchema>

export const ProductQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: CategoryIdSchema.optional(),
  brands: z.array(z.string()).optional(),
  badges: z.array(BadgeSchema).optional(),
  inStockOnly: z.boolean().optional(),
  minPrice: z.number().int().nonnegative().optional(),
  maxPrice: z.number().int().nonnegative().optional(),
  sort: SortOptionSchema.optional(),
  page: z.number().int().min(1).optional(),
  pageSize: z.number().int().min(1).max(100).optional(),
})
export type ProductQuery = z.infer<typeof ProductQuerySchema>

export const ProductPageSchema = z.object({
  items: z.array(ProductSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  /** Values available for filtering within the current search/category. */
  facets: z.object({
    brands: z.array(z.object({ value: z.string(), count: z.number().int() })),
    badges: z.array(z.object({ value: BadgeSchema, count: z.number().int() })),
    priceRange: z.object({ min: z.number().int(), max: z.number().int() }),
  }),
})
export type ProductPage = z.infer<typeof ProductPageSchema>

export const InventoryItemSchema = z.object({
  productId: z.string(),
  stock: z.number().int().nonnegative(),
  inventoryStatus: InventoryStatusSchema,
  maxOrderQuantity: z.number().int().nonnegative(),
  price: z.number().int().nonnegative(),
  /** False when the product no longer exists in the catalogue. */
  available: z.boolean(),
})
export type InventoryItem = z.infer<typeof InventoryItemSchema>
