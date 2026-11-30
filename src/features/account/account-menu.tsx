import { UserRound } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { cn } from '@/lib/utils'
import { useSessionStore } from './session-store'

const AccountMenuContent = lazy(() => import('./account-menu-content'))

const triggerClass =
  'inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-icon transition-colors transition-fast hover:bg-surface-subtle focus-ring lg:h-control-md lg:w-auto lg:gap-2 lg:px-3 lg:text-button lg:text-fg-primary'

/**
 * Header account and settings button, on every page for everyone. The menu's code
 * loads after first paint; until then an identical-looking placeholder is shown.
 */
export function AccountMenu({ className }: { className?: string }) {
  const customer = useSessionStore((s) => s.customer)
  return (
    <Suspense
      fallback={
        <span aria-hidden="true" className={cn(triggerClass, className)}>
          <UserRound className="size-icon-lg lg:size-icon-md" />
          <span className="hidden lg:inline">{customer ? customer.name.split(' ')[0] : 'Account'}</span>
        </span>
      }
    >
      <AccountMenuContent customer={customer} className={className} triggerClass={triggerClass} />
    </Suspense>
  )
}
