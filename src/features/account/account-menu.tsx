import { ReceiptText, UserRound } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'
import { useSessionStore } from './session-store'

const SignedInAccountMenu = lazy(() => import('./account-menu-signed-in'))

const triggerClass =
  'inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-icon transition-colors transition-fast hover:bg-surface-subtle focus-ring lg:h-control-md lg:w-auto lg:gap-2 lg:px-3 lg:text-button lg:text-fg-primary'

/**
 * Header account entry. Signed out: a link to Your orders (which offers sign-in).
 * Signed in: a menu with Your orders and Sign out.
 */
export function AccountMenu({ className }: { className?: string }) {
  const customer = useSessionStore((s) => s.customer)

  if (!customer) {
    return (
      <Link to={ROUTES.orders} aria-label="Your orders" className={cn(triggerClass, className)}>
        <ReceiptText aria-hidden="true" className="size-icon-lg lg:size-icon-md" />
        <span aria-hidden="true" className="hidden lg:inline">
          Orders
        </span>
      </Link>
    )
  }

  return (
    <Suspense fallback={<span aria-hidden="true" className={cn(triggerClass, className)}><UserRound className="size-icon-lg lg:size-icon-md" /></span>}>
      <SignedInAccountMenu customer={customer} className={className} triggerClass={triggerClass} />
    </Suspense>
  )
}
