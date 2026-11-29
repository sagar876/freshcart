import { LogOut, ReceiptText, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ROUTES } from '@/config/routes'
import type { Customer } from '@/domain/models'
import { cn } from '@/lib/utils'
import { useSignOut } from './use-sign-out'

/** Signed-in account menu (Your orders, Sign out). Loaded only for signed-in customers. */
export default function SignedInAccountMenu({ customer, className, triggerClass }: { customer: Customer; className?: string | undefined; triggerClass: string }) {
  const signOut = useSignOut()
  const navigate = useNavigate()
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
