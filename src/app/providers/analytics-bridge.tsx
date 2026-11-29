import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { ROUTES } from '@/config/routes'
import { useSessionStore } from '@/features/account/session-store'
import { ConsentBanner } from '@/features/consent/consent-banner'
import { isAnalyticsAllowed, useConsentStore } from '@/features/consent/consent-store'
import { env } from '@/config/env'
import { analytics } from '@/services/analytics/analytics-service'
import { sanitizePath } from '@/services/analytics/sanitize'
import { setupAnalytics } from '@/services/analytics/setup'
import { touchVisitorProfile, visitorProperties } from '@/services/analytics/visitor-profile'

/** Configured once at module load from environment settings. */
const analyticsEnabled = setupAnalytics()

/**
 * Connects analytics to the app: consent/opt-out → providers on/off, route changes →
 * page views (query strings stripped, ids masked), visitor/customer type →
 * user properties. Renders the consent banner when any tool is configured.
 */
export function AnalyticsBridge() {
  const allowed = useConsentStore((s) => isAnalyticsAllowed(s.analytics, env.analytics.requireConsent))
  const signedIn = useSessionStore((s) => s.customer !== null)
  const { pathname } = useLocation()

  useEffect(() => {
    analytics.setConsent(allowed)
    if (allowed) analytics.setUserProperties(visitorProperties(touchVisitorProfile(), signedIn))
  }, [allowed, signedIn])

  useEffect(() => {
    // /checkout only redirects to its first step; count the step, not the redirect.
    if (!allowed || pathname === ROUTES.checkout) return
    // Wait a tick so lazy pages can set their title.
    const t = window.setTimeout(() => analytics.page(sanitizePath(pathname), document.title), 0)
    return () => window.clearTimeout(t)
  }, [pathname, allowed])

  return <ConsentBanner enabled={analyticsEnabled} requireConsent={env.analytics.requireConsent} />
}
