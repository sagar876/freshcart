import type { Address } from '@/domain/models'
import { AddressRadioCard } from '@/features/checkout/components/address-radio-card'
import { cn } from '@/lib/utils'

interface LocationOptionsProps {
  addresses: readonly Address[]
  selectedId: string | null
  onSelect: (id: string) => void
}

/** Saved addresses as radio cards; addresses outside the delivery area are shown but disabled. */
export function LocationOptions({ addresses, selectedId, onSelect }: LocationOptionsProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Saved addresses</legend>
      {addresses.map((address) => (
        <AddressRadioCard
          key={address.id}
          id={`location-${address.id}`}
          name="delivery-location"
          value={address.id}
          checked={address.id === selectedId}
          disabled={!address.deliverable}
          onChange={() => onSelect(address.id)}
          unavailableNote={address.deliverable ? undefined : 'Outside our delivery area'}
                    unavailableReason={address.deliverable ? undefined : `We don't deliver to ${address.area} yet, so this address can't be chosen. Choose another address.`}
                    optionName={address.label}
        >
          <span className={cn('text-h3', address.deliverable ? 'text-fg-primary' : 'text-fg-muted')}>{address.label}</span>
          <span className="text-body-sm text-fg-secondary">
            {address.building}, {address.street}
          </span>
          <span className="text-body-sm text-fg-muted">
            {address.area}, {address.city}
          </span>
        </AddressRadioCard>
      ))}
    </fieldset>
  )
}
