import { zodResolver } from '@hookform/resolvers/zod'
import type { Resolver } from 'react-hook-form'
import { z } from 'zod'
import { AddressFieldsSchema, ContactSchema, DeliveryInstructionPresetSchema, DeliveryInstructionsSchema } from '@/domain/validation/contact-address'

const base = {
  contact: ContactSchema,
  saveAddress: z.boolean(),
  instructionPreset: DeliveryInstructionPresetSchema,
  instructions: DeliveryInstructionsSchema,
}

/** Using a saved address: only contact and instructions are checked. */
const SavedAddressFormSchema = z.object({
  ...base,
  addressChoice: z.string().min(1, 'Choose a delivery address'),
  address: z.unknown(),
})

/** Entering a new address: every address field is checked. */
const NewAddressFormSchema = z.object({
  ...base,
  addressChoice: z.literal('new'),
  address: AddressFieldsSchema,
})

/** Form values: a saved address id, or 'new' while entering an address. */
export type DetailsFormValues = Omit<z.input<typeof NewAddressFormSchema>, 'addressChoice'> & { addressChoice: string }
export type NewAddressFormOutput = z.output<typeof NewAddressFormSchema>
export type DetailsFormOutput = z.output<typeof SavedAddressFormSchema> | NewAddressFormOutput

export function isNewAddress(values: DetailsFormOutput): values is NewAddressFormOutput {
  return values.addressChoice === 'new'
}

const savedResolver = zodResolver(SavedAddressFormSchema)
const newResolver = zodResolver(NewAddressFormSchema)

/** Validates against the schema for the address mode the shopper is in. */
export const detailsResolver: Resolver<DetailsFormValues, unknown, DetailsFormOutput> = (values, context, options) =>
  values.addressChoice === 'new'
    ? (newResolver as unknown as Resolver<DetailsFormValues, unknown, DetailsFormOutput>)(values, context, options)
    : (savedResolver as unknown as Resolver<DetailsFormValues, unknown, DetailsFormOutput>)(values, context, options)

/** DOM ids for fields, so the error summary can link to them. */
export const FIELD_IDS = {
  'contact.name': 'details-name',
  'contact.email': 'details-email',
  'contact.phone': 'details-phone',
  addressChoice: 'details-address-choice',
  'address.emirate': 'details-emirate',
  'address.area': 'details-area',
  'address.street': 'details-street',
  'address.building': 'details-building',
  'address.unit': 'details-unit',
  instructionPreset: 'details-instruction-preset',
  instructions: 'details-instructions',
} as const

export type FieldPath = keyof typeof FIELD_IDS

export const FIELD_LABELS: Record<FieldPath, string> = {
  'contact.name': 'Full name',
  'contact.email': 'Email',
  'contact.phone': 'Mobile number',
  addressChoice: 'Delivery address',
  'address.emirate': 'Emirate',
  'address.area': 'Area',
  'address.street': 'Street',
  'address.building': 'Building or villa',
  'address.unit': 'Apartment or floor',
  instructionPreset: 'Delivery instruction',
  instructions: 'Note for the driver',
}
