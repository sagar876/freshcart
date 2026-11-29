import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import type { ProductQuery } from '@/domain/models'
import { fetchCategories, fetchProduct, fetchProducts } from './api'

/** Query keys and options for catalogue data; invalidate `productKeys.all` after stock changes. */
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (query: ProductQuery) => [...productKeys.lists(), query] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
  categories: ['categories'] as const,
}

export const productListOptions = (query: ProductQuery) =>
  queryOptions({
    queryKey: productKeys.list(query),
    queryFn: ({ signal }) => fetchProducts(query, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

export const productOptions = (id: string) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => fetchProduct(id, signal),
    staleTime: 30_000,
  })

export const categoriesOptions = () =>
  queryOptions({
    queryKey: productKeys.categories,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 10 * 60_000,
  })

export const useProducts = (query: ProductQuery) => useQuery(productListOptions(query))
export const useProduct = (id: string) => useQuery(productOptions(id))
export const useCategories = () => useQuery(categoriesOptions())

/** Search results; waits for at least 2 characters to avoid noisy queries. */
export function useProductSearch(q: string, query: Omit<ProductQuery, 'q'> = {}) {
  const term = q.trim()
  return useQuery({ ...productListOptions({ ...query, q: term }), enabled: term.length >= 2 })
}
