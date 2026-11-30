import { LogIn, LogOut, ReceiptText, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ROUTES } from '@/config/routes'
import type { Customer } from '@/domain/models'
import { usePreferencesStore, type Direction, type ThemePreference } from '@/features/preferences/preferences-store'
import { cn } from '@/lib/utils'
import { SignInDialog } from './sign-in-dialog'
import { useSignOut } from './use-sign-out'

/**
 * Header account and settings menu, for guests and signed-in customers, on every page:
 * Your orders, Theme, Layout direction, and Sign in / Sign out.
 */
export default function AccountMenuContent({ customer, className, triggerClass }: { customer: Customer | null; className?: string | undefined; triggerClass: string }) {
  const signOut = useSignOut()
  const navigate = useNavigate()
  const theme = usePreferencesStore((s) => s.theme)
  const direction = usePreferencesStore((s) => s.direction)
  const setTheme = usePreferencesStore((s) => s.setTheme)
  const setDirection = usePreferencesStore((s) => s.setDirection)
  const [signingIn, setSigningIn] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={customer ? `Account and settings, signed in as ${customer.name}` : 'Account and settings'}
          className={cn(triggerClass, className)}
        >
          <UserRound aria-hidden="true" className="size-icon-lg lg:size-icon-md" />
          <span aria-hidden="true" className="hidden lg:inline">
            {customer ? customer.name.split(' ')[0] : 'Account'}
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-64">
          {customer ? <DropdownMenuLabel className="truncate">Signed in as {customer.email}</DropdownMenuLabel> : null}
          <DropdownMenuItem onSelect={() => void navigate(ROUTES.orders)}>
            <ReceiptText aria-hidden="true" /> Your orders
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as ThemePreference)}>
            <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Layout</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={direction} onValueChange={(v) => setDirection(v as Direction)}>
            <DropdownMenuRadioItem value="ltr">Left to right</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="rtl">Right to left</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          {customer ? (
            <DropdownMenuItem onSelect={signOut}>
              <LogOut aria-hidden="true" /> Sign out
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setSigningIn(true)}>
              <LogIn aria-hidden="true" className="rtl:-scale-x-100" /> Sign in
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {customer ? null : <SignInDialog open={signingIn} onOpenChange={setSigningIn} />}
    </>
  )
}
