import { Link } from 'react-router'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'

/** FreshCart wordmark (Figma: "FreshCart", Heading/H2, text/brand) linking home. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      to={ROUTES.home}
      className={cn('inline-flex min-h-touch shrink-0 items-center rounded-sm text-h2 text-fg-brand focus-ring', className)}
    >
      FreshCart
      <span className="sr-only">, home</span>
    </Link>
  )
}
