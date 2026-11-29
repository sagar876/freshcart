import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { InfoTip } from '@/components/ui/info-tip'
import { DELIVERY_AREAS, DELIVERY_EMIRATE, EMIRATES } from '@/domain/rules/delivery-zone'
import { FIELD_IDS, type DetailsFormValues } from '../details-form'

interface AddressFieldsProps {
  register: UseFormRegister<DetailsFormValues>
  errors: FieldErrors<DetailsFormValues>['address']
}

/** New delivery address. UAE addresses have no postcode, so none is asked for. */
export function AddressFields({ register, errors }: AddressFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      <FormField
        label="Emirate"
        hint={`We deliver in ${DELIVERY_EMIRATE} only for now`}
        id={FIELD_IDS['address.emirate']}
        error={errors?.emirate?.message}
        labelAddon={
          <InfoTip label="Why can't I choose other emirates?">
            FreshCart delivers from Dubai stores only, so other emirates can't be chosen yet.
          </InfoTip>
        }
      >
        <NativeSelect autoComplete="address-level1" {...register('address.emirate')}>
          {EMIRATES.map((e) => (
            <option key={e} value={e} disabled={e !== DELIVERY_EMIRATE}>
              {e === DELIVERY_EMIRATE ? e : `${e} (not delivered yet)`}
            </option>
          ))}
        </NativeSelect>
      </FormField>
      <FormField label="Area" hint="Start typing and choose from the list of areas we deliver to" id={FIELD_IDS['address.area']} error={errors?.area?.message}>
        <Input list="freshcart-delivery-areas" autoComplete="address-level3" enterKeyHint="next" {...register('address.area')} />
      </FormField>
      <datalist id="freshcart-delivery-areas">
        {DELIVERY_AREAS.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      <FormField label="Street" id={FIELD_IDS['address.street']} error={errors?.street?.message}>
        <Input autoComplete="address-line1" enterKeyHint="next" {...register('address.street')} />
      </FormField>
      <FormField label="Building or villa" hint="For example: Lake View Tower, or Villa 14" id={FIELD_IDS['address.building']} error={errors?.building?.message}>
        <Input autoComplete="address-line2" enterKeyHint="next" {...register('address.building')} />
      </FormField>
      <FormField label="Apartment or floor" optional id={FIELD_IDS['address.unit']} error={errors?.unit?.message}>
        <Input autoComplete="address-line3" enterKeyHint="next" {...register('address.unit')} />
      </FormField>
    </div>
  )
}
