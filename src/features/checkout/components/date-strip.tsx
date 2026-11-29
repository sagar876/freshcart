import type { DeliverySlotDay } from '@/domain/models'
import { isDayFull, openSlots } from '@/domain/rules/delivery-slots'
import { cn } from '@/lib/utils'
import { dayParts } from '../format'

interface DateStripProps {
  days: readonly DeliverySlotDay[]
  selectedDate: string | null
  onSelect: (date: string) => void
}

/**
 * Figma "Delivery date selector": a scrolling strip of day chips. Full days stay
 * visible (with the word "Full") but can't be chosen. Native radios, so arrow
 * keys move between days.
 */
export function DateStrip({ days, selectedDate, onSelect }: DateStripProps) {
  return (
    <fieldset className="-mx-4 md:mx-0">
      <legend className="sr-only">Delivery day</legend>
      <div className="flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:px-1 [&::-webkit-scrollbar]:hidden">
        {days.map((day) => {
          const full = isDayFull(day)
          const count = openSlots(day).length
          const checked = day.date === selectedDate
          const parts = dayParts(day.date)
          const relative = day.label === 'Today' || day.label === 'Tomorrow' ? day.label : parts.weekdayShort
          return (
            <label
              key={day.date}
              className={cn(
                'relative flex min-h-[4.75rem] w-20 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border px-2 py-2 text-center transition-colors transition-fast',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-line-focus',
                full
                  ? 'cursor-not-allowed border-transparent bg-surface-subtle'
                  : checked
                    ? 'cursor-pointer border-line-selected bg-surface-selected shadow-[inset_0_0_0_1px_var(--fc-color-border-selected)]'
                    : 'cursor-pointer border-line-subtle bg-surface hover:border-line',
              )}
            >
              <input
                type="radio"
                name="delivery-day"
                value={day.date}
                checked={checked}
                disabled={full}
                onChange={() => onSelect(day.date)}
                aria-label={`${parts.full}, ${full ? 'fully booked' : `${count} delivery ${count === 1 ? 'time' : 'times'}`}`}
                className="sr-only"
              />
              <span aria-hidden="true" className={cn('text-caption', full ? 'text-fg-muted' : 'text-fg-secondary')}>
                {relative}
              </span>
              <span aria-hidden="true" className={cn('text-h2', full ? 'text-fg-muted' : checked ? 'text-fg-brand' : 'text-fg-primary')}>
                {parts.dayOfMonth}
              </span>
              <span aria-hidden="true" className={cn('text-caption', checked ? 'text-fg-brand' : 'text-fg-muted')}>
                {full ? 'Full' : 'Open'}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
