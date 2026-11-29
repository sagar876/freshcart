import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, within } from 'storybook/test'
import { QuantityStepper } from './quantity-stepper'

const meta = {
  title: 'UI/Quantity stepper',
  component: QuantityStepper,
  args: { value: 2, max: 10, itemName: 'Robusta Bananas', onIncrement: () => {}, onDecrement: () => {} },
  decorators: [(Story) => <div className="w-44"><Story /></div>],
} satisfies Meta<typeof QuantityStepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** At 1, minus becomes remove (bin). */
export const AtMinimum: Story = { args: { value: 1 } }
export const AtMaximum: Story = { args: { value: 4, max: 4 } }
export const Disabled: Story = { args: { disabled: true } }

export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(1)
    return <QuantityStepper {...args} value={value} max={3} onIncrement={() => setValue((v) => v + 1)} onDecrement={() => setValue((v) => Math.max(1, v - 1))} />
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const plus = canvas.getByRole('button', { name: 'Increase quantity of Robusta Bananas' })
    await userEvent.click(plus)
    await userEvent.click(plus)
    await expect(plus).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Decrease quantity of Robusta Bananas' })).toBeEnabled()
  },
}
