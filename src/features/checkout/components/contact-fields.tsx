import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { FIELD_IDS, type DetailsFormValues } from '../details-form'

interface ContactFieldsProps {
  register: UseFormRegister<DetailsFormValues>
  errors: FieldErrors<DetailsFormValues>['contact']
}

/** Name, email and mobile, with the right autofill and keyboards. */
export function ContactFields({ register, errors }: ContactFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      <FormField label="Full name" id={FIELD_IDS['contact.name']} error={errors?.name?.message}>
        <Input autoComplete="name" autoCapitalize="words" enterKeyHint="next" {...register('contact.name')} />
      </FormField>
      <FormField label="Email" hint="For your receipt" id={FIELD_IDS['contact.email']} error={errors?.email?.message}>
        <Input type="email" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false} enterKeyHint="next" {...register('contact.email')} />
      </FormField>
      <FormField label="Mobile number" hint="So your driver can reach you" id={FIELD_IDS['contact.phone']} error={errors?.phone?.message}>
        <Input type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" {...register('contact.phone')} />
      </FormField>
    </div>
  )
}
