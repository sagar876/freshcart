import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { useFormFieldControl } from './form-field'

/**
 * Native <select> styled like Input (48px, 16px text). Native keeps the
 * platform picker on phones, which is the fastest choice for short lists.
 */
export function NativeSelect({ className, id, children, ...props }: ComponentProps<'select'>) {
  const field = useFormFieldControl()
  const invalid = field?.invalid ?? false
  return (
    <div className="relative">
      <select
        id={id ?? field?.id}
        aria-invalid={invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cn(
          'h-control-md w-full cursor-pointer appearance-none rounded-md border border-line bg-surface pr-11 pl-4 text-body-lg text-fg-primary transition-colors transition-fast',
          'focus-visible:border-line-focus focus-visible:shadow-[inset_0_0_0_1px_var(--fc-color-border-focus)] focus-visible:outline-none',
          'aria-invalid:border-error-border aria-invalid:shadow-[inset_0_0_0_1px_var(--fc-color-status-error-border)]',
          'disabled:cursor-not-allowed disabled:border-line-subtle disabled:bg-surface-subtle disabled:text-fg-disabled',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-icon-md -translate-y-1/2 text-icon-muted" />
    </div>
  )
}
