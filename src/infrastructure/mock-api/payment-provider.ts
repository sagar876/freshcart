import type { CardTokenRequest, DeclineReason, PaymentToken } from '@/domain/models'
import { detectBrand, digitsOnly, isExpired, luhnValid } from '@/domain/validation/card'
import { MockApiError } from './errors'

/**
 * Mock card payment provider (stands in for a real PSP). It turns card details
 * into a single-use token and decides outcomes from published test numbers.
 * It keeps only brand, last 4 and the outcome — never the number or CVC.
 *
 * Test cards (any future expiry, any CVC, any name):
 *   4242 4242 4242 4242  succeeds
 *   4000 0000 0000 0002  declined (card declined)
 *   4000 0000 0000 9995  declined (insufficient funds)
 *   4000 0000 0000 0069  declined (expired card)
 *   4000 0000 0000 3220  asks for bank verification (approve or cancel)
 *   4000 0000 0000 0101  slow: the response takes longer than the app waits
 */
export type ProviderOutcome = { kind: 'succeed' } | { kind: 'decline'; reason: DeclineReason } | { kind: 'verify' } | { kind: 'slow' }

interface TokenRecord {
  brand: PaymentToken['brand']
  last4: string
  outcome: ProviderOutcome
  used: boolean
}

const TEST_OUTCOMES: Record<string, ProviderOutcome> = {
  '4000000000000002': { kind: 'decline', reason: 'card_declined' },
  '4000000000009995': { kind: 'decline', reason: 'insufficient_funds' },
  '4000000000000069': { kind: 'decline', reason: 'expired_card' },
  '4000000000003220': { kind: 'verify' },
  '4000000000000101': { kind: 'slow' },
}

const tokens = new Map<string, TokenRecord>()
let sequence = 0

export function tokenizeCard(request: CardTokenRequest): PaymentToken {
  const number = digitsOnly(request.number)
  if (!luhnValid(number)) throw new MockApiError(402, 'invalid_number', 'Check your card number — it looks mistyped.')
  if (isExpired({ month: request.expMonth, year: request.expYear })) {
    throw new MockApiError(402, 'expired_card', 'This card has expired. Use a different card.')
  }
  const brand = detectBrand(number)
  if (digitsOnly(request.cvc).length !== (brand === 'amex' ? 4 : 3)) {
    throw new MockApiError(402, 'invalid_cvc', 'Check the security code on the back of your card.')
  }
  const token = `tok_${(++sequence).toString(36)}_${Date.now().toString(36)}`
  tokens.set(token, { brand, last4: number.slice(-4), outcome: TEST_OUTCOMES[number] ?? { kind: 'succeed' }, used: false })
  return { token, brand, last4: number.slice(-4) }
}

export function tokenizeApplePay(): PaymentToken {
  const token = `tok_ap_${(++sequence).toString(36)}_${Date.now().toString(36)}`
  tokens.set(token, { brand: 'visa', last4: '1881', outcome: { kind: 'succeed' }, used: false })
  return { token, brand: 'visa', last4: '1881' }
}

/** Uses a token once. Reusing a token (e.g. a replayed request) is refused. */
export function redeemToken(token: string): TokenRecord {
  const record = tokens.get(token)
  if (!record) throw new MockApiError(402, 'invalid_token', 'Your card details expired. Please enter them again.')
  if (record.used) throw new MockApiError(402, 'token_used', 'Please enter your card details again.')
  record.used = true
  return record
}
