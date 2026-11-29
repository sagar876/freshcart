import type { Badge, Category, InventoryItem, Product, ProductPage, ProductQuery } from '@/domain/models'
import { discountPercent } from '@/domain/rules/discount'
import { inventoryStatusFor, maxOrderQuantityFor } from '@/domain/rules/inventory'
import { CATEGORY_SEEDS } from './data/categories'
import { PRODUCT_SEEDS, type ProductSeed } from './data/products'
import type { MockDb } from './db'

const imageSrc = (key: string) => `/images/products/${key}.webp`
const categoryName = new Map(CATEGORY_SEEDS.map((c) => [c.id, c.name]))

export function toProduct(seed: ProductSeed, db: MockDb): Product {
  const stock = db.data.stock[seed.id] ?? 0
  const price = db.data.priceOverrides[seed.id] ?? seed.price
  const mrp = Math.max(seed.mrp, price)
  return {
    id: seed.id,
    sku: seed.sku,
    name: seed.name,
    brand: seed.brand,
    description: seed.description,
    categoryId: seed.categoryId,
    image: { src: imageSrc(seed.imageKey), alt: seed.imageAlt },
    unit: seed.unit,
    price,
    mrp,
    discountPercent: discountPercent(price, mrp),
    stock,
    inventoryStatus: inventoryStatusFor(stock),
    maxOrderQuantity: maxOrderQuantityFor(stock),
    badges: seed.badges,
  }
}

export function findProduct(id: string, db: MockDb): Product | null {
  const seed = PRODUCT_SEEDS.find((p) => p.id === id)
  return seed ? toProduct(seed, db) : null
}

export function listCategories(): Category[] {
  return CATEGORY_SEEDS.map((c) => ({
    id: c.id,
    name: c.name,
    image: imageSrc(c.imageKey),
    productCount: PRODUCT_SEEDS.filter((p) => p.categoryId === c.id).length,
  }))
}

export function inventoryFor(ids: readonly string[], db: MockDb): InventoryItem[] {
  return ids.map((id) => {
    const product = findProduct(id, db)
    if (!product) {
      return { productId: id, stock: 0, inventoryStatus: 'out_of_stock', maxOrderQuantity: 0, price: 0, available: false }
    }
    return {
      productId: id,
      stock: product.stock,
      inventoryStatus: product.inventoryStatus,
      maxOrderQuantity: product.maxOrderQuantity,
      price: product.price,
      available: true,
    }
  })
}

/** Lower-case, accent-free tokens for matching. */
function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9%]+/)
    .filter(Boolean)
}

/** 0 = no match. Every query token must match somewhere; name matches weigh most. */
function relevance(product: Product, queryTokens: readonly string[]): number {
  const fields: [string[], number][] = [
    [tokens(product.name), 4],
    [tokens(product.brand), 2],
    [tokens(categoryName.get(product.categoryId) ?? ''), 2],
    [tokens(product.description), 1],
  ]
  let score = 0
  for (const q of queryTokens) {
    let best = 0
    for (const [words, weight] of fields) {
      if (words.some((w) => w === q)) best = Math.max(best, weight * 1.5)
      else if (words.some((w) => w.startsWith(q))) best = Math.max(best, weight)
    }
    if (best === 0) return 0
    score += best
  }
  return score
}

export function queryProducts(query: ProductQuery, db: MockDb): ProductPage {
  const page = query.page ?? 1
  const pageSize = query.pageSize ?? 24
  const queryTokens = query.q ? tokens(query.q) : []

  // Search + category narrow the set; facets are computed from it so filters only offer real options.
  const scored = PRODUCT_SEEDS.map((seed) => toProduct(seed, db))
    .filter((p) => !query.category || p.categoryId === query.category)
    .map((p) => ({ product: p, score: queryTokens.length ? relevance(p, queryTokens) : 1 }))
    .filter((r) => r.score > 0)

  const brandCounts = new Map<string, number>()
  const badgeCounts = new Map<Badge, number>()
  for (const { product } of scored) {
    brandCounts.set(product.brand, (brandCounts.get(product.brand) ?? 0) + 1)
    for (const b of product.badges) badgeCounts.set(b, (badgeCounts.get(b) ?? 0) + 1)
  }
  const prices = scored.map((r) => r.product.price)

  const filtered = scored.filter(({ product: p }) => {
    if (query.inStockOnly && p.inventoryStatus === 'out_of_stock') return false
    if (query.brands?.length && !query.brands.includes(p.brand)) return false
    if (query.badges?.length && !query.badges.some((b) => p.badges.includes(b))) return false
    if (query.minPrice !== undefined && p.price < query.minPrice) return false
    if (query.maxPrice !== undefined && p.price > query.maxPrice) return false
    return true
  })

  const sort = query.sort ?? 'relevance'
  const outOfStockLast = (a: Product, b: Product) =>
    Number(a.inventoryStatus === 'out_of_stock') - Number(b.inventoryStatus === 'out_of_stock')
  filtered.sort((a, b) => {
    const pa = a.product
    const pb = b.product
    switch (sort) {
      case 'price-asc':
        return pa.price - pb.price || pa.name.localeCompare(pb.name)
      case 'price-desc':
        return pb.price - pa.price || pa.name.localeCompare(pb.name)
      case 'discount':
        return pb.discountPercent - pa.discountPercent || pa.name.localeCompare(pb.name)
      case 'name':
        return pa.name.localeCompare(pb.name)
      case 'relevance':
        return (
          outOfStockLast(pa, pb) ||
          b.score - a.score ||
          Number(pb.badges.includes('bestseller')) - Number(pa.badges.includes('bestseller')) ||
          pa.name.localeCompare(pb.name)
        )
    }
  })

  const start = (page - 1) * pageSize
  return {
    items: filtered.slice(start, start + pageSize).map((r) => r.product),
    total: filtered.length,
    page,
    pageSize,
    facets: {
      brands: [...brandCounts].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value)),
      badges: [...badgeCounts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
      priceRange: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
    },
  }
}
