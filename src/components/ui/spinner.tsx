import { cn } from '@/lib/utils'

const sizes = { sm: 'size-icon-md', md: 'size-icon-lg' } as const

interface SpinnerProps {
  size?: keyof typeof sizes
  className?: string
  /** Announced to screen readers. Omit when a parent already announces the busy state. */
  label?: string
}

/** Figma "Spinner": a ring track with a rotating arc in the current text colour. */
export function Spinner({ size = 'sm', className, label }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('inline-block shrink-0', sizes[size], className)}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-full animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
        <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  )
}
