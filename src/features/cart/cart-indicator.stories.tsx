import type { Meta, StoryObj } from '@storybook/react-vite'
import { CartIndicator } from './cart-indicator'

const meta = {
  title: 'Shell/Cart indicator',
  component: CartIndicator,
  args: { itemCount: 3 },
} satisfies Meta<typeof CartIndicator>

export default meta
type Story = StoryObj<typeof meta>

export const WithItems: Story = {}
export const Empty: Story = { args: { itemCount: 0 } }
export const Overflow: Story = { args: { itemCount: 128 } }
export const Desktop: Story = { globals: { viewport: { value: 'laptop' } } }
