import type { AnalyticsProviderAdapter } from './types'

/** Development: prints the exact (sanitised) payloads that would be sent. */
export function createConsoleProvider(): AnalyticsProviderAdapter {
  const log = (...args: unknown[]) => console.info('%c[analytics]', 'color:#16653a;font-weight:600', ...args)
  return {
    name: 'console',
    enable: () => log('enabled (consent granted)'),
    disable: () => log('disabled (consent withdrawn)'),
    track: (event, params) => log(event, params),
    page: (params) => log('page_view', params),
    setUserProperties: (properties) => log('user_properties', properties),
  }
}
