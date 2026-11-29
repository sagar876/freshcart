import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Address, DeliverySlot } from '@/domain/models'
import type { AddressFieldsInput, Contact, ContactInput } from '@/domain/validation/contact-address'

/** What the shopper has typed so far on the details step, kept while they move between steps. */
export interface DetailsDraft {
  contact: ContactInput
  address: AddressFieldsInput
  /** Saved address chosen (signed-in customers), or 'new' to enter one. */
  addressChoice: string | 'new' | null
  saveAddress: boolean
  /** One of DELIVERY_INSTRUCTION_PRESETS, or '' for none. */
  instructionPreset: string
  /** Free-text note for the driver, added after the preset. */
  instructions: string
}

export const EMPTY_DETAILS_DRAFT: DetailsDraft = {
  contact: { name: '', email: '', phone: '' },
  address: { emirate: 'Dubai', area: '', street: '', building: '', unit: '' },
  addressChoice: null,
  saveAddress: true,
  instructionPreset: '',
  instructions: '',
}

interface CheckoutState {
  /** Confirmed on the details step; required by later steps. */
  contact: Contact | null
  address: Address | null
  /** Delivery instructions for the driver (not part of the saved address). */
  instructions: string
  draft: DetailsDraft

  slotId: string | null
  /** The held delivery time and when the hold ends. */
  slot: DeliverySlot | null
  slotHeldUntil: string | null
  paymentMethodId: string | null
  /** Order created but not yet paid. Kept for reference; order creation itself is idempotent. */
  pendingOrderId: string | null
  /** Random per-checkout value mixed into the order idempotency key. */
  checkoutNonce: string
  /** Idempotency key for the current payment attempt; a new key is issued after a decline. */
  paymentKey: string | null
  lastConfirmedOrderId: string | null

  saveDraft: (draft: Partial<DetailsDraft>) => void
  confirmDetails: (details: { contact: Contact; address: Address; instructions: string }) => void
  holdSlot: (slot: DeliverySlot, heldUntil: string) => void
  clearSlot: () => void
  selectPaymentMethod: (paymentMethodId: string) => void
  setPendingOrder: (orderId: string | null) => void
  ensurePaymentKey: () => string
  rotatePaymentKey: () => void
  completeOrder: (orderId: string) => void
  reset: () => void
}

const newKey = () => crypto.randomUUID()

/** Checkout progress lives for the browser session only (sessionStorage). */
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      contact: null,
      address: null,
      instructions: '',
      draft: EMPTY_DETAILS_DRAFT,
      slotId: null,
      slot: null,
      slotHeldUntil: null,
      paymentMethodId: null,
      pendingOrderId: null,
      checkoutNonce: newKey(),
      paymentKey: null,
      lastConfirmedOrderId: null,

      saveDraft: (draft) => set({ draft: { ...get().draft, ...draft } }),
      confirmDetails: ({ contact, address, instructions }) => {
        // A different address may change which delivery times exist, and any unpaid order is now stale.
        const sameAddress = get().address?.id === address.id
        set({
          contact,
          address,
          instructions,
          pendingOrderId: null,
          ...(sameAddress ? {} : { slotId: null, slot: null, slotHeldUntil: null }),
        })
      },
      holdSlot: (slot, heldUntil) => set({ slotId: slot.id, slot, slotHeldUntil: heldUntil, pendingOrderId: null }),
      clearSlot: () => set({ slotId: null, slot: null, slotHeldUntil: null }),
      selectPaymentMethod: (paymentMethodId) => set({ paymentMethodId }),
      setPendingOrder: (pendingOrderId) => set({ pendingOrderId }),
      ensurePaymentKey: () => {
        const existing = get().paymentKey
        if (existing) return existing
        const key = newKey()
        set({ paymentKey: key })
        return key
      },
      rotatePaymentKey: () => set({ paymentKey: newKey() }),
      // After an order: keep contact and address for next time, start a fresh checkout otherwise.
      completeOrder: (orderId) =>
        set({
          lastConfirmedOrderId: orderId,
          pendingOrderId: null,
          paymentKey: null,
          checkoutNonce: newKey(),
          slotId: null,
          slot: null,
          slotHeldUntil: null,
        }),
      reset: () =>
        set({ contact: null, address: null, instructions: '', draft: EMPTY_DETAILS_DRAFT, slotId: null, slot: null, slotHeldUntil: null, paymentMethodId: null, pendingOrderId: null, paymentKey: null }),
    }),
    { name: 'freshcart.checkout', version: 3, storage: createJSONStorage(() => sessionStorage), migrate: () => ({}) as never },
  ),
)
