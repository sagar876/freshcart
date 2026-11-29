import { Pencil, Plus, UserRound } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch, type FieldErrors } from 'react-hook-form'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { DELIVERY_INSTRUCTION_PRESETS } from '@/domain/validation/contact-address'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { useSessionStore } from '@/features/account/session-store'
import { SignInPrompt } from '@/features/account/sign-in-dialog'
import { getErrorMessage, isApiError } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { useCheckoutStore, type DetailsDraft } from '../checkout-store'
import { AddressFields } from '../components/address-fields'
import { AddressRadioCard } from '../components/address-radio-card'
import { CheckoutActionBar, CheckoutInlineAction } from '../components/checkout-action-bar'
import { ContactFields } from '../components/contact-fields'
import { ErrorSummary, type SummaryError } from '../components/error-summary'
import { detailsResolver, FIELD_IDS, FIELD_LABELS, type DetailsFormValues, type FieldPath } from '../details-form'
import { trackValidationFailed } from '../checkout-analytics'
import { useAddresses } from '../queries'
import { useDetailsStep } from '../use-details-step'

const FORM_ID = 'checkout-details-form'
const ACTION_LABEL = 'Continue to delivery time'

function flattenErrors(errors: FieldErrors<DetailsFormValues>): SummaryError[] {
  return (Object.keys(FIELD_IDS) as FieldPath[]).flatMap((path) => {
    const node = path.split('.').reduce<unknown>((acc, key) => (acc as Record<string, unknown> | undefined)?.[key], errors) as
      | { message?: string }
      | undefined
    return node?.message ? [{ fieldId: FIELD_IDS[path], label: FIELD_LABELS[path], message: node.message }] : []
  })
}

/** Checkout step 1: contact and delivery address. Guest by default; signed-in customers pick a saved address. */
export function DetailsPage() {
  useDocumentTitle('Your details · Checkout')
  const customer = useSessionStore((s) => s.customer)
  const signOut = useSessionStore((s) => s.signOut)
  const draft = useCheckoutStore((s) => s.draft)
  const saveDraft = useCheckoutStore((s) => s.saveDraft)
  const addresses = useAddresses()
  const step = useDetailsStep()
  const signedIn = customer !== null
  const [editingContact, setEditingContact] = useState(false)

  const defaultValues = useMemo<DetailsFormValues>(
    () => ({
      contact: draft.contact,
      address: draft.address,
      addressChoice: draft.addressChoice ?? 'new',
      saveAddress: draft.saveAddress,
      instructionPreset: (draft.instructionPreset ?? '') as DetailsFormValues['instructionPreset'],
      instructions: draft.instructions,
    }),
    // Only on first render: later changes flow from the form into the draft, not back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const form = useForm<DetailsFormValues, unknown, Parameters<typeof step.mutate>[0]>({
    resolver: detailsResolver,
    defaultValues,
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldFocusError: false,
  })
  const { register, handleSubmit, control, setValue, getValues, setError, formState } = form
  const addressChoice = useWatch({ control, name: 'addressChoice' })

  // Keep what's typed, so going back and forth between steps never loses it.
  useEffect(
    () => form.subscribe({ formState: { values: true }, callback: ({ values }) => saveDraft(values as DetailsDraft) }),
    [form, saveDraft],
  )

  // Signed in: prefill contact from the account and pick the default saved address.
  useEffect(() => {
    if (!customer) {
      if (getValues('addressChoice') !== 'new') setValue('addressChoice', 'new')
      return
    }
    const contact = getValues('contact')
    if (!contact.name && !contact.email && !contact.phone) {
      setValue('contact', { name: customer.name, email: customer.email, phone: customer.phone })
    }
    if (addresses.data && (getValues('addressChoice') === 'new' && !draft.addressChoice)) {
      const preferred = addresses.data.find((a) => a.isDefault && a.deliverable) ?? addresses.data.find((a) => a.deliverable)
      if (preferred) setValue('addressChoice', preferred.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer, addresses.data])

  const contactValues = useWatch({ control, name: 'contact' })
  const showContactFields = !signedIn || editingContact || Object.keys(formState.errors.contact ?? {}).length > 0
  const summaryErrors = formState.submitCount > 0 ? flattenErrors(formState.errors) : []

  const onSubmit = handleSubmit(
    (values) =>
      step.mutate(values, {
        onError: (error) => {
          if (isApiError(error, 'address_not_deliverable') && getValues('addressChoice') === 'new') {
            setError('address.area', { message: error.userMessage ?? "We don't deliver to this area yet" })
          }
        },
      }),
    (errors) => trackValidationFailed('delivery_details', flattenErrors(errors).map((e) => e.fieldId.replace('details-', ''))),
  )

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary">Your details</h1>
        <p className="text-body-sm text-fg-secondary">Where should we deliver, and how can we reach you?</p>
      </div>

      {signedIn ? (
        <div className="flex items-center gap-2 text-body-sm text-fg-secondary">
          <UserRound aria-hidden="true" className="size-icon-md text-icon-muted" />
          <span className="min-w-0 flex-1 truncate">Signed in as {customer.email}</span>
          <Button variant="tertiary" className="-mr-3" onClick={signOut}>
            Not you?
          </Button>
        </div>
      ) : (
        <SignInPrompt />
      )}

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="flex flex-col gap-8">
        <ErrorSummary errors={summaryErrors} submitCount={formState.submitCount} />

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-h2 text-fg-primary">Contact</legend>
          {showContactFields ? (
            <ContactFields register={register} errors={formState.errors.contact} />
          ) : (
            <div className="flex items-start gap-3 rounded-md border border-line-subtle bg-surface p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-body-sm">
                <p className="text-label text-fg-primary">{contactValues.name}</p>
                <p className="text-fg-secondary">{contactValues.email}</p>
                <p className="text-fg-secondary">{contactValues.phone}</p>
              </div>
              <Button variant="tertiary" className="-my-2 -mr-2" onClick={() => setEditingContact(true)} aria-label="Edit contact details">
                <Pencil aria-hidden="true" /> Edit
              </Button>
            </div>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-4" aria-describedby={formState.errors.addressChoice ? `${FIELD_IDS.addressChoice}-error` : undefined}>
          <legend className="mb-4 text-h2 text-fg-primary">Delivery address</legend>

          {signedIn ? (
            addresses.isPending ? (
              <SkeletonGroup label="Loading saved addresses" className="flex flex-col gap-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </SkeletonGroup>
            ) : addresses.isError ? (
              <Alert
                tone="error"
                title="Couldn't load your saved addresses"
                action={
                  <Button variant="secondary" onClick={() => void addresses.refetch()}>
                    Try again
                  </Button>
                }
              >
                You can still enter a new address below.
              </Alert>
            ) : (
              <div id={FIELD_IDS.addressChoice} tabIndex={-1} className="flex flex-col gap-3 outline-none">
                {addresses.data.map((address) => (
                  <AddressRadioCard
                    key={address.id}
                    id={`address-${address.id}`}
                    value={address.id}
                    checked={addressChoice === address.id}
                    disabled={!address.deliverable}
                    unavailableNote={address.deliverable ? undefined : 'Outside our delivery area'}
                    unavailableReason={address.deliverable ? undefined : `We don't deliver to ${address.area} yet, so this address can't be chosen. Choose another address or add a new one.`}
                    optionName={address.label}
                    {...register('addressChoice')}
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
                <AddressRadioCard id="address-new" value="new" checked={addressChoice === 'new'} {...register('addressChoice')}>
                  <span className="flex items-center gap-2 text-h3 text-fg-brand">
                    <Plus aria-hidden="true" className="size-icon-md" /> Add a new address
                  </span>
                </AddressRadioCard>
              </div>
            )
          ) : null}

          {addressChoice === 'new' ? (
            <div className={cn('flex flex-col gap-5', signedIn && 'rounded-md border border-line-subtle bg-surface p-4')}>
              <AddressFields register={register} errors={formState.errors.address} />
              {signedIn ? (
                <label className="flex min-h-touch cursor-pointer items-center gap-3 text-body-lg text-fg-primary">
                  <input type="checkbox" className="size-5 shrink-0 accent-(--fc-color-action-primary)" {...register('saveAddress')} />
                  Save this address to my account
                </label>
              ) : null}
            </div>
          ) : null}
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-h2 text-fg-primary">
            Delivery instructions <span className="text-body-lg text-fg-muted">(optional)</span>
          </legend>
          <p className="-mt-2 text-body-sm text-fg-secondary">Tell the driver how to hand over your order. Choose an option, add a note, or both.</p>
          <FormField label="Instruction" optional id={FIELD_IDS.instructionPreset} error={formState.errors.instructionPreset?.message}>
            <NativeSelect {...register('instructionPreset')}>
              <option value="">No preference</option>
              {DELIVERY_INSTRUCTION_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <FormField
            label="Note for the driver"
            optional
            hint="For example: gate code, landmark or which entrance to use"
            id={FIELD_IDS.instructions}
            error={formState.errors.instructions?.message}
          >
            <Input autoComplete="off" enterKeyHint="done" maxLength={200} {...register('instructions')} />
          </FormField>
        </fieldset>

        {step.isError && !isApiError(step.error, 'address_not_deliverable') ? (
          <Alert tone="error" title="We couldn't save your details">
            {getErrorMessage(step.error)}
          </Alert>
        ) : null}

        <CheckoutInlineAction label={ACTION_LABEL} form={FORM_ID} loading={step.isPending} loadingText="Saving…" />
      </form>

      <CheckoutActionBar label={ACTION_LABEL} shortLabel="Continue" form={FORM_ID} loading={step.isPending} loadingText="Saving…" />
    </>
  )
}
