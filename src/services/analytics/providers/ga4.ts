import type { AnalyticsProviderAdapter } from './types'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/**
 * Google Analytics 4 via gtag.js. Consent mode starts denied; the script loads
 * only when analytics is allowed (then storage is granted). Google signals and ad personalisation are off, and page
 * views are sent manually with query strings stripped.
 */
export function createGa4Provider(measurementId: string, debug: boolean): AnalyticsProviderAdapter {
  let loaded = false

  const install = () => {
    window.dataLayer = window.dataLayer ?? []
    // gtag.js reads the arguments object itself, so this must be a classic function.
    window.gtag = function gtag() {
      // biome-ignore lint: gtag requires `arguments`
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments)
    }
    window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    window.gtag('js', new Date())
    window.gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...(debug ? { debug_mode: true } : {}),
    })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    document.head.appendChild(script)
    loaded = true
  }

  return {
    name: 'ga4',
    enable() {
      if (!loaded) install()
      window.gtag?.('consent', 'update', { analytics_storage: 'granted' })
    },
    disable() {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
    },
    track(event, params) {
      window.gtag?.('event', event, params)
    },
    page(params) {
      window.gtag?.('event', 'page_view', params)
    },
    setUserProperties(properties) {
      window.gtag?.('set', 'user_properties', properties)
    },
  }
}
