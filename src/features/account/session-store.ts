import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Customer } from '@/domain/models'

interface SessionState {
  /** Signed-in customer, or null for guests. Guests can check out without an account. */
  customer: Customer | null
  signIn: (customer: Customer) => void
  signOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      customer: null,
      signIn: (customer) => set({ customer }),
      signOut: () => set({ customer: null }),
    }),
    { name: 'freshcart.session', version: 1 },
  ),
)
