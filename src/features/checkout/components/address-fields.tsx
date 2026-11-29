import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { DELIVERY_AREAS, EMIRATES } from '@/domain/rules/delivery-zone'
import { FIELD_IDS, type DetailsFormValues } from '../details-form'

interface AddressFieldsProps {
  register: UseFormRegister<DetailsFormValues>
  errors: FieldErrors<DetailsFormValues>['address']
}

/** New delivery address. UAE addresses have no postcode, so none is asked for. */
export function AddressFields({ register, errors }: AddressFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      <FormField label="Emirate" id={FIELD_IDS['address.emirate']} error={errors?.emirate?.message}>
        <NativeSelect autoComplete="address-level1" {...register('address.emirate')}>
          {EMIRATES.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </NativeSelect>
      </FormField>
      <FormField label="Area" hint="Start typing and choose from the list" id={FIELD_IDS['address.area']} error={errors?.area?.message}>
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
