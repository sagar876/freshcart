import type { DeliverySlot } from '@/domain/models'

const DUBAI = 'Asia/Dubai'

/** "2:32 pm" in Dubai time. */
export function formatDubaiTime(iso: string): string {
  return new Intl.DateTimeFormat('en-AE', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: DUBAI })
    .format(new Date(iso))
    .toLowerCase()
}

/** Parts of a YYYY-MM-DD calendar date for the day chips ("Sun", "29", "Sunday 29 November"). */
export function dayParts(date: string) {
  const d = new Date(`${date}T00:00:00Z`)
  const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-AE', { ...options, timeZone: 'UTC' }).format(d)
  return {
    weekdayShort: fmt({ weekday: 'short' }),
    dayOfMonth: fmt({ day: 'numeric' }),
    full: fmt({ weekday: 'long', day: 'numeric', month: 'long' }),
  }
}

/** "Sunday, 29 November · 2 pm – 4 pm" */
export function slotText(slot: DeliverySlot): string {
  const day = dayParts(slot.date).full
  return slot.kind === 'express' ? `${day} · Express, 20–30 minutes` : `${day} · ${slot.label}`
}

