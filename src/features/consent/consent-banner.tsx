import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConsentStore } from './consent-store'

/**
 * Analytics choice. With VITE_ANALYTICS_REQUIRE_CONSENT=true it's shown until
 * the shopper chooses; otherwise only when they open "Privacy choices" to opt
 * out. Declining is always as easy as accepting.
 */
export function ConsentBanner({ enabled, requireConsent }: { enabled: boolean; requireConsent: boolean }) {
  const analytics = useConsentStore((s) => s.analytics)
  const bannerOpen = useConsentStore((s) => s.bannerOpen)
  const setAnalytics = useConsentStore((s) => s.setAnalytics)
  // Without required consent the banner only appears when the shopper opens "Privacy choices".
  const shouldAsk = requireConsent && analytics === null
  if (!enabled || (!shouldAsk && !bannerOpen)) return null

  return (
    <section
      aria-labelledby="consent-title"
      className="fixed inset-x-3 top-[max(var(--fc-space-12),env(safe-area-inset-top))] z-50 mx-auto max-w-[36rem] rounded-lg border border-line-subtle bg-surface-elevated p-4 shadow-overlay md:top-auto md:bottom-6"
    >
      <div className="flex gap-3">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-icon-md shrink-0 text-fg-brand" />
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="consent-title" className="text-h3 text-fg-primary">
              Help us improve FreshCart?
            </h2>
            <p className="text-body-sm text-fg-secondary">
              With your OK we measure how the shop is used (Google Analytics, Microsoft Clarity).
              <span className="hidden sm:inline"> Recordings are anonymised and forms are hidden.</span> We never collect your name, contact
              details, address or card details.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAnalytics('granted')}>Allow analytics</Button>
            <Button variant="secondary" onClick={() => setAnalytics('denied')}>
              No thanks
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Small link to change the choice later (shown in the shop footer area). */
export function PrivacyChoicesButton() {
  const reopen = useConsentStore((s) => s.reopen)
  return (
    <Button variant="tertiary" onClick={reopen}>
      Privacy choices
    </Button>
  )
}
