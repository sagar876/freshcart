import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Figma "Badge": short factual status label. Highlight (citrus) is for helpful
 * facts only — never fake urgency. Text carries the meaning.
 */
const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption whitespace-nowrap [&_svg]:size-icon-sm',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-subtle text-fg-secondary',
        brand: 'bg-surface-selected text-fg-brand',
        success: 'bg-success-bg text-success-fg',
        warning: 'bg-warning-bg text-warning-fg',
        error: 'bg-error-bg text-error-fg',
        info: 'bg-info-bg text-info-fg',
        highlight: 'bg-accent text-fg-primary',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
)

export function Badge({ className, tone, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props} />
}
