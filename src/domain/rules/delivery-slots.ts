import type { DeliverySlot, DeliverySlotDay } from '@/domain/models'

/** Bookable times in a day. */
export function openSlots(day: DeliverySlotDay): DeliverySlot[] {
  return day.slots.filter((s) => s.available)
}

export function isDayFull(day: DeliverySlotDay): boolean {
  return openSlots(day).length === 0
}

export function firstOpenDay(days: readonly DeliverySlotDay[]): DeliverySlotDay | undefined {
  return days.find((d) => !isDayFull(d))
}

export function findSlot(days: readonly DeliverySlotDay[], slotId: string): DeliverySlot | undefined {
  for (const day of days) {
    const slot = day.slots.find((s) => s.id === slotId)
    if (slot) return slot
  }
  return undefined
}

/** A hold is usable until it expires (with a small safety margin for the next request). */
export function isHoldActive(heldUntil: string | null, now: Date = new Date(), marginMs = 30_000): boolean {
  return heldUntil !== null && Date.parse(heldUntil) - marginMs > now.getTime()
}

/** Open times closest to a slot that's no longer available — offered as quick alternatives. */
export function nearestAlternatives(days: readonly DeliverySlotDay[], around: Pick<DeliverySlot, 'id' | 'start'>, count = 2): DeliverySlot[] {
  const target = Date.parse(around.start)
  return days
    .flatMap((d) => d.slots)
    .filter((s) => s.available && s.id !== around.id && s.kind === 'scheduled')
    .sort((a, b) => Math.abs(Date.parse(a.start) - target) - Math.abs(Date.parse(b.start) - target))
    .slice(0, count)
}
