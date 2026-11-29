import { z } from 'zod'

/**
 * Card checks for the mock card form. Card details never leave the form except
 * to the (mock) payment provider for tokenisation; they're never stored or logged.
 */
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown'

export const digitsOnly = (value: string) => value.replace(/\D/g, '')

export function detectBrand(number: string): CardBrand {
  const d = digitsOnly(number)
  if (/^4/.test(d)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'mastercard'
  if (/^3[47]/.test(d)) return 'amex'
  return 'unknown'
}

export function luhnValid(number: string): boolean {
  const d = digitsOnly(number)
  if (d.length < 12) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0
}

/** "4242424242424242" → "4242 4242 4242 4242" (Amex: 4-6-5). */
export function formatCardNumber(value: string): string {
  const d = digitsOnly(value)
  if (detectBrand(d) === 'amex') {
    const v = d.slice(0, 15)
    return [v.slice(0, 4), v.slice(4, 10), v.slice(10)].filter(Boolean).join(' ')
  }
  return (d.slice(0, 16).match(/.{1,4}/g) ?? []).join(' ')
}

/** "0829" → "08 / 29"; a leading 2–9 becomes "0n". */
export function formatExpiry(value: string): string {
  let d = digitsOnly(value).slice(0, 4)
  if (d.length === 1 && Number(d) > 1) d = `0${d}`
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

export function parseExpiry(value: string): { month: number; year: number } | null {
  const d = digitsOnly(value)
  if (d.length !== 4) return null
  const month = Number(d.slice(0, 2))
  const year = 2000 + Number(d.slice(2))
  return month >= 1 && month <= 12 ? { month, year } : null
}

export function isExpired(expiry: { month: number; year: number }, now: Date = new Date()): boolean {
  // Cards are valid until the end of their expiry month.
  return new Date(expiry.year, expiry.month, 1) <= now
}

/** A saved card's "MM/YY" expiry has passed. */
export function isSavedCardExpired(expiry: string, now: Date = new Date()): boolean {
  const parsed = parseExpiry(expiry)
  return parsed ? isExpired(parsed, now) : false
}

// Each field is checked on its own, so all card problems are shown together on the first attempt.
export const CardFormSchema = z
  .object({
    number: z
      .string()
      .min(1, 'Enter your card number')
      .refine((value) => {
        const digits = digitsOnly(value)
        return !value || (digits.length >= 13 && luhnValid(digits))
      }, 'Check your card number — it looks mistyped'),
    expiry: z
      .string()
      .min(1, 'Enter the expiry date')
      .superRefine((value, ctx) => {
        if (!value) return
        const expiry = parseExpiry(value)
        if (!expiry) ctx.addIssue({ code: 'custom', message: 'Enter the expiry date as MM / YY' })
        else if (isExpired(expiry)) ctx.addIssue({ code: 'custom', message: 'This card has expired. Use a different card' })
      }),
    cvc: z
      .string()
      .min(1, 'Enter the security code')
      .refine((value) => !value || /^\d{3}$/.test(value.trim()), 'Enter the 3-digit security code on the back of your card'),
    name: z.string().trim().min(1, 'Enter the name on the card'),
  })

export type CardFormValues = z.input<typeof CardFormSchema>
