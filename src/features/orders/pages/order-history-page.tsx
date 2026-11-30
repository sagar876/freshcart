import { ReceiptText, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton'
import { ROUTES } from '@/config/routes'
import { useSessionStore } from '@/features/account/session-store'
import { SignInPrompt } from '@/features/account/sign-in-dialog'
import { useSignOut } from '@/features/account/use-sign-out'
import { getErrorMessage } from '@/lib/errors'
import { useDocumentTitle } from '@/lib/use-document-title'
import { OrderCard } from '../components/order-card'
import { useOrderHistory } from '../queries'
import { useRepeatOrder } from '../repeat-order'

/** Order history for signed-in customers, with Repeat order on every order. */
export function OrderHistoryPage() {
  useDocumentTitle('Your orders')
  const customer = useSessionStore((s) => s.customer)
  const signOut = useSignOut()
  const orders = useOrderHistory(customer?.id ?? null)
  const { repeat, pendingId } = useRepeatOrder()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 pb-12">
      <header className="flex flex-col gap-1">
        <h1 className="text-h1 text-fg-primary md:text-display">Your orders</h1>
        <p className="text-body-sm text-fg-secondary md:text-body-lg">See what you ordered and add it to your cart again in one tap.</p>
      </header>

      {!customer ? (
        <SignInPrompt title="Sign in to see your orders" description="Your past orders and Repeat order are available when you're signed in." />
      ) : (
        <>
          <div className="flex items-center gap-2 text-body-sm text-fg-secondary">
            <UserRound aria-hidden="true" className="size-icon-md text-icon-muted" />
            <span className="min-w-0 flex-1 truncate">Signed in as {customer.email}</span>
            <Button variant="tertiary" className="-me-3" onClick={signOut}>
              Sign out
            </Button>
          </div>

          {orders.isPending ? (
            <SkeletonGroup label="Loading your orders" className="flex flex-col gap-4">
              <Skeleton className="h-56 w-full" />
              <Skeleton className="h-56 w-full" />
            </SkeletonGroup>
          ) : orders.isError ? (
            <Alert
              tone="error"
              title="We couldn't load your orders"
              action={
                <Button variant="secondary" onClick={() => void orders.refetch()}>
                  Try again
                </Button>
              }
            >
              {getErrorMessage(orders.error)}
            </Alert>
          ) : orders.data.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-line-subtle bg-surface px-6 py-12 text-center">
              <ReceiptText aria-hidden="true" className="size-12 text-icon-muted" />
              <h2 className="text-h2 text-fg-primary">No orders yet</h2>
              <p className="max-w-sm text-body-sm text-fg-secondary">When you place an order, it appears here so you can check it or order the same things again.</p>
              <Button asChild>
                <Link to={ROUTES.home}>Start shopping</Link>
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {orders.data.map((order) => (
                <li key={order.id}>
                  <OrderCard order={order} onRepeat={(o) => void repeat(o)} repeating={pendingId === order.id} busy={pendingId !== null} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
