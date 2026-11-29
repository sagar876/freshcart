import { useMemo } from 'react'
import type { Category, Product } from '@/domain/models'
import { useQuery } from '@tanstack/react-query'
import { catalogueSnapshot } from './catalogue-snapshot'
import { categoriesOptions, productListOptions } from './queries'

export interface ShopSection {
  category: Category
  products: Product[]
}

/** Whole catalogue in one request (50 items), ordered for browsing and grouped by category. */
const CATALOGUE_QUERY = { pageSize: 100, sort: 'relevance' } as const

export function useShopSections() {
  // Real products on first paint: built from the same mock data the API uses, replaced by the live response.
  const snapshot = useMemo(() => catalogueSnapshot(CATALOGUE_QUERY), [])
  const categories = useQuery({ ...categoriesOptions(), ...(snapshot ? { placeholderData: snapshot.categories } : {}) })
  const products = useQuery({ ...productListOptions(CATALOGUE_QUERY), ...(snapshot ? { placeholderData: snapshot.products } : {}) })

  const sections = useMemo<ShopSection[]>(() => {
    if (!categories.data || !products.data) return []
    return categories.data
      .map((category) => ({
        category,
        products: products.data.items.filter((p) => p.categoryId === category.id),
      }))
      .filter((section) => section.products.length > 0)
  }, [categories.data, products.data])

  return {
    sections,
    isPending: categories.isPending || products.isPending,
    isError: categories.isError || products.isError,
    error: categories.error ?? products.error,
    refetch: () => {
      void categories.refetch()
      void products.refetch()
    },
  }
}
