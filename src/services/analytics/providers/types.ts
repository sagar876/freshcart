export interface AnalyticsProviderAdapter {
  readonly name: string
  /** Load scripts and start; only called after the shopper has consented. */
  enable(): void
  /** Stop sending (consent withdrawn). */
  disable(): void
  track(event: string, params: Record<string, unknown>): void
  page(params: { page_path: string; page_location: string; page_title: string }): void
  setUserProperties(properties: Record<string, string>): void
}
