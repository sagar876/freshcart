import type { Meta, StoryObj } from '@storybook/react-vite'
import { Search } from 'lucide-react'
import { expect, userEvent, within } from 'storybook/test'
import { FormField } from './form-field'
import { Input } from './input'

const meta = {
  title: 'UI/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <FormField label="Phone number" hint="We'll text you when your order is on its way.">
      <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 98765 43210" />
    </FormField>
  ),
}

export const Focused: Story = {
  render: () => (
    <FormField label="Phone number">
      <Input type="tel" placeholder="e.g. 98765 43210" />
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Phone number')
    await userEvent.click(input)
    await expect(input).toHaveFocus()
  },
}

export const Filled: Story = {
  render: () => (
    <FormField label="Phone number">
      <Input type="tel" defaultValue="98765 43210" />
    </FormField>
  ),
}

export const Error: Story = {
  render: () => (
    <FormField label="Phone number" error="Enter a 10-digit mobile number.">
      <Input type="tel" defaultValue="98765" />
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Phone number')
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription('Enter a 10-digit mobile number.')
  },
}

export const Disabled: Story = {
  render: () => (
    <FormField label="Email">
      <Input type="email" defaultValue="sam@example.com" disabled />
    </FormField>
  ),
}

export const Optional: Story = {
  render: () => (
    <FormField label="Delivery instructions" optional>
      <Input placeholder="e.g. Leave with the security guard" />
    </FormField>
  ),
}

export const WithLeadingIcon: Story = {
  render: () => (
    <FormField label="Search">
      <Input type="search" placeholder="Search for fruit, milk, bread…" leadingIcon={<Search />} />
    </FormField>
  ),
}

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <FormField label="Default"><Input placeholder="Placeholder" /></FormField>
      <FormField label="Filled"><Input defaultValue="12 Elm Road" /></FormField>
      <FormField label="Error" error="This field is required."><Input /></FormField>
      <FormField label="Disabled"><Input defaultValue="Can't edit" disabled /></FormField>
    </div>
  ),
}
