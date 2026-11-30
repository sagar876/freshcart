import { Banknote, CreditCard, Lock, Plus, Smartphone } from 'lucide-react'
import { useDocumentTitle } from '@/lib/use-document-title'
import type { FormEvent } from 'react'
import { useWatch } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { ROUTES } from '@/config/routes'
import { formatMoney } from '@/domain/money'
import { BillDetails } from '@/features/cart/components/bill-details'
import { useCartSummary } from '@/features/cart/queries'
import { isSavedCardExpired } from '@/domain/validation/card'
import { getErrorMessage, isApiError } from '@/lib/errors'
import { cn } from '@/lib/utils'
import { useCheckoutStore } from '../checkout-store'
import { AddressRadioCard } from '../components/address-radio-card'
import { CardFields } from '../components/card-fields'
import { CheckoutActionBar, CheckoutInlineAction } from '../components/checkout-action-bar'
import { OrderReview } from '../components/order-review'
import { DECLINE_MESSAGES } from '../payment-messages'
import { APPLE_PAY, CASH_ON_DELIVERY, NEW_CARD, usePaymentStep } from '../use-payment-step'
import type { ExpressCheckoutState } from '../use-express-checkout'

const FORM_ID = 'checkout-payment-form'

function OrderProblem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (isApiError(error, 'price_changed') || isApiError(error, 'insufficient_stock')) {
    return (
      <Alert tone="warning" title="Your cart has changed" action={<Button asChild variant="secondary"><Link to={ROUTES.cart}>Review your cart</Link></Button>}>
        {getErrorMessage(error)} You have not been charged.
      </Alert>
    )
  }
  if (isApiError(error, 'slot_unavailable')) {
    return (
      <Alert tone="warning" title="Your delivery time is no longer available" action={<Button asChild variant="secondary"><Link to={ROUTES.checkoutDeliveryTime}>Choose another time</Link></Button>}>
        Someone else booked it. You have not been charged.
      </Alert>
    )
  }
  return (
    <Alert tone="error" title="We couldn't complete your order" action={<Button variant="secondary" onClick={onRetry}>Try again</Button>}>
      {getErrorMessage(error)}
    </Alert>
  )
}

/** Checkout step 3: review everything, choose how to pay, pay. */
export function PaymentPage() {
  useDocumentTitle('Payment & review · Checkout')
  const address = useCheckoutStore((s) => s.address)
  const contact = useCheckoutStore((s) => s.contact)
  const slot = useCheckoutStore((s) => s.slot)
  const instructions = useCheckoutStore((s) => s.instructions)
  const summary = useCartSummary()
  const step = usePaymentStep()
  const cardNumber = useWatch({ control: step.cardForm.control, name: 'number' })
  // Returning customers can arrive here straight from the cart (express checkout).
  const express = (useLocation().state as Partial<ExpressCheckoutState> | null)?.express === true

  if (!address || !contact) return <Navigate to={ROUTES.checkoutDetails} replace />
  if (!slot) return <Navigate to={ROUTES.checkoutDeliveryTime} replace />

  const total = formatMoney(summary.breakdown.total)
  const cod = step.choice === CASH_ON_DELIVERY
  const actionLabel = cod ? `Place order · ${total}` : `Pay ${total}`
  const loadingText = step.slow ? 'Still processing…' : 'Processing payment…'
  const blocked = summary.hasUnavailableItems

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!blocked) void step.pay()
  }

  const declined = step.lastOutcome?.status === 'declined' ? DECLINE_MESSAGES[step.lastOutcome.reason] : null

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary">Payment & review</h1>
        <p className="text-body-sm text-fg-secondary">
          {express
            ? 'We’ve filled in your saved address, a delivery time and your saved card. Change anything below, then pay.'
            : 'Check everything, then pay. Nothing is added at this step.'}
        </p>
      </div>

      <Alert tone="info" title="Prototype checkout">
        No real payment is taken and nothing will be delivered. Card details go only to a simulated payment provider and are never stored.
      </Alert>

      <OrderReview contact={contact} address={address} instructions={instructions} slot={slot} lines={summary.lines} />

      <section aria-label="Bill" className="rounded-lg border border-line-subtle bg-surface p-4 lg:hidden">
        <BillDetails breakdown={summary.breakdown} isConfirming={summary.isConfirming} />
      </section>

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
        <fieldset disabled={step.busy} className="flex flex-col gap-3">
          <legend className="mb-3 text-h2 text-fg-primary">How would you like to pay?</legend>
          {step.methods.isPending && step.signedIn ? <Skeleton className="h-control-lg w-full" /> : null}
          {step.savedCards.map((card) => {
            const expired = isSavedCardExpired(card.expiry)
            return (
              <AddressRadioCard
                key={card.id}
                id={`pay-${card.id}`}
                name="payment-method"
                value={card.id}
                checked={step.choice === card.id}
                disabled={expired}
                onChange={() => step.choose(card.id)}
                unavailableReason={expired ? `This card expired (${card.expiry}), so it can't be used. Choose another way to pay, or add a new card.` : undefined}
                optionName={`${card.label} ending ${card.last4}`}
              >
                <span className={cn('flex items-center gap-2 text-h3', expired ? 'text-fg-muted' : 'text-fg-primary')}>
                  <CreditCard aria-hidden="true" className="size-icon-md text-icon-muted" /> {card.label} •• {card.last4}
                </span>
                <span className="text-body-sm text-fg-muted">{expired ? 'Expired' : 'Expires'} {card.expiry}</span>
              </AddressRadioCard>
            )
          })}
          <AddressRadioCard id="pay-new-card" name="payment-method" value={NEW_CARD} checked={step.choice === NEW_CARD} onChange={() => step.choose(NEW_CARD)}>
            <span className="flex items-center gap-2 text-h3 text-fg-primary">
              {step.savedCards.length ? <Plus aria-hidden="true" className="size-icon-md text-icon-muted" /> : <CreditCard aria-hidden="true" className="size-icon-md text-icon-muted" />}
              {step.savedCards.length ? 'New card' : 'Credit or debit card'}
            </span>
          </AddressRadioCard>
          {step.choice === NEW_CARD ? (
            <div className="rounded-md border border-line-subtle bg-surface p-4">
              <CardFields register={step.cardForm.register} setValue={step.cardForm.setValue} errors={step.cardForm.formState.errors} number={cardNumber} />
            </div>
          ) : null}
          <AddressRadioCard id="pay-apple-pay" name="payment-method" value={APPLE_PAY} checked={step.choice === APPLE_PAY} onChange={() => step.choose(APPLE_PAY)}>
            <span className="flex items-center gap-2 text-h3 text-fg-primary">
              <Smartphone aria-hidden="true" className="size-icon-md text-icon-muted" /> Apple Pay
            </span>
            <span className="text-body-sm text-fg-muted">Simulated in this prototype</span>
          </AddressRadioCard>
          <AddressRadioCard id="pay-cod" name="payment-method" value={CASH_ON_DELIVERY} checked={cod} onChange={() => step.choose(CASH_ON_DELIVERY)}>
            <span className="flex items-center gap-2 text-h3 text-fg-primary">
              <Banknote aria-hidden="true" className="size-icon-md text-icon-muted" /> Cash on delivery
            </span>
            <span className="text-body-sm text-fg-muted">Pay the driver {total} by cash or card</span>
          </AddressRadioCard>
        </fieldset>

        <div aria-live="polite" className="flex flex-col gap-3">
          {step.busy ? (
            <p className="flex items-center gap-2 text-body-sm text-fg-secondary">
              <Spinner className="text-fg-brand" />
              {step.slow ? "Still waiting for your bank. Please don't close this page." : 'Processing your payment…'}
            </p>
          ) : null}
          {declined ? (
            <Alert tone="error" title={declined.title}>
              {declined.body}
            </Alert>
          ) : null}
          {step.notice ? (
            <Alert tone="info" title={step.notice === 'cancelled' ? 'Payment cancelled' : 'Apple Pay cancelled'} onDismiss={step.dismissNotice}>
              You have not been charged. Choose how to pay when you're ready.
            </Alert>
          ) : null}
          {step.orderProblem ? <OrderProblem error={step.orderProblem} onRetry={() => void step.pay()} /> : null}
          {blocked ? (
            <Alert tone="warning" title="Some items are no longer available" action={<Button asChild variant="secondary"><Link to={ROUTES.cart}>Review your cart</Link></Button>}>
              Remove them from your cart before paying.
            </Alert>
          ) : null}
        </div>

        <p className="flex items-center gap-2 text-caption text-fg-muted">
          <Lock aria-hidden="true" className="size-icon-sm" /> Payments are processed by a simulated, secure payment provider.
        </p>
        <CheckoutInlineAction label={actionLabel} form={FORM_ID} loading={step.busy} loadingText={loadingText} />
      </form>

      <CheckoutActionBar label={actionLabel} form={FORM_ID} loading={step.busy} loadingText={loadingText} />

      {/* Simulated wallet sheet */}
      <Dialog open={step.applePay.open} onOpenChange={(open) => (!open ? step.applePay.cancel() : undefined)}>
        <DialogContent
          title="Apple Pay"
          description="Simulated wallet sheet — no real payment is taken."
          footer={
            <>
              <Button size="lg" fullWidth onClick={step.applePay.approve}>
                Pay {total}
              </Button>
              <Button size="lg" variant="secondary" fullWidth onClick={step.applePay.cancel}>
                Cancel
              </Button>
            </>
          }
        >
          <p className="text-body-lg text-fg-primary">FreshCart · {total}</p>
        </DialogContent>
      </Dialog>

      {/* Simulated bank verification (3-D Secure) */}
      <Dialog open={step.verification !== null} onOpenChange={(open) => (!open ? step.verification?.respond(false) : undefined)}>
        <DialogContent
          presentation="modal"
          title="Confirm with your bank"
          description="Simulated bank verification — in real life your bank's app or a code would appear here."
          hideClose
          footer={
            <>
              <Button onClick={() => step.verification?.respond(true)}>Approve payment</Button>
              <Button variant="secondary" onClick={() => step.verification?.respond(false)}>
                Cancel payment
              </Button>
            </>
          }
        >
          <p className={cn('text-body-lg text-fg-primary')}>
            Approve a payment of <strong>{total}</strong> to FreshCart?
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}
