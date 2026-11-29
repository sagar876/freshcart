import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Figma "Skeleton": a subtle pulsing block. Decorative — wrap groups in SkeletonGroup. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn('animate-pulse rounded-md bg-surface-subtle motion-reduce:animate-none', className)}
      {...props}
    />
  )
}

/** Lines of text placeholder; the last line is shorter, like real copy. */
export function SkeletonText({ lines = 2, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3.5 rounded-sm', i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}

interface SkeletonGroupProps {
  /** Announced once to screen readers, e.g. "Loading products". */
  label: string
  className?: string
  children: ReactNode
}

/** Marks a region as loading for assistive tech while skeletons show. */
export function SkeletonGroup({ label, className, children }: SkeletonGroupProps) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}
