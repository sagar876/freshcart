import { CircleAlert, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import type { DeliverySlot } from '@/domain/models'
import { cn } from '@/lib/utils'
import { formatDubaiTime } from '../format'

export type SlotCardState = 'available' | 'selected' | 'holding' | 'full' | 'sold-out'

interface SlotCardProps {
  slot: DeliverySlot
  state: SlotCardState
  heldUntil: string | null
  onChoose: (slot: DeliverySlot) => void
}

const statusText: Partial<Record<SlotCardState, string>> = {
  full: 'Fully booked',
  holding: 'Holding this time…',
}

/**
 * Figma "Delivery slot card": a native radio styled as a card. Selected shows how
 * long the time is held; full and sold-out times stay visible but can't be chosen.
 */
export function SlotCard({ slot, state, heldUntil, onChoose }: SlotCardProps) {
  const disabled = state === 'full' || state === 'sold-out'
  const checked = state === 'selected' || state === 'holding'
  const statusId = `${slot.id}-status`
  const status =
    state === 'selected' && heldUntil ? `Held until ${formatDubaiTime(heldUntil)}` : state === 'sold-out' ? 'Just booked by someone else' : statusText[state]

  return (
    <label
      className={cn(
        'relative flex min-h-control-lg items-center gap-3 rounded-md border p-4 transition-colors transition-fast',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-line-focus',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        state === 'full' && 'border-transparent bg-surface-subtle',
        state === 'sold-out' && 'border-error-border bg-surface',
        checked && 'border-line-selected bg-surface-selected shadow-[inset_0_0_0_1px_var(--fc-color-border-selected)]',
        state === 'available' && 'border-line-subtle bg-surface hover:border-line',
      )}
    >
      <input
        type="radio"
        name="delivery-slot"
        value={slot.id}
        checked={checked}
        disabled={disabled}
        onChange={() => onChoose(slot)}
        aria-describedby={status ? statusId : undefined}
        className="sr-only"
      />
      {state === 'holding' ? (
        <Spinner size="md" className="text-fg-brand" />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-full border-2',
            checked ? 'border-action' : disabled ? 'border-line-subtle' : 'border-line',
          )}
        >
          {checked ? <span className="size-3 rounded-full bg-action" /> : null}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className={cn('text-h3 tabular-nums', disabled ? 'text-fg-muted' : 'text-fg-primary', state === 'sold-out' && 'line-through')}>
            {slot.kind === 'express' ? 'Express' : slot.label}
          </span>
          {slot.kind === 'express' && !disabled ? (
            <Badge tone="highlight">
              <Zap aria-hidden="true" /> Fastest
            </Badge>
          ) : null}
        </span>
        {slot.kind === 'express' ? <span className="text-body-sm text-fg-secondary">Arrives in 20–30 minutes</span> : null}
        {status ? (
          <span
            id={statusId}
            className={cn('flex items-center gap-1 text-body-sm', state === 'sold-out' ? 'text-error-fg' : state === 'selected' ? 'text-fg-brand' : 'text-fg-muted')}
          >
            {state === 'sold-out' ? <CircleAlert aria-hidden="true" className="size-icon-sm" /> : null}
            {status}
          </span>
        ) : null}
      </span>
    </label>
  )
}
