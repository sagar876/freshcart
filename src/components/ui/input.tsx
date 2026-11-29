import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useFormFieldControl } from './form-field'

type InputProps = ComponentProps<'input'> & {
  /** Decorative icon before the value (e.g. Search). */
  leadingIcon?: ReactNode
  /** Interactive or decorative content after the value (e.g. a clear button). */
  trailing?: ReactNode
  /** Marks the input invalid when it is used outside a FormField. */
  invalid?: boolean
}

/**
 * Figma "Input": 48px box, 16px text (prevents iOS zoom), 1px border.
 * Focused = 2px focus border, Error = 2px error border, Disabled = subtle fill.
 * Wrap in FormField for a label; ids and aria wiring are picked up automatically.
 */
export function Input({ className, leadingIcon, trailing, invalid, disabled, id, ...props }: InputProps) {
  const field = useFormFieldControl()
  const isInvalid = invalid ?? field?.invalid ?? false

  return (
    <div
      data-slot="input"
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        'flex h-control-md w-full items-center gap-2 rounded-md border border-line bg-surface pr-3 pl-4 transition-colors transition-fast',
        'focus-within:border-line-focus focus-within:shadow-[inset_0_0_0_1px_var(--fc-color-border-focus)]',
        'data-invalid:border-error-border data-invalid:shadow-[inset_0_0_0_1px_var(--fc-color-status-error-border)]',
        'data-disabled:border-line-subtle data-disabled:bg-surface-subtle',
        leadingIcon ? 'pl-3' : null,
        className,
      )}
    >
      {leadingIcon ? (
        <span aria-hidden="true" className="flex text-icon-muted [&_svg]:size-icon-md">
          {leadingIcon}
        </span>
      ) : null}
      <input
        id={id ?? field?.id}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.describedBy}
        aria-required={field?.required && !props.required ? true : undefined}
        className={cn(
          'h-full min-w-0 flex-1 bg-transparent text-body-lg text-fg-primary outline-none placeholder:text-fg-muted',
          'disabled:cursor-not-allowed disabled:text-fg-disabled disabled:placeholder:text-fg-disabled',
        )}
        {...props}
      />
      {trailing ? <span className="-mr-2 flex items-center text-icon-muted">{trailing}</span> : null}
    </div>
  )
}

export type { InputProps }
