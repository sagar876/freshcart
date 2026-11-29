import { cva, type VariantProps } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Figma "Alert": an inline, persistent notification tied to a place on the
 * screen (out of delivery area, payment declined, offline). Error alerts use
 * role="alert"; others role="status". Always icon + text, never colour alone.
 */
const alertVariants = cva('flex items-start gap-3 rounded-md border p-4 text-fg-primary', {
  variants: {
    tone: {
      info: 'border-info-border bg-info-bg',
      success: 'border-success-border bg-success-bg',
      warning: 'border-warning-border bg-warning-bg',
      error: 'border-error-border bg-error-bg',
    },
  },
  defaultVariants: { tone: 'info' },
})

const toneIcon = {
  info: <Info aria-hidden="true" className="text-info-fg" />,
  success: <CircleCheck aria-hidden="true" className="text-success-fg" />,
  warning: <TriangleAlert aria-hidden="true" className="text-warning-fg" />,
  error: <CircleAlert aria-hidden="true" className="text-error-fg" />,
}

type AlertProps = VariantProps<typeof alertVariants> & {
  title?: string
  children: ReactNode
  action?: ReactNode
  onDismiss?: () => void
  className?: string
}

export function Alert({ tone = 'info', title, children, action, onDismiss, className }: AlertProps) {
  const resolvedTone = tone ?? 'info'
  return (
    <div role={resolvedTone === 'error' ? 'alert' : 'status'} className={cn(alertVariants({ tone }), className)}>
      <span className="flex pt-0.5 [&_svg]:size-icon-md">{toneIcon[resolvedTone]}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title ? <p className="text-h3">{title}</p> : null}
        <div className="text-body-sm">{children}</div>
        {action ? <div className="mt-1">{action}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="-my-2.5 -mr-2.5 inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-icon hover:bg-surface/60 focus-ring"
        >
          <X aria-hidden="true" className="size-icon-md" />
        </button>
      ) : null}
    </div>
  )
}
