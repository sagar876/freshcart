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

export const AddressFieldsSchema = z.object({
  // Each field is checked on its own, so every problem is listed on the first submit (not one round at a time).
  emirate: z
    .enum(EMIRATES, { message: 'Choose an emirate' })
    .refine((value) => value === DELIVERY_EMIRATE, `We only deliver in ${DELIVERY_EMIRATE} for now. Choose ${DELIVERY_EMIRATE}.`),
  area: required('your area')
    // "dubai marina" is accepted as "Dubai Marina".
    .transform((value) => DELIVERY_AREAS.find((a) => a.toLowerCase() === value.toLowerCase()) ?? value)
    .refine(
      (value) => (DELIVERY_AREAS as readonly string[]).includes(value),
      "Choose your area from the list. If it isn't listed, we don't deliver there yet.",
    ),
  street: required('your street'),
  building: required('your building or villa'),
  unit: z.string().trim().max(40, 'Use 40 characters or fewer'),
})
export type AddressFieldsInput = z.input<typeof AddressFieldsSchema>
export type AddressFields = z.output<typeof AddressFieldsSchema>

export const DeliveryInstructionsSchema = z.string().trim().max(200, 'Use 200 characters or fewer')

/** Common requests for the driver, offered as a list; the shopper can add a note as well. */
export const DELIVERY_INSTRUCTION_PRESETS = ['Leave at door', 'Call on arrival', 'Hand over to me', 'Do not ring the bell', 'Leave with security'] as const
export type DeliveryInstructionPreset = (typeof DELIVERY_INSTRUCTION_PRESETS)[number]

export const DeliveryInstructionPresetSchema = z.union([z.enum(DELIVERY_INSTRUCTION_PRESETS), z.literal('')], {
  message: 'Choose an option from the list',
})

/** The single instruction sent with the order, e.g. "Leave at door. Gate code 4521". */
export function combineDeliveryInstructions(preset: string, note: string): string {
  return [preset.trim(), note.trim()].filter(Boolean).join('. ')
}
