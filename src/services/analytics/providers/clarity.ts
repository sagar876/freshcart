import type { AnalyticsProviderAdapter } from './types'
import { loadScriptLater } from './load-script-later'

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] }
declare global {
  interface Window {
    clarity?: Clarity
  }
}

/**
 * Microsoft Clarity (recordings and heatmaps). Loads only when analytics is allowed.
 * Sensitive areas are masked in markup with data-clarity-mask="True"
 * (checkout, confirmation, addresses); inputs are masked by Clarity too.
 */
export function createClarityProvider(projectId: string): AnalyticsProviderAdapter {
  let loaded = false
  return {
    name: 'clarity',
    enable() {
      if (!loaded) {
        const clarity: Clarity = (...args: unknown[]) => {
          ;(clarity.q = clarity.q ?? []).push(args)
        }
        window.clarity = window.clarity ?? clarity
        loadScriptLater(`https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`)
        loaded = true
      }
      window.clarity?.('consent')
    },
    disable() {
      window.clarity?.('consent', false)
    },
    track(event) {
      // Custom tags make recordings filterable by funnel event; no params are sent.
      window.clarity?.('event', event)
    },
    page() {
      // Clarity tracks navigation itself.
    },
    setUserProperties(properties) {
      for (const [key, value] of Object.entries(properties)) window.clarity?.('set', key, value)
    },
  }
}
