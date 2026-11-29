import { env } from '@/config/env'
import type { Category, ProductPage, ProductQuery } from '@/domain/models'
import { listCategories, queryProducts } from '@/infrastructure/mock-api/catalog'
import { MockDb } from '@/infrastructure/mock-api/db'

/** Read-only storage, so building the snapshot never writes the mock's saved state. */
function readOnly(storage: Storage | null): Storage {
  const memory = new Map<string, string>()
  return {
    get length() { return memory.size },
    key: () => null,
    clear: () => memory.clear(),
    removeItem: (k) => void memory.delete(k),
    setItem: (k, v) => void memory.set(k, v),
    getItem: (k) => memory.get(k) ?? storage?.getItem(k) ?? null,
  }
}

/**
 * The catalogue exactly as the mock API would return it, built in the page from
 * this browser's saved mock data (same stock and prices, same function). It lets
 * the shop show real products on first paint while the mock API is still starting;
 * the live API response replaces it moments later. Null with a real backend.
 */
export function catalogueSnapshot(query: ProductQuery): { categories: Category[]; products: ProductPage } | null {
  if (!env.enableMockApi) return null
  try {
    const reset = new URLSearchParams(window.location.search).has('mock-reset')
    const db = new MockDb(readOnly(reset ? null : window.localStorage), false)
    return { categories: listCategories(), products: queryProducts(query, db) }
  } catch {
    return null
  }
}
