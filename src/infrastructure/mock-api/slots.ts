import type { DeliverySlot, DeliverySlotDay } from '@/domain/models'
import { hashString } from './config'

/** Dubai is UTC+4 all year (no daylight saving). */
const DUBAI_OFFSET_MINUTES = 4 * 60
const WINDOW_HOURS = [8, 10, 12, 14, 16, 18, 20] as const
const DAYS_AHEAD = 7
/** Demo: the 5th day is fully booked, so the "no times left" state is always visible. */
const FULLY_BOOKED_DAY_OFFSET = 4
/** How long a chosen time is held for the shopper. */
export const HOLD_MINUTES = 15
/** A scheduled window must start at least this long from now. */
const LEAD_TIME_MINUTES = 60
const EXPRESS = { opensHour: 8, closesHour: 22, minMinutes: 20, maxMinutes: 30 }

interface DubaiParts {
  date: string
  hour: number
  minute: number
}

export function dubaiParts(instant: Date): DubaiParts {
  const shifted = new Date(instant.getTime() + DUBAI_OFFSET_MINUTES * 60_000)
  return {
    date: shifted.toISOString().slice(0, 10),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  }
}

export function dubaiInstant(date: string, hour: number, minute = 0): Date {
  return new Date(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+04:00`)
}

export function toDubaiIso(instant: Date): string {
  const p = dubaiParts(instant)
  return `${p.date}T${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}:00+04:00`
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function hourLabel(hour: number): string {
  const h = hour % 12 === 0 ? 12 : hour % 12
  return `${h} ${hour < 12 ? 'am' : 'pm'}`
}

function dayLabel(date: string, offset: number): string {
  if (offset === 0) return 'Today'
  if (offset === 1) return 'Tomorrow'
  return new Intl.DateTimeFormat('en-AE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  )
}

/**
 * Express delivery (when open) plus 2-hour windows for today and the next two
 * days. Roughly 1 in 5 windows is fully booked, chosen by a stable hash so the
 * same slot is always full for the same seed.
 */
export function generateSlots(now: Date, seed: number, taken: readonly string[] = []): DeliverySlotDay[] {
  const today = dubaiParts(now)
  const earliest = now.getTime() + LEAD_TIME_MINUTES * 60_000
  const days: DeliverySlotDay[] = []

  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const date = addDays(today.date, offset)
    const slots: DeliverySlot[] = []

    if (offset === 0 && today.hour >= EXPRESS.opensHour && today.hour < EXPRESS.closesHour) {
      slots.push({
        id: `express-${date}`,
        kind: 'express',
        start: toDubaiIso(new Date(now.getTime() + EXPRESS.minMinutes * 60_000)),
        end: toDubaiIso(new Date(now.getTime() + EXPRESS.maxMinutes * 60_000)),
        date,
        label: `Express · ${EXPRESS.minMinutes}–${EXPRESS.maxMinutes} min`,
        available: true,
      })
    }

    for (const hour of WINDOW_HOURS) {
      const start = dubaiInstant(date, hour)
      if (start.getTime() < earliest) continue
      const id = `slot-${date}-${hour}`
      slots.push({
        id,
        kind: 'scheduled',
        start: toDubaiIso(start),
        end: toDubaiIso(dubaiInstant(date, hour + 2)),
        date,
        label: `${hourLabel(hour)} – ${hourLabel(hour + 2)}`,
        available: offset !== FULLY_BOOKED_DAY_OFFSET && !taken.includes(id) && hashString(`${id}:${seed}`) % 5 !== 0,
      })
    }

    // Days with no times left are still listed, so shoppers see why they can't pick them.
    days.push({ date, label: dayLabel(date, offset), slots })
  }
  return days
}

export function findSlot(slotId: string, now: Date, seed: number, taken: readonly string[] = []): DeliverySlot | null {
  for (const day of generateSlots(now, seed, taken)) {
    const slot = day.slots.find((s) => s.id === slotId)
    if (slot) return slot
  }
  return null
}
