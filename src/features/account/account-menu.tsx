import { LogOut, ReceiptText, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'
import { useSessionStore } from './session-store'
import { useSignOut } from './use-sign-out'

const triggerClass =
  'inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-icon transition-colors transition-fast hover:bg-surface-subtle focus-ring lg:h-control-md lg:w-auto lg:gap-2 lg:px-3 lg:text-button lg:text-fg-primary'

/**
 * Header account entry. Signed out: a link to Your orders (which offers sign-in).
 * Signed in: a menu with Your orders and Sign out.
 */
export function AccountMenu({ className }: { className?: string }) {
  const customer = useSessionStore((s) => s.customer)
  const signOut = useSignOut()
  const navigate = useNavigate()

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

  const firstName = customer.name.split(' ')[0]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`Account, signed in as ${customer.name}`} className={cn(triggerClass, className)}>
        <UserRound aria-hidden="true" className="size-icon-lg lg:size-icon-md" />
        <span aria-hidden="true" className="hidden lg:inline">
          {firstName}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuLabel className="truncate">Signed in as {customer.email}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => void navigate(ROUTES.orders)}>
          <ReceiptText aria-hidden="true" /> Your orders
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
