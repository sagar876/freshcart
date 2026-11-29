import { Minus, Plus, Trash2 } from 'lucide-react'
import type { Ref } from 'react'
import { cn } from '@/lib/utils'

interface QuantityStepperProps {
  value: number
  /** Highest allowed quantity; the + button disables at this value. */
  max: number
  /** Product name, used in the buttons' accessible names. */
  itemName: string
  onIncrement: () => void
  onDecrement: () => void
  disabled?: boolean
  /** id of text explaining the limit, linked to the + button when at max. */
  limitDescriptionId?: string | undefined
  /** Lets the parent move focus here (e.g. after the Add button is replaced by the stepper). */
  incrementRef?: Ref<HTMLButtonElement>
  className?: string
}

const buttonClass =
  'inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-full text-icon transition-colors transition-fast hover:bg-surface-selected active:bg-surface-subtle focus-ring disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:bg-transparent [&_svg]:size-icon-md'

/**
 * Figma "Quantity selector": 44px buttons in a pill. At quantity 1 the minus
 * becomes a remove (bin) action — removal is undoable, so there's no confirm.
 */
export function QuantityStepper({
  value,
  max,
  itemName,
  onIncrement,
  onDecrement,
  disabled = false,
  limitDescriptionId,
  incrementRef,
  className,
}: QuantityStepperProps) {
  const atMin = value <= 1
  const atMax = value >= max

  return (
    <div
      role="group"
      aria-label={`Quantity of ${itemName}`}
      className={cn(
        'inline-flex h-control-md items-center justify-between rounded-full border border-line-selected bg-surface-selected px-0.5',
        disabled && 'border-line-subtle bg-surface-subtle',
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={disabled}
        aria-label={atMin ? `Remove ${itemName} from cart` : `Decrease quantity of ${itemName}`}
        className={buttonClass}
      >
        {atMin ? <Trash2 aria-hidden="true" /> : <Minus aria-hidden="true" />}
      </button>
      <output aria-live="off" className="min-w-8 text-center text-price text-fg-brand tabular-nums">
        {value}
      </output>
      <button
        ref={incrementRef}
        type="button"
        onClick={onIncrement}
        disabled={disabled || atMax}
        aria-label={`Increase quantity of ${itemName}`}
        aria-describedby={atMax ? limitDescriptionId : undefined}
        className={buttonClass}
      >
        <Plus aria-hidden="true" />
      </button>
    </div>
  )
}
