import type { ReactNode } from 'react'

/** Responsive product grid: 2 columns at 320px, growing to 6 on wide screens. */
export function ProductGrid({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-6">{children}</ul>
  )
}
