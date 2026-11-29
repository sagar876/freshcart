import type { DeclineReason } from '@/domain/models'

/** What a decline means and what to do next — shown to the shopper. */
export const DECLINE_MESSAGES: Record<DeclineReason, { title: string; body: string }> = {
  insufficient_funds: {
    title: 'Payment declined',
    body: "Your bank declined the payment because there aren't enough funds. Try another card, or pay on delivery.",
  },
  card_declined: {
    title: 'Payment declined',
    body: 'Your bank declined this card. Try another card or payment method. You have not been charged.',
  },
  expired_card: {
    title: 'This card has expired',
    body: 'Use a different card or payment method. You have not been charged.',
  },
  processing_error: {
    title: "We couldn't process the payment",
    body: 'Something went wrong with the payment. Please try again — you have not been charged.',
  },
}

/** Provider card errors that belong to a specific card field. */
export const CARD_FIELD_ERRORS: Record<string, 'number' | 'expiry' | 'cvc'> = {
  invalid_number: 'number',
  expired_card: 'expiry',
  invalid_cvc: 'cvc',
}
