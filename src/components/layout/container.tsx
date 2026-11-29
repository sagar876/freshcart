import type { ComponentProps, ElementType } from 'react'
import { cn } from '@/lib/utils'

type ContainerProps<T extends ElementType> = { as?: T } & Omit<ComponentProps<T>, 'as'>

/**
 * Centred content column: fluid with safe-area-aware page padding, capped at
 * the Figma desktop content width (1128px).
 */
export function Container<T extends ElementType = 'div'>({ as, className, ...props }: ContainerProps<T>) {
  const Component: ElementType = as ?? 'div'
  return <Component className={cn('mx-auto w-full max-w-[calc(var(--container-content)+var(--fc-space-64))] px-page', className)} {...props} />
}
