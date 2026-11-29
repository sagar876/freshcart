import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { useSessionStore } from '@/features/account/session-store'
import { SignInPrompt } from '@/features/account/sign-in-dialog'
import { useCheckoutStore } from '@/features/checkout/checkout-store'
import { useAddresses, useSelectedAddress } from '@/features/checkout/queries'
import { getErrorMessage } from '@/lib/errors'
import { LocationOptions } from './location-options'
import { useLocationStore } from './location-store'

/** The "Choose a delivery location" sheet/modal. Loaded on first open (see LocationSelector). */
export default function LocationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { address } = useSelectedAddress()
  const addresses = useAddresses()
  const select = useLocationStore((state) => state.select)
  const signedIn = useSessionStore((s) => s.customer !== null)
  const guestAddress = useCheckoutStore((s) => s.address)

  const handleSelect = (id: string) => {
    select(id)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
