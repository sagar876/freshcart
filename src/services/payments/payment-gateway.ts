import { PaymentTokenSchema, type PaymentToken } from '@/domain/models'
import { digitsOnly, parseExpiry, type CardFormValues } from '@/domain/validation/card'
import { AppError } from '@/lib/errors'
import { apiRequest } from '@/services/api/client'

/**
 * The payment provider's client SDK, as the app sees it. Card details go only
 * to the provider, which returns a single-use token; the shop's API only ever
 * receives tokens. Swap this module for a real provider's SDK in production.
 */
export interface PaymentGateway {
  tokenizeCard(card: CardFormValues): Promise<PaymentToken>
  tokenizeApplePay(): Promise<PaymentToken>
}

/** Mock provider (served by the mock API under /psp). Never logs or stores card details. */
export const mockPaymentGateway: PaymentGateway = {
  async tokenizeCard(card) {
    const expiry = parseExpiry(card.expiry)
    if (!expiry) throw new AppError('validation', 'Invalid expiry', { userMessage: 'Enter the expiry date as MM / YY' })
    return apiRequest('/psp/tokens', {
      method: 'POST',
      schema: PaymentTokenSchema,
      body: {
        number: digitsOnly(card.number),
        expMonth: expiry.month,
        expYear: expiry.year,
        cvc: digitsOnly(card.cvc),
        name: card.name.trim(),
      },
    })
  },
  tokenizeApplePay() {
    return apiRequest('/psp/wallet-tokens', { method: 'POST', schema: PaymentTokenSchema })
  },
}

export const paymentGateway: PaymentGateway = mockPaymentGateway
