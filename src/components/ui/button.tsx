import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps, MouseEvent } from 'react'
import { cn } from '@/lib/utils'
import { Spinner } from './spinner'

/**
 * Figma "Button": Primary (the one main action), Secondary (alternatives),
 * Tertiary (low-emphasis inline actions). Medium 48px, Large 56px (bottom bar),
 * Icon 44px. States: hover, pressed (:active), focus ring, disabled, loading.
 */
const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-button whitespace-nowrap select-none',
    'transition-colors transition-fast focus-ring',
    'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
    "[&_svg:not([class*='size-'])]:size-icon-md [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-action text-fg-inverse hover:bg-action-hover active:bg-action-pressed',
          'disabled:bg-action-disabled disabled:text-fg-disabled',
        ],
        secondary: [
          'border border-line-selected bg-action-secondary text-fg-brand',
          'hover:bg-action-secondary-hover active:border-2 active:bg-surface-selected',
          'disabled:border-line-subtle disabled:bg-action-disabled disabled:text-fg-disabled',
        ],
        tertiary: [
          'bg-transparent text-fg-brand hover:bg-surface-subtle active:bg-surface-selected',
          'disabled:bg-transparent disabled:text-fg-disabled',
        ],
      },
      size: {
        md: 'h-control-md px-5',
        lg: 'h-control-lg px-6',
        icon: 'size-touch',
      },
      fullWidth: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a router Link) with button styling. */
    asChild?: boolean
    /** Shows a spinner, sets aria-busy and ignores further presses. */
    loading?: boolean
    /** Replaces the label while loading, e.g. "Placing order…". */
    loadingText?: string
  }

function Button({
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  loading = false,
  loadingText,
  disabled,
  children,
  onClick,
  type,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, fullWidth }), className)

  if (asChild) {
    return <Slot.Root data-slot="button" className={classes} {...props}>{children}</Slot.Root>
  }

  // A loading button stays focusable (aria-disabled, not disabled) so focus isn't lost mid-action.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <button
      data-slot="button"
      type={type ?? 'button'}
      className={classes}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...props}
    >
      {loading ? (
        <>
          <Spinner />
          {size === 'icon' ? null : (loadingText ?? children)}
        </>
      ) : (
        children
      )}
    </button>
  )
}

export { Button, buttonVariants, type ButtonProps }
