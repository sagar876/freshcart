import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, within } from 'storybook/test'
import { Container } from '@/components/layout/container'
import { AutoGrid } from '@/components/layout/stack'
import { Skeleton, SkeletonGroup, SkeletonText } from '@/components/ui/skeleton'
import { useLocationStore } from '@/features/location/location-store'
import { AppHeader } from './app-header'

const meta = {
  title: 'Shell/App header',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  args: { cartItemCount: 3 },
  beforeEach: () => {
    useLocationStore.setState({ selectedAddressId: 'addr-home' })
  },
} satisfies Meta<typeof AppHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const EmptyCart: Story = { args: { cartItemCount: 0 } }
export const NoLocationYet: Story = {
  beforeEach: () => {
    useLocationStore.setState({ selectedAddressId: null })
  },
}
export const SmallPhone: Story = { globals: { viewport: { value: 'phoneSmall' } } }
export const Tablet: Story = { globals: { viewport: { value: 'tablet' } } }
export const Laptop: Story = { globals: { viewport: { value: 'laptop' } } }

/** Choosing a location updates the header and returns focus to the trigger. */
export const ChangeLocation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: /change delivery location/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Choose a delivery location' })
    await within(dialog).findAllByRole('radio')
    await userEvent.click(within(dialog).getByRole('radio', { name: /work/i }))
    await expect(canvas.getByRole('button', { name: /change delivery location/i })).toHaveTextContent('Work')
  },
}

/** Header + main container as they appear in the app, with loading content. */
export const InShell: Story = {
  render: (args) => (
    <div className="min-h-dvh">
      <AppHeader {...args} />
      <main className="py-4 md:py-6">
        <Container>
          <SkeletonGroup label="Loading products">
            <AutoGrid min="xs" gap={3}>
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="flex flex-col gap-3 rounded-md border border-line-subtle bg-surface p-3">
                  <Skeleton className="aspect-square w-full" />
                  <SkeletonText lines={2} />
                  <Skeleton className="h-control-md w-full" />
                </div>
              ))}
            </AutoGrid>
          </SkeletonGroup>
        </Container>
      </main>
    </div>
  ),
}
