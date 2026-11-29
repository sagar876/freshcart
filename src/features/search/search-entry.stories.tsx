import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { SearchEntry } from './search-entry'

const meta = {
  title: 'Shell/Search entry',
  component: SearchEntry,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SearchEntry>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Typing reveals a 44px clear button; clearing empties the field. */
export const TypeAndClear: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox', { name: 'Search groceries' })
    await userEvent.type(input, 'mango')
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
    await expect(input).toHaveValue('')
  },
}
