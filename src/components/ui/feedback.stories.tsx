import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check } from 'lucide-react'
import { Alert } from './alert'
import { Badge } from './badge'
import { Button } from './button'
import { Skeleton, SkeletonGroup, SkeletonText } from './skeleton'
import { Spinner } from './spinner'
import { notify } from './toast'

const meta = {
  title: 'UI/Feedback',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Toasts: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onClick={() => notify({ message: 'Bananas removed from your cart', action: { label: 'Undo', onClick: () => notify({ message: 'Bananas are back in your cart', tone: 'success' }) } })}
      >
        Neutral with undo
      </Button>
      <Button variant="secondary" onClick={() => notify({ message: 'Address saved', tone: 'success' })}>
        Success
      </Button>
      <Button variant="secondary" onClick={() => notify({ message: "Couldn't update quantity. Try again.", tone: 'error' })}>
        Error
      </Button>
    </div>
  ),
}

export const Alerts: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-4">
      <Alert tone="info" title="Delivery slots are filling up">Evening slots today have limited availability.</Alert>
      <Alert tone="success" title="Free delivery unlocked">Your order qualifies for free delivery.</Alert>
      <Alert tone="warning" title="2 items changed price">Review your cart before checkout.</Alert>
      <Alert
        tone="error"
        title="Payment declined"
        action={<Button variant="tertiary" className="-ml-3">Try another method</Button>}
      >
        Your bank declined the payment. You haven't been charged.
      </Alert>
      <Alert tone="info" onDismiss={() => {}}>You're offline. Showing saved results.</Alert>
    </div>
  ),
}

export const Badges: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Out of stock</Badge>
      <Badge tone="brand"><Check aria-hidden="true" /> Your usual</Badge>
      <Badge tone="highlight">Cheapest</Badge>
      <Badge tone="success">In stock</Badge>
      <Badge tone="warning">Only 2 left</Badge>
      <Badge tone="error">Unavailable</Badge>
      <Badge tone="info">New</Badge>
    </div>
  ),
}

export const Spinners: Story = {
  render: () => (
    <div className="flex items-center gap-6 text-fg-brand">
      <Spinner label="Loading" />
      <Spinner size="md" label="Loading" />
    </div>
  ),
}

/** Skeletons are decorative; SkeletonGroup announces the loading state once. */
export const Skeletons: Story = {
  render: () => (
    <SkeletonGroup label="Loading products" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10rem),1fr))] gap-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-md border border-line-subtle bg-surface p-3">
          <Skeleton className="aspect-square w-full" />
          <SkeletonText lines={2} />
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-14" />
            <Skeleton className="h-control-md w-20" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  ),
}
