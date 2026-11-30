import { ChevronRight, ChevronUp } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { formatMoney } from '@/domain/money'
import { BillDetails } from '@/features/cart/components/bill-details'
import { useCartSummary } from '@/features/cart/queries'

interface CheckoutActionBarProps {
  label: string
  /** Visible label on narrow phones; the rest of `label` is still read to screen readers. */
  shortLabel?: string
  /** id of the form this button submits. */
  form: string
  loading?: boolean
  loadingText?: string
}

/** Keeps toasts above the fixed bar on phones and tablets (the bar is hidden on laptops). */
function useLiftToasts() {
  useEffect(() => {
    if (!window.matchMedia('(width < 64rem)').matches) return undefined
    const root = document.documentElement.style
    root.setProperty('--fc-toast-offset-bottom', '112px')
    root.setProperty('--fc-toast-offset-bottom-mobile', '104px')
    return () => {
      root.removeProperty('--fc-toast-offset-bottom')
      root.removeProperty('--fc-toast-offset-bottom-mobile')
    }
  }, [])
}

/**
 * Figma "Bottom action bar" for checkout steps (phones and tablets): the total —
 * tap it for the full bill — next to the step's one primary action.
 */
export function CheckoutActionBar({ label, shortLabel, form, loading = false, loadingText }: CheckoutActionBarProps) {
  const rest = shortLabel && label.startsWith(shortLabel) ? label.slice(shortLabel.length) : null
  const { breakdown, isConfirming } = useCartSummary()
  useLiftToasts()
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line-subtle bg-surface-elevated px-4 pt-3 pb-[max(var(--fc-space-12),env(safe-area-inset-bottom))] shadow-sticky lg:hidden">
      <div className="mx-auto flex max-w-[45rem] items-center gap-3">
        <Dialog>
          <DialogTrigger className="-ms-2 flex min-h-touch shrink-0 cursor-pointer flex-col items-start rounded-md px-2 py-1 text-start hover:bg-surface-subtle focus-ring">
            <span className="flex items-center gap-1 text-caption text-fg-muted">
              Total <ChevronUp aria-hidden="true" className="size-icon-sm" />
            </span>
            <span className="text-price-lg text-fg-primary">{formatMoney(breakdown.total)}</span>
            <span className="sr-only">, view bill details</span>
          </DialogTrigger>
          <DialogContent title="Bill details" hideTitle>
            <BillDetails breakdown={breakdown} isConfirming={isConfirming} />
          </DialogContent>
        </Dialog>
        <Button type="submit" form={form} size="lg" className="min-w-0 flex-1" loading={loading} loadingText={loadingText ?? ''}>
          {rest !== null ? (
            <span className="truncate">
              {shortLabel}
              <span className="sr-only sm:not-sr-only">{rest}</span>
            </span>
          ) : (
            <span className="truncate">{label}</span>
          )}
          <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
        </Button>
      </div>
    </div>
  )
}

/** The same primary action inline at the end of the form, for laptops and up. */
export function CheckoutInlineAction({ label, form, loading = false, loadingText }: CheckoutActionBarProps) {
  return (
    <div className="hidden lg:block">
      <Button type="submit" form={form} size="lg" fullWidth loading={loading} loadingText={loadingText ?? ''}>
        {label} <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
      </Button>
    </div>
  )
}
