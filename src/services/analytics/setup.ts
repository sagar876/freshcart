import { env } from '@/config/env'
import { analytics } from './analytics-service'
import { createClarityProvider } from './providers/clarity'
import { createConsoleProvider } from './providers/console'
import { createGa4Provider } from './providers/ga4'
import type { AnalyticsProviderAdapter } from './providers/types'

/** Builds providers from environment config. Returns false when no analytics is configured at all. */
export function setupAnalytics(): boolean {
  const providers: AnalyticsProviderAdapter[] = []
  const { ga4MeasurementId, clarityProjectId, debug } = env.analytics
  if (ga4MeasurementId) providers.push(createGa4Provider(ga4MeasurementId, debug))
  if (clarityProjectId) providers.push(createClarityProvider(clarityProjectId))
  if (debug) providers.push(createConsoleProvider())
  // `purchase` goes to staging (its own GA4 property) and real production; never from the public prototype.
  analytics.configure({ providers, appEnv: env.appEnv, emitPurchase: env.appEnv !== 'prototype' })
  return providers.length > 0
}
