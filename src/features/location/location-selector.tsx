import { ChevronDown, MapPin } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useSessionStore } from '@/features/account/session-store'
import { useCheckoutStore } from '@/features/checkout/checkout-store'
import { useSelectedAddress } from '@/features/checkout/queries'
import { cn } from '@/lib/utils'

const LocationDialog = lazy(() => import('./location-dialog'))

/**
 * Header delivery-location control. Shows where groceries will be delivered
 * and opens a bottom sheet (mobile) / modal (tablet+) to change it.
 */
export function LocationSelector({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  // The dialog's code loads on first open, so it isn't part of the first page load.
  const [loaded, setLoaded] = useState(false)
  const { address, isLoading } = useSelectedAddress()
  const signedIn = useSessionStore((s) => s.customer !== null)
  // Guests have no saved addresses: show where their checkout address is, or just the city we serve.
  const guestAddress = useCheckoutStore((s) => s.address)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-state={open ? 'open' : 'closed'}
        onClick={() => {
          setLoaded(true)
          setOpen(true)
        }}
        data-clarity-mask="True"
        className={cn(
          'group -ms-2 flex min-h-touch min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-start hover:bg-surface-subtle focus-ring',
          className,
        )}
      >
        <MapPin aria-hidden="true" className="size-icon-lg shrink-0 text-fg-brand" />
        <span className="flex min-w-0 flex-col">
          <span className="text-caption text-fg-muted">Delivering to</span>
          <span className="flex min-w-0 items-center gap-1">
            <span className="truncate text-h3 text-fg-primary">
              {!signedIn ? (
                guestAddress ? (
                  <>
                    Your address<span className="text-body-sm font-normal text-fg-secondary"> · {guestAddress.area}</span>
                  </>
                ) : (
                  'Dubai'
                )
              ) : isLoading ? (
                <Skeleton className="inline-block h-4 w-32 align-middle" />
              ) : address ? (
                <>
                  {address.label}
                  <span className="text-body-sm font-normal text-fg-secondary"> · {address.area}</span>
                </>
              ) : (
                'Set delivery location'
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className="size-icon-md shrink-0 text-icon transition-transform transition-fast group-data-[state=open]:rotate-180"
            />
          </span>
        </span>
        <span className="sr-only">, change delivery location</span>
      </button>
      {loaded ? (
        <Suspense fallback={null}>
          <LocationDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </>
  )
}
