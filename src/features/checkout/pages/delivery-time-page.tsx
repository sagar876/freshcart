import { CalendarX2, CircleAlert, MapPin } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import { useEffect, useRef, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { ROUTES } from '@/config/routes'
import { formatMoney } from '@/domain/money'
import { firstOpenDay } from '@/domain/rules/delivery-slots'
import { useCartSummary } from '@/features/cart/queries'
import { getErrorMessage, isApiError } from '@/lib/errors'
import { CheckoutActionBar, CheckoutInlineAction } from '../components/checkout-action-bar'
import { DateStrip } from '../components/date-strip'
import { SlotCard, type SlotCardState } from '../components/slot-card'
import { dayParts } from '../format'
import { useDeliveryTimeStep, type SoldOutNotice } from '../use-delivery-time-step'

const FORM_ID = 'checkout-delivery-time-form'
const MISSING_ID = 'delivery-time-missing'
const ACTION_LABEL = 'Continue to payment'

function SlotsSkeleton() {
  return (
    <SkeletonGroup label="Loading delivery times" className="flex flex-col gap-4">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[4.75rem] w-20 shrink-0" />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-control-lg w-full" />
        ))}
      </div>
    </SkeletonGroup>
  )
}

function SoldOutAlert({ notice, onChoose, onDismiss }: { notice: SoldOutNotice; onChoose: (s: SoldOutNotice['alternatives'][number]) => void; onDismiss: () => void }) {
  const when = `${dayParts(notice.slot.date).full}, ${notice.slot.kind === 'express' ? 'Express' : notice.slot.label}`
  return (
    <Alert
      tone="error"
      title={notice.reason === 'chosen' ? 'That time was just booked' : 'Your earlier time is no longer available'}
      onDismiss={onDismiss}
      action={
        notice.alternatives.length ? (
          <div className="flex flex-wrap gap-2">
            {notice.alternatives.map((alt) => (
              <Button key={alt.id} variant="secondary" onClick={() => onChoose(alt)}>
                {dayParts(alt.date).weekdayShort} {alt.label}
              </Button>
            ))}
          </div>
        ) : null
      }
    >
      {when} was booked by someone else. {notice.alternatives.length ? 'These nearby times are still open:' : 'Please choose another time.'}
    </Alert>
  )
}

/** Checkout step 2: choose a delivery day and time. */
export function DeliveryTimePage() {
  useDocumentTitle('Delivery time · Checkout')
  const step = useDeliveryTimeStep()
  const { breakdown } = useCartSummary()
  const deliveryFee = breakdown.fees.find((f) => f.kind === 'delivery')
  const missingRef = useRef<HTMLParagraphElement>(null)

  // Each Continue without a time brings the error into view and moves focus to it, wherever the shopper is on the page.
  useEffect(() => {
    if (step.missingChoice === 0) return
    const el = missingRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    el.focus({ preventScroll: true })
  }, [step.missingChoice])

  if (!step.address) return <Navigate to={ROUTES.checkoutDetails} replace />

  const { address, slots, days, shownDay } = step
  const allFull = slots.isSuccess && !firstOpenDay(days)
  const showMissing = step.missingChoice > 0 && !step.heldSlotId

  const stateOf = (slotId: string, available: boolean): SlotCardState => {
    if (step.holdingSlotId === slotId) return 'holding'
    if (step.soldOut?.slot.id === slotId) return 'sold-out'
    if (!available) return 'full'
    return step.heldSlotId === slotId ? 'selected' : 'available'
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    step.continueToPayment()
  }

  const chooseAlternative = (slot: SoldOutNotice['alternatives'][number]) => {
    step.chooseDate(slot.date)
    step.choose(slot)
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary">Delivery time</h1>
        <p className="text-body-sm text-fg-secondary">
          {deliveryFee ? `Every time costs the same: ${formatMoney(deliveryFee.amount)} delivery.` : 'Choose when you’d like your groceries.'}
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-md border border-line-subtle bg-surface p-4">
        <MapPin aria-hidden="true" className="mt-0.5 size-icon-md shrink-0 text-fg-brand" />
        <div className="flex min-w-0 flex-1 flex-col text-body-sm">
          <span className="text-caption text-fg-muted">Delivering to</span>
          <span className="text-label break-words text-fg-primary">
            {address.building}, {address.street}
          </span>
          <span className="break-words text-fg-secondary">
            {address.area}, {address.city}
          </span>
        </div>
        <Button asChild variant="tertiary" className="-my-2 -me-2">
          <Link to={ROUTES.checkoutDetails} aria-label="Change delivery details">
            Change
          </Link>
        </Button>
      </div>

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
        {step.soldOut ? <SoldOutAlert notice={step.soldOut} onChoose={chooseAlternative} onDismiss={step.dismissSoldOut} /> : null}

        {slots.isPending ? (
          <SlotsSkeleton />
        ) : slots.isError ? (
          isApiError(slots.error, 'address_not_deliverable') ? (
            <Alert
              tone="warning"
              title="We can't deliver to this address"
              action={
                <Button asChild variant="secondary">
                  <Link to={ROUTES.checkoutDetails}>Change address</Link>
                </Button>
              }
            >
              {getErrorMessage(slots.error)}
            </Alert>
          ) : (
            <Alert
              tone="error"
              title="We couldn't load delivery times"
              action={
                <Button variant="secondary" onClick={() => void slots.refetch()}>
                  Try again
                </Button>
              }
            >
              {getErrorMessage(slots.error)}
            </Alert>
          )
        ) : allFull ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-line-subtle bg-surface px-6 py-12 text-center">
            <CalendarX2 aria-hidden="true" className="size-12 text-icon-muted" />
            <h2 className="text-h2 text-fg-primary">No delivery times left this week</h2>
            <p className="max-w-sm text-body-sm text-fg-secondary">Every time for the next 7 days is booked. New times open every morning.</p>
            <Button variant="secondary" onClick={() => void slots.refetch()}>
              Check again
            </Button>
          </div>
        ) : (
          <>
            {showMissing ? (
              <p
                ref={missingRef}
                id={MISSING_ID}
                tabIndex={-1}
                className="flex items-start gap-2 rounded-md border border-error-border bg-error-bg p-4 text-body-sm text-error-fg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
              >
                <CircleAlert aria-hidden="true" className="mt-0.5 size-icon-md shrink-0" />
                <span>
                  <span className="block text-label">Choose a delivery time to continue</span>
                  Pick a day, then tap one of the times below.
                </span>
              </p>
            ) : null}
            <DateStrip days={days} selectedDate={step.shownDate} onSelect={step.chooseDate} />
            {shownDay ? (
              <fieldset className="flex flex-col gap-3" aria-describedby={showMissing ? MISSING_ID : undefined}>
                <legend className="mb-3 text-h2 text-fg-primary">
                  {shownDay.label === 'Today' || shownDay.label === 'Tomorrow' ? `${shownDay.label}, ` : ''}
                  {dayParts(shownDay.date).full}
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {shownDay.slots.map((slot) => (
                    <SlotCard key={slot.id} slot={slot} state={stateOf(slot.id, slot.available)} heldUntil={step.heldUntil} onChoose={step.choose} />
                  ))}
                </div>
              </fieldset>
            ) : null}
          </>
        )}

        {step.holdError ? (
          <Alert tone="error" title="We couldn't reserve that time">
            {getErrorMessage(step.holdError)}
          </Alert>
        ) : null}
        {step.confirm.isError && !isApiError(step.confirm.error, 'slot_unavailable') && step.heldSlotId ? (
          <Alert tone="error" title="We couldn't confirm your delivery time">
            {getErrorMessage(step.confirm.error)}
          </Alert>
        ) : null}

        <CheckoutInlineAction label={ACTION_LABEL} form={FORM_ID} loading={step.confirm.isPending} loadingText="Checking…" />
      </form>

      <CheckoutActionBar label={ACTION_LABEL} shortLabel="Continue" form={FORM_ID} loading={step.confirm.isPending} loadingText="Checking…" />
    </>
  )
}
