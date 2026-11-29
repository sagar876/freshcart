import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartIssue, CartLine, CartQuote, Product } from '@/domain/models'
import { clampQuantity, reconcileCart } from '@/domain/rules/cart-rules'

interface CartState {
  lines: CartLine[]
  promoCode: string | null
  /** Changes the shopper should be told about (stock capped a quantity, a price moved). Not persisted. */
  notices: CartIssue[]

  addItem: (product: Product, quantity?: number) => void
  setQuantity: (productId: string, quantity: number, maxOrderQuantity?: number) => void
  increment: (product: Product) => void
  decrement: (productId: string) => void
  removeItem: (productId: string) => void
  /** Puts a removed line back at its original position (undo). */
  restoreLine: (line: CartLine, index: number) => void
  clear: () => void
  applyPromo: (code: string) => void
  removePromo: () => void
  /** Applies a server quote: caps quantities to stock and refreshes price snapshots. */
  reconcile: (quote: CartQuote) => void
  dismissNotices: () => void
}

function snapshotOf(product: Product): CartLine['snapshot'] {
  return {
    name: product.name,
    categoryId: product.categoryId,
    brand: product.brand,
    unit: product.unit,
    image: product.image,
    price: product.price,
    mrp: product.mrp,
  }
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      promoCode: null,
      notices: [],

      addItem: (product, quantity = 1) => {
        if (product.maxOrderQuantity === 0) return
        const existing = get().lines.find((l) => l.productId === product.id)
        const next = clampQuantity((existing?.quantity ?? 0) + quantity, product.maxOrderQuantity)
        if (existing) {
          set({ lines: get().lines.map((l) => (l.productId === product.id ? { ...l, quantity: next, snapshot: snapshotOf(product) } : l)) })
        } else if (next > 0) {
          set({
            lines: [
              ...get().lines,
              { productId: product.id, quantity: next, snapshot: snapshotOf(product), addedAt: new Date().toISOString() },
            ],
          })
        }
      },

      setQuantity: (productId, quantity, maxOrderQuantity) => {
        const next = clampQuantity(quantity, maxOrderQuantity)
        set({
          lines:
            next === 0
              ? get().lines.filter((l) => l.productId !== productId)
              : get().lines.map((l) => (l.productId === productId ? { ...l, quantity: next } : l)),
        })
      },

      increment: (product) => get().addItem(product, 1),

      decrement: (productId) => {
        const line = get().lines.find((l) => l.productId === productId)
        if (line) get().setQuantity(productId, line.quantity - 1)
      },

      removeItem: (productId) => set({ lines: get().lines.filter((l) => l.productId !== productId) }),

      restoreLine: (line, index) => {
        const lines = get().lines.filter((l) => l.productId !== line.productId)
        lines.splice(Math.min(Math.max(index, 0), lines.length), 0, line)
        set({ lines })
      },

      clear: () => set({ lines: [], promoCode: null, notices: [] }),

      applyPromo: (code) => set({ promoCode: code.trim().toUpperCase() || null }),

      removePromo: () => set({ promoCode: null }),

      reconcile: (quote) => {
        const { lines } = get()
        const next = reconcileCart(lines, quote)
        const changed = next.some((line, i) => line !== lines[i])
        const notices = quote.issues.filter((i) => i.type === 'quantity_reduced' || i.type === 'price_changed')
        if (changed || notices.length) {
          set({ lines: changed ? next : lines, notices: notices.length ? notices : get().notices })
        }
      },

      dismissNotices: () => set({ notices: [] }),
    }),
    {
      name: 'freshcart.cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lines, promoCode }) => ({ lines, promoCode }),
    },
  ),
)

/** Selectors (stable, so components re-render only when these values change). */
export const selectItemCount = (state: CartState) => state.lines.reduce((n, l) => n + l.quantity, 0)
export const selectQuantity = (productId: string) => (state: CartState) =>
  state.lines.find((l) => l.productId === productId)?.quantity ?? 0

// Keep every open tab on the same cart: when another tab saves, reload it here.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'freshcart.cart') void useCartStore.persist.rehydrate()
  })
}
