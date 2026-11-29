import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Spacing steps from the Figma Dimension collection (4px grid). */
const gap = { 0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4', 6: 'gap-6', 8: 'gap-8', 12: 'gap-12', 16: 'gap-16' } as const

const align = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline' } as const
const justify = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' } as const

const stackVariants = cva('flex flex-col', {
  variants: { gap, align, justify },
  defaultVariants: { gap: 4, align: 'stretch' },
})

/** Vertical flow with consistent spacing. */
export function Stack({ className, gap, align, justify, ...props }: ComponentProps<'div'> & VariantProps<typeof stackVariants>) {
  return <div className={cn(stackVariants({ gap, align, justify }), className)} {...props} />
}

const inlineVariants = cva('flex flex-row', {
  variants: { gap, align, justify, wrap: { true: 'flex-wrap', false: 'flex-nowrap' } },
  defaultVariants: { gap: 2, align: 'center', wrap: true },
})

/** Horizontal row that wraps on narrow screens instead of overflowing. */
export function Inline({ className, gap, align, justify, wrap, ...props }: ComponentProps<'div'> & VariantProps<typeof inlineVariants>) {
  return <div className={cn(inlineVariants({ gap, align, justify, wrap }), className)} {...props} />
}

const gridVariants = cva('grid', {
  variants: {
    gap,
    /** Minimum column width; columns are added as space allows (no breakpoints needed). */
    min: {
      xs: 'grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))]',
      sm: 'grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))]',
      md: 'grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))]',
      lg: 'grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))]',
    },
  },
  defaultVariants: { gap: 4, min: 'sm' },
})

/** Fluid auto-fill grid, e.g. product tiles: 2 columns at 320px, more as the screen widens. */
export function AutoGrid({ className, gap, min, ...props }: ComponentProps<'div'> & VariantProps<typeof gridVariants>) {
  return <div className={cn(gridVariants({ gap, min }), className)} {...props} />
}
