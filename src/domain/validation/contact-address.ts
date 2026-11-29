import { z } from 'zod'
import { DELIVERY_AREAS, DELIVERY_EMIRATE, EMIRATES } from '@/domain/rules/delivery-zone'

/**
 * Validation for checkout contact and address details. Messages say what's
 * wrong and how to fix it. Shared by the form (React Hook Form) and the API.
 */

/** Accepts "050 123 4567", "+971501234567", "971 50 123 4567"… → "+971 50 123 4567". */
export function normaliseUaeMobile(value: string): string | null {
  const digits = value.replace(/\D/g, '')
  const local = digits.startsWith('971') ? digits.slice(3) : digits.startsWith('0') ? digits.slice(1) : digits
  if (!/^5[024568]\d{7}$/.test(local)) return null
  return `+971 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`
}

const required = (what: string) => z.string().trim().min(1, `Enter ${what}`)

export const ContactSchema = z.object({
  name: required('your full name').max(80, 'Use 80 characters or fewer'),
  email: z.string().trim().min(1, 'Enter your email address').pipe(z.email('Enter an email address like name@example.com')),
  phone: z
    .string()
    .trim()
    .min(1, 'Enter your mobile number')
    .transform((value, ctx) => {
      const normalised = normaliseUaeMobile(value)
      if (!normalised) {
        ctx.addIssue({ code: 'custom', message: 'Enter a UAE mobile number, like 050 123 4567' })
        return z.NEVER
      }
      return normalised
    }),
})
export type ContactInput = z.input<typeof ContactSchema>
export type Contact = z.output<typeof ContactSchema>

export const AddressFieldsSchema = z
  .object({
    emirate: z.enum(EMIRATES, { message: 'Choose an emirate' }),
    area: required('your area'),
    street: required('your street'),
    building: required('your building or villa'),
    unit: z.string().trim().max(40, 'Use 40 characters or fewer'),
  })
  .superRefine((value, ctx) => {
    if (value.emirate !== DELIVERY_EMIRATE) {
      ctx.addIssue({ code: 'custom', path: ['emirate'], message: `We only deliver in ${DELIVERY_EMIRATE} for now` })
    } else if (value.area && !(DELIVERY_AREAS as readonly string[]).includes(value.area)) {
      ctx.addIssue({ code: 'custom', path: ['area'], message: 'Choose an area from the list' })
    }
  })
export type AddressFieldsInput = z.input<typeof AddressFieldsSchema>
export type AddressFields = z.output<typeof AddressFieldsSchema>

export const DeliveryInstructionsSchema = z.string().trim().max(200, 'Use 200 characters or fewer')
