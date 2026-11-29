import { z } from 'zod'
import { CategorySchema, ProductPageSchema, ProductSchema, type ProductQuery } from '@/domain/models'
import { apiRequest } from '@/services/api/client'

export function fetchProducts(query: ProductQuery, signal?: AbortSignal) {
  return apiRequest('/products', {
    schema: ProductPageSchema,
    signal: signal ?? null,
    query: {
      q: query.q,
      category: query.category,
      brands: query.brands,
      badges: query.badges,
      inStock: query.inStockOnly ? 'true' : undefined,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      sort: query.sort,
      page: query.page,
      pageSize: query.pageSize,
    },
  })
}

export function fetchProduct(id: string, signal?: AbortSignal) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, { schema: ProductSchema, signal: signal ?? null })
}

export function fetchCategories(signal?: AbortSignal) {
  return apiRequest('/categories', { schema: z.array(CategorySchema), signal: signal ?? null })
}
