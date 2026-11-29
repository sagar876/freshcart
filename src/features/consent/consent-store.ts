import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ConsentChoice = 'granted' | 'denied'

interface ConsentState {
  /** Optional analytics (GA4, Clarity). null = not asked yet → nothing is loaded. */
  analytics: ConsentChoice | null
  decidedAt: string | null
  setAnalytics: (choice: ConsentChoice) => void
  reopen: () => void
  bannerOpen: boolean
}

export const useConsentStore = create<ConsentState>()(
  persist(
    (set) => ({
      analytics: null,
      decidedAt: null,
      bannerOpen: false,
      setAnalytics: (choice) => set({ analytics: choice, decidedAt: new Date().toISOString(), bannerOpen: false }),
      reopen: () => set({ bannerOpen: true }),
    }),
    { name: 'freshcart.consent', version: 1, partialize: ({ analytics, decidedAt }) => ({ analytics, decidedAt }) },
  ),
)

/**
 * Whether optional analytics may run. With consent required, only an explicit
 * "Allow"; otherwise on by default unless the shopper opted out.
 */
export function isAnalyticsAllowed(choice: ConsentChoice | null, requireConsent: boolean): boolean {
  return requireConsent ? choice === 'granted' : choice !== 'denied'
}
