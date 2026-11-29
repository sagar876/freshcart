import { ChevronDown, CreditCard } from 'lucide-react'
import type { FieldErrors, UseFormRegister, UseFormSetValue } from 'react-hook-form'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { detectBrand, formatCardNumber, formatExpiry, type CardFormValues } from '@/domain/validation/card'

interface CardFieldsProps {
  register: UseFormRegister<CardFormValues>
  setValue: UseFormSetValue<CardFormValues>
  errors: FieldErrors<CardFormValues>
  number: string
}

const BRAND_LABEL = { visa: 'Visa', mastercard: 'Mastercard', amex: 'Amex', unknown: null } as const

const TEST_CARDS = [
  ['4242 4242 4242 4242', 'Succeeds'],
  ['4000 0000 0000 0002', 'Declined'],
  ['4000 0000 0000 9995', 'Insufficient funds'],
  ['4000 0000 0000 3220', 'Asks for bank verification'],
  ['4000 0000 0000 0101', 'Slow response'],
] as const

/**
 * Mock card form. Numbers are formatted as typed, the phone shows a number pad,
 * and browsers can autofill (cc-* autocomplete). Values live only in the form.
 */
export function CardFields({ register, setValue, errors, number }: CardFieldsProps) {
  const brand = BRAND_LABEL[detectBrand(number)]
  const cvcDigits = detectBrand(number) === 'amex' ? 4 : 3
  const format = (name: 'number' | 'expiry', formatter: (v: string) => string) =>
    register(name, {
      onChange: (event: { target: HTMLInputElement }) =>
        setValue(name, formatter(event.target.value), { shouldValidate: Boolean(errors[name]) }),
    })

  return (
    <div className="flex flex-col gap-5">
      <FormField label="Card number" id="card-number" error={errors.number?.message}>
        <Input
          inputMode="numeric"
          autoComplete="cc-number"
          maxLength={23}
          enterKeyHint="next"
          leadingIcon={<CreditCard />}
          trailing={brand ? <span className="pr-2 text-caption text-fg-secondary">{brand}</span> : null}
          {...format('number', formatCardNumber)}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Expiry date" hint="MM / YY" id="card-expiry" error={errors.expiry?.message}>
          <Input inputMode="numeric" autoComplete="cc-exp" maxLength={7} enterKeyHint="next" {...format('expiry', formatExpiry)} />
        </FormField>
        <FormField label="Security code" hint={`${cvcDigits} digits${cvcDigits === 4 ? ' on the front' : ' on the back'}`} id="card-cvc" error={errors.cvc?.message}>
          <Input inputMode="numeric" autoComplete="cc-csc" maxLength={4} enterKeyHint="next" {...register('cvc')} />
        </FormField>
      </div>
      <FormField label="Name on card" id="card-name" error={errors.name?.message}>
        <Input autoComplete="cc-name" autoCapitalize="words" enterKeyHint="done" {...register('name')} />
      </FormField>
      <details className="group rounded-md border border-line-subtle bg-surface-subtle px-4 text-body-sm">
        <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-2 text-label text-fg-primary focus-ring [&::-webkit-details-marker]:hidden">
          Test cards for this prototype
          <ChevronDown aria-hidden="true" className="size-icon-md transition-transform transition-fast group-open:rotate-180" />
        </summary>
        <p className="text-fg-secondary">No real payment is taken. Use any future expiry date and any security code.</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-3">
          {TEST_CARDS.map(([n, outcome]) => (
            <div key={n} className="contents">
              <dt className="font-mono text-fg-primary tabular-nums">{n}</dt>
              <dd className="text-fg-secondary">{outcome}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  )
}
