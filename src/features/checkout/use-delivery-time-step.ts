import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { ROUTES } from '@/config/routes'
import { DeliverySlotSchema, type DeliverySlot } from '@/domain/models'
import { findSlot, firstOpenDay, isHoldActive, nearestAlternatives } from '@/domain/rules/delivery-slots'
import { announce } from '@/lib/announce'
import { AppError, isApiError } from '@/lib/errors'
import { holdDeliverySlot } from './api'
import { trackSlotSelected, trackSlotUnavailable, useCheckoutEcommerce } from './checkout-analytics'
import { useCheckoutStore } from './checkout-store'
import { checkoutKeys, useDeliverySlots } from './queries'

export interface SoldOutNotice {
  slot: DeliverySlot
  alternatives: DeliverySlot[]
  /** 'chosen' = taken as the shopper picked it; 'previous' = their earlier choice is gone. */
  reason: 'chosen' | 'previous'
}

const AlternativesSchema = z.object({ alternatives: z.array(DeliverySlotSchema) })

/**
 * Delivery-time step: which day is shown, holding a chosen time, recovering
 * when a time is booked by someone else, and re-checking the hold before
 * moving on to payment.
 */
export function useDeliveryTimeStep() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const address = useCheckoutStore((s) => s.address)
  const held = useCheckoutStore((s) => s.slot)
  const heldUntil = useCheckoutStore((s) => s.slotHeldUntil)
  const slots = useDeliverySlots(address?.id ?? null)
  const days = useMemo(() => slots.data ?? [], [slots.data])

  const [selectedDate, setSelectedDate] = useState<string | null>(held?.date ?? null)
  const [soldOut, setSoldOut] = useState<SoldOutNotice | null>(null)
  const [needsChoice, setNeedsChoice] = useState(false)
  const commerce = useCheckoutEcommerce()

  const shownDate = selectedDate ?? firstOpenDay(days)?.date ?? days[0]?.date ?? null
  const shownDay = days.find((d) => d.date === shownDate)

  // An earlier choice that's no longer bookable is explained (and treated as not chosen) until the shopper acts.
  const staleHeld = held && slots.data && !findSlot(slots.data, held.id)?.available ? held : null
  const staleId = staleHeld?.id
  useEffect(() => {
    if (staleHeld) trackSlotUnavailable(staleHeld, 'previous_choice_gone')
    // Once per stale slot id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staleId])
  const notice: SoldOutNotice | null =
    soldOut ?? (staleHeld ? { slot: staleHeld, alternatives: nearestAlternatives(days, staleHeld), reason: 'previous' } : null)

  const markSoldOut = (slot: DeliverySlot, error: unknown, reason: SoldOutNotice['reason'], when: 'select' | 'continue' = 'select') => {
    trackSlotUnavailable(slot, reason === 'previous' ? 'previous_choice_gone' : when === 'continue' ? 'taken_before_continue' : 'taken_on_select')
    const parsed = error instanceof AppError ? AlternativesSchema.safeParse(error.details) : null
    const alternatives = parsed?.success ? parsed.data.alternatives : nearestAlternatives(days, slot)
    setSoldOut({ slot, alternatives, reason })
    useCheckoutStore.getState().clearSlot()
    announce(`${slot.label} was just booked by someone else. Choose another time.`)
    void queryClient.invalidateQueries({ queryKey: checkoutKeys.slots(address?.id ?? '') })
  }

  const hold = useMutation({
    mutationFn: (slot: DeliverySlot) => {
      if (!address) throw new AppError('validation', 'No address', { userMessage: 'Add your delivery details first.' })
      return holdDeliverySlot({ slotId: slot.id, addressId: address.id })
    },
    onMutate: () => {
      setSoldOut(null)
      setNeedsChoice(false)
    },
    onSuccess: ({ slot, heldUntil: until }) => {
      useCheckoutStore.getState().holdSlot(slot, until)
      trackSlotSelected(slot, commerce)
      announce(`${slot.label} selected. We'll hold it for 15 minutes.`)
    },
    onError: (error, slot) => {
      if (isApiError(error, 'slot_unavailable')) markSoldOut(slot, error, 'chosen')
    },
  })

  /** Re-checks the held time with the server (renewing the hold) before moving on. */
  const confirm = useMutation({
    mutationFn: async () => {
      const { slot, slotHeldUntil } = useCheckoutStore.getState()
      if (!slot || !address) {
        setNeedsChoice(true)
        throw new AppError('validation', 'No slot chosen', { userMessage: 'Choose a delivery time to continue.' })
      }
      // Renew even when the hold is still active, so availability is checked right before payment.
      const renewed = await holdDeliverySlot({ slotId: slot.id, addressId: address.id }).catch((error: unknown) => {
        if (isApiError(error, 'slot_unavailable')) markSoldOut(slot, error, isHoldActive(slotHeldUntil) ? 'chosen' : 'previous', 'continue')
        throw error
      })
      useCheckoutStore.getState().holdSlot(renewed.slot, renewed.heldUntil)
    },
    onSuccess: () => void navigate(ROUTES.checkoutPayment),
  })

  const choose = (slot: DeliverySlot) => {
    if (slot.available && !hold.isPending) hold.mutate(slot)
  }

  const chooseDate = (date: string) => {
    setSelectedDate(date)
  }

  return {
    address,
    slots,
    days,
    shownDate,
    shownDay,
    chooseDate,
    heldSlotId: staleHeld ? null : (held?.id ?? null),
    heldUntil,
    holdingSlotId: hold.isPending ? (hold.variables?.id ?? null) : null,
    choose,
    soldOut: notice,
    dismissSoldOut: () => {
      setSoldOut(null)
      if (staleHeld) useCheckoutStore.getState().clearSlot()
    },
    needsChoice,
    holdError: hold.isError && !isApiError(hold.error, 'slot_unavailable') ? hold.error : null,
    confirm,
  }
}
