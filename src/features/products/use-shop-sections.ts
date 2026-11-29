import { useMemo } from 'react'
import type { Category, Product } from '@/domain/models'
import { useCategories, useProducts } from './queries'

export interface ShopSection {
  category: Category
  products: Product[]
}

/** Whole catalogue in one request (50 items), ordered for browsing and grouped by category. */
const CATALOGUE_QUERY = { pageSize: 100, sort: 'relevance' } as const

export function useShopSections() {
  const categories = useCategories()
  const products = useProducts(CATALOGUE_QUERY)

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
