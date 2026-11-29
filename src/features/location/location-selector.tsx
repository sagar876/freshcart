import { ChevronDown, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { useAddresses, useSelectedAddress } from '@/features/checkout/queries'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { LocationOptions } from './location-options'
import { useSessionStore } from '@/features/account/session-store'
import { SignInPrompt } from '@/features/account/sign-in-dialog'
import { useCheckoutStore } from '@/features/checkout/checkout-store'
import { useLocationStore } from './location-store'

/**
 * Header delivery-location control. Shows where groceries will be delivered
 * and opens a bottom sheet (mobile) / modal (tablet+) to change it.
 */
export function LocationSelector({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const { address, isLoading } = useSelectedAddress()
  const addresses = useAddresses()
  const select = useLocationStore((state) => state.select)
  const signedIn = useSessionStore((s) => s.customer !== null)
  // Guests have no saved addresses: show where their checkout address is, or just the city we serve.
  const guestAddress = useCheckoutStore((s) => s.address)

  const handleSelect = (id: string) => {
    select(id)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        data-clarity-mask="True"
        className={cn(
          'group -ml-2 flex min-h-touch min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-surface-subtle focus-ring',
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
      </DialogTrigger>
      <DialogContent data-clarity-mask="True" title="Choose a delivery location" description="What we can deliver, and how fast, depends on your address.">
        {!signedIn ? (
          <div className="flex flex-col gap-4">
            <p className="text-body-sm text-fg-secondary">
              We deliver across Dubai. {guestAddress ? 'You can change your address at checkout.' : 'Add your address at checkout.'}
            </p>
            <SignInPrompt title="Have saved addresses?" description="Sign in to choose one of them." />
          </div>
        ) : addresses.isPending ? (
          <SkeletonGroup label="Loading saved addresses" className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </SkeletonGroup>
        ) : addresses.isError ? (
          <Alert
            tone="error"
            title="Couldn't load your addresses"
            action={
              <Button variant="tertiary" className="-ml-3" onClick={() => void addresses.refetch()}>
                Try again
              </Button>
            }
          >
            {getErrorMessage(addresses.error)}
          </Alert>
        ) : (
          <LocationOptions addresses={addresses.data} selectedId={address?.id ?? null} onSelect={handleSelect} />
        )}
      </DialogContent>
    </Dialog>
  )
}
