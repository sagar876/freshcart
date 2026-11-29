import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import type { PaymentMethod } from '@/domain/models'
import { CardFormSchema, isSavedCardExpired, type CardFormValues } from '@/domain/validation/card'
import { useSessionStore } from '@/features/account/session-store'
import { notify } from '@/components/ui/toast'
import { announce } from '@/lib/announce'
import { isApiError, toAppError } from '@/lib/errors'
import { env } from '@/config/env'
import { isAnalyticsAllowed, useConsentStore } from '@/features/consent/consent-store'
import { analytics } from '@/services/analytics/analytics-service'
import type { PaymentType } from '@/services/analytics/events'
import { orderLineItem } from '@/services/analytics/items'
import { recordOrderInProfile } from '@/services/analytics/visitor-profile'
import { trackPurchase, trackValidationFailed, useCheckoutEcommerce } from './checkout-analytics'
import { useCheckoutStore } from './checkout-store'
import { CARD_FIELD_ERRORS, DECLINE_MESSAGES } from './payment-messages'
import { usePaymentMethods } from './queries'
import { usePlaceOrder, type PaymentChoice, type PlaceOrderOutcome } from './use-place-order'

export const NEW_CARD = 'new_card'
export const APPLE_PAY = 'apple_pay'
export const CASH_ON_DELIVERY = 'cash_on_delivery'

const EMPTY_CARD: CardFormValues = { number: '', expiry: '', cvc: '', name: '' }

/** Payment step: choosing a method, the card form, simulated wallet/bank prompts and outcomes. */
export function usePaymentStep() {
  const navigate = useNavigate()
  const signedIn = useSessionStore((s) => s.customer !== null)
  const methods = usePaymentMethods()
  const storedChoice = useCheckoutStore((s) => s.paymentMethodId)

  const savedCards = signedIn ? (methods.data?.filter((m): m is Extract<PaymentMethod, { type: 'card' }> => m.type === 'card') ?? []) : []
  // Expired saved cards are shown but can't be chosen, so they're never the default either.
  const usableCards = savedCards.filter((c) => !isSavedCardExpired(c.expiry))
  const defaultChoice = usableCards.find((c) => c.isDefault)?.id ?? usableCards[0]?.id ?? NEW_CARD
  const choice = storedChoice && (storedChoice === NEW_CARD || storedChoice === APPLE_PAY || storedChoice === CASH_ON_DELIVERY || usableCards.some((c) => c.id === storedChoice)) ? storedChoice : defaultChoice

  const cardForm = useForm<CardFormValues>({ resolver: zodResolver(CardFormSchema), defaultValues: EMPTY_CARD, mode: 'onTouched', reValidateMode: 'onChange' })

  const [applePayOpen, setApplePayOpen] = useState(false)
  const [notice, setNotice] = useState<'cancelled' | 'apple_pay_cancelled' | null>(null)
  const [verification, setVerification] = useState<Extract<PlaceOrderOutcome, { status: 'requires_action' }> | null>(null)
  const [lastOutcome, setLastOutcome] = useState<PlaceOrderOutcome | null>(null)
  const [slow, setSlow] = useState(false)

  const commerce = useCheckoutEcommerce()
  const attempts = useRef(0)
  /** Set synchronously on Pay, so a second tap before re-render can't start another attempt. */
  const inFlight = useRef(false)
  const lastFailure = useRef<string | null>(null)
  const paymentType: PaymentType =
    choice === NEW_CARD ? 'new_card' : choice === APPLE_PAY ? 'apple_pay' : choice === CASH_ON_DELIVERY ? 'cash_on_delivery' : 'saved_card'

  const { place, verify } = usePlaceOrder({
    onConfirmed: (order) => {
      notify({
        id: 'payment-outcome',
        tone: 'success',
        message: paymentType === 'cash_on_delivery' ? `Order ${order.number} placed` : `Payment successful. Order ${order.number} placed`,
      })
      trackPurchase({
        orderNumber: order.number,
        breakdown: order.breakdown,
        items: order.lines.map(orderLineItem),
        paymentType,
        slot: order.slot,
        customerType: signedIn ? 'returning' : 'guest',
        attempt: attempts.current,
      })
      if (isAnalyticsAllowed(useConsentStore.getState().analytics, env.analytics.requireConsent)) recordOrderInProfile()
    },
  })

  const busy = place.isPending || verify.isPending

  const trackFailure = (reason: string) => {
    lastFailure.current = reason
    analytics.track('payment_failed', { ...commerce, payment_type: paymentType, failure_reason: reason, attempt: attempts.current })
  }

  const trackStart = () => {
    attempts.current += 1
    if (lastFailure.current) {
      analytics.track('payment_retried', { payment_type: paymentType, attempt: attempts.current, previous_failure: lastFailure.current })
    }
    analytics.track('payment_started', { ...commerce, payment_type: paymentType, attempt: attempts.current })
  }

  // After a few seconds of processing, tell the shopper we're still working on it.
  useEffect(() => {
    if (!busy) return undefined
    const t = window.setTimeout(() => setSlow(true), 4_000)
    return () => {
      window.clearTimeout(t)
      setSlow(false)
    }
  }, [busy])

  const handleOutcome = (outcome: PlaceOrderOutcome) => {
    setLastOutcome(outcome)
    // Never keep the security code around after an attempt.
    cardForm.resetField('cvc')
    switch (outcome.status) {
      case 'confirmed':
        // Purchase analytics is tracked by usePlaceOrder's onConfirmed (runs even after unmount).
        void navigate(`/orders/${outcome.order.id}`, { replace: true })
        return
      case 'requires_action':
        setVerification(outcome)
        return
      case 'declined':
        trackFailure(outcome.reason)
        // Also shown beside the payment options; the toast makes sure it's seen from the bottom Pay button.
        notify({ id: 'payment-outcome', tone: 'error', message: `${DECLINE_MESSAGES[outcome.reason].title}. You have not been charged.` })
        return
      case 'cancelled':
        trackFailure('cancelled_at_bank')
        setNotice('cancelled')
        announce('Payment cancelled. You have not been charged.')
        return
    }
  }

  const handleError = (error: unknown) => {
    cardForm.resetField('cvc')
    trackFailure(toAppError(error).apiCode ?? toAppError(error).code)
    const field = CARD_FIELD_ERRORS[toAppError(error).apiCode ?? '']
    if (field) cardForm.setError(field, { message: toAppError(error).userMessage ?? 'Check this card detail' }, { shouldFocus: true })
    // Card detail problems are shown on the field; anything else means the order didn't go through.
    else notify({ id: 'payment-outcome', tone: 'error', message: "We couldn't place your order. You have not been charged." })
  }

  const submitChoice = (paymentChoice: PaymentChoice) => {
    setNotice(null)
    setLastOutcome(null)
    place.mutate(paymentChoice, {
      onSuccess: handleOutcome,
      onError: handleError,
      onSettled: () => {
        inFlight.current = false
      },
    })
  }

  const pay = async () => {
    // Duplicate taps do nothing while an attempt is starting or in flight.
    if (busy || inFlight.current) return
    inFlight.current = true
    if (choice === NEW_CARD) {
      const valid = await cardForm.trigger(undefined, { shouldFocus: true })
      if (!valid) {
        inFlight.current = false
        trackValidationFailed('card', Object.keys(cardForm.formState.errors))
        return
      }
      trackStart()
      submitChoice({ kind: 'new_card', readCard: () => cardForm.getValues() })
    } else if (choice === APPLE_PAY) {
      // The wallet sheet decides whether an attempt happens; release the lock until then.
      inFlight.current = false
      trackStart()
      setNotice(null)
      setApplePayOpen(true)
    } else if (choice === CASH_ON_DELIVERY) {
      trackStart()
      submitChoice({ kind: 'cash_on_delivery' })
    } else {
      trackStart()
      submitChoice({ kind: 'saved_card', paymentMethodId: choice })
    }
  }

  return {
    signedIn,
    methods,
    savedCards,
    choice,
    choose: (value: string) => {
      useCheckoutStore.getState().selectPaymentMethod(value)
      setNotice(null)
    },
    cardForm,
    pay,
    busy,
    slow,
    place,
    verify,
    lastOutcome,
    notice,
    dismissNotice: () => setNotice(null),
    applePay: {
      open: applePayOpen,
      approve: () => {
        if (inFlight.current) return
        inFlight.current = true
        setApplePayOpen(false)
        submitChoice({ kind: 'apple_pay' })
      },
      cancel: () => {
        setApplePayOpen(false)
        trackFailure('wallet_cancelled')
        setNotice('apple_pay_cancelled')
      },
    },
    verification: verification
      ? {
          outcome: verification,
          respond: (approved: boolean) => {
            const { paymentId } = verification
            setVerification(null)
            verify.mutate({ paymentId, approved }, { onSuccess: handleOutcome })
          },
        }
      : null,
    /** Errors that mean the order itself must be reviewed before paying. */
    orderProblem: place.error && !CARD_FIELD_ERRORS[toAppError(place.error).apiCode ?? ''] ? place.error : null,
    isApiError,
  }
}
