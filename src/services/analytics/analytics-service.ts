import { reportError } from '@/lib/errors'
import { ga4EventName, type AnalyticsEventMap, type AnalyticsEventName } from './events'
import type { AnalyticsProviderAdapter } from './providers/types'
import { sanitizeParams } from './sanitize'

export interface AnalyticsConfig {
  providers: AnalyticsProviderAdapter[]
  appEnv: 'prototype' | 'staging' | 'production'
  /** Send GA4 `purchase` (staging/development properties, real production). The public prototype sends `purchase_completed`. */
  emitPurchase: boolean
}

/**
 * The one analytics entry point. Features call `analytics.track(...)` and
 * never talk to GA4 or Clarity directly.
 * - Nothing is sent until consent is granted (events before that are dropped,
 *   not queued — the shopper said no or hasn't answered yet).
 * - Every payload is sanitised (allow-listed params, PII patterns removed).
 * - It never throws: analytics failures must not affect shopping.
 */
class AnalyticsService {
  private config: AnalyticsConfig = { providers: [], appEnv: 'prototype', emitPurchase: false }
  private consented = false

  configure(config: AnalyticsConfig) {
    this.config = config
  }

  setConsent(granted: boolean) {
    if (granted === this.consented) return
    this.consented = granted
    this.each((p) => (granted ? p.enable() : p.disable()))
  }

  track<E extends AnalyticsEventName>(name: E, params: AnalyticsEventMap[E]) {
    if (!this.consented) return
    const isDemo = this.config.appEnv !== 'production'
    const raw = { ...(params as Record<string, unknown>), is_demo: isDemo, app_env: this.config.appEnv }
    const payload = sanitizeParams(raw)
    const ga4Name = ga4EventName(name, raw, this.config.emitPurchase)
    this.each((p) => p.track(p.name === 'ga4' ? ga4Name : name, payload))
  }

  page(path: string, title: string) {
    if (!this.consented) return
    this.each((p) => p.page({ page_path: path, page_location: `${window.location.origin}${path}`, page_title: title }))
  }

  setUserProperties(properties: Record<string, string>) {
    if (!this.consented) return
    this.each((p) => p.setUserProperties(properties))
  }

  private each(fn: (provider: AnalyticsProviderAdapter) => void) {
    for (const provider of this.config.providers) {
      try {
        fn(provider)
      } catch (error) {
        reportError(error, { context: `analytics:${provider.name}` })
      }
    }
  }
}

export const analytics = new AnalyticsService()
