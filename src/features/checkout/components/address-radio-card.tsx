import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { InfoTip } from '@/components/ui/info-tip'
import { cn } from '@/lib/utils'

type AddressRadioCardProps = Omit<ComponentProps<'input'>, 'type' | 'children'> & {
  checked: boolean
  children: ReactNode
  /** Shown under the content when the option can't be chosen. */
  unavailableNote?: string | undefined
  /** Fuller explanation of why it can't be chosen, behind an (i) button and read to screen readers. */
  unavailableReason?: string | undefined
  /** Names the option in the (i) button, e.g. "Office". */
  optionName?: string | undefined
}

/**
 * A native radio styled as a selectable card (Figma "Radio" in a card list).
 * Selected = 2px brand border + tick, never colour alone. Arrow keys move
 * between cards because they share one radio group.
 */
export function AddressRadioCard({
  checked,
  disabled,
  children,
  unavailableNote,
  unavailableReason,
  optionName,
  className,
  id,
  ...inputProps
}: AddressRadioCardProps) {
  const noteId = unavailableNote && id ? `${id}-note` : undefined
  const reasonId = unavailableReason && id ? `${id}-reason` : undefined
  const describedBy = [noteId, reasonId].filter(Boolean).join(' ') || undefined
  const card = (
    <label
      className={cn(
        'relative flex min-h-control-lg items-start gap-3 rounded-md border bg-surface p-4 transition-colors transition-fast',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-line-focus',
        disabled ? 'cursor-not-allowed bg-surface-subtle' : 'cursor-pointer',
        checked ? 'border-line-selected bg-surface-selected shadow-[inset_0_0_0_1px_var(--fc-color-border-selected)]' : 'border-line-subtle',
        !checked && !disabled && 'hover:border-line',
        unavailableReason ? 'pr-14' : className,
      )}
    >
      <input type="radio" id={id} checked={checked} disabled={disabled} aria-describedby={describedBy} className="sr-only" {...inputProps} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {children}
        {unavailableNote ? (
          <span id={noteId} className="mt-1 text-caption text-warning-fg">
            {unavailableNote}
          </span>
        ) : null}
        {reasonId ? (
          <span id={reasonId} className="sr-only">
            {unavailableReason}
          </span>
        ) : null}
      </span>
      {disabled ? null : (
        <span
          aria-hidden="true"
          className={cn('flex size-6 shrink-0 items-center justify-center rounded-full border', checked ? 'border-action bg-action text-fg-inverse' : 'border-line')}
        >
          {checked ? <Check className="size-icon-sm" /> : null}
        </span>
      )}
    </label>
  )
  if (!unavailableReason) return card
  // The (i) button sits beside the card, not inside its <label>, so tapping it never acts on the option.
  return (
    <div className={cn('relative', className)}>
      {card}
      <InfoTip label={`Why can't I choose ${optionName ?? 'this option'}?`} className="absolute top-2 right-2">
        {unavailableReason}
      </InfoTip>
    </div>
  )
}
