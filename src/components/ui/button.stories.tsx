import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChevronRight, Plus } from 'lucide-react'
import { expect, fn, userEvent, within } from 'storybook/test'
import { Link } from 'react-router'
import { Button } from './button'

const meta = {
  title: 'UI/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Add to cart', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    size: { control: 'inline-radio', options: ['md', 'lg', 'icon'] },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Tertiary: Story = { args: { variant: 'tertiary', children: 'Undo' } }
export const Large: Story = { args: { size: 'lg', fullWidth: true, children: 'Proceed to checkout' }, parameters: { layout: 'padded' } }

const variants = ['primary', 'secondary', 'tertiary'] as const
const pseudoClass: Partial<Record<string, string>> = { Hover: 'is-hover', Pressed: 'is-pressed', Focus: 'is-focus' }

/** Every variant × state. Hover/pressed/focus are forced with the pseudo-states addon. */
export const StateMatrix: Story = {
  parameters: {
    layout: 'padded',
    pseudo: { hover: '.is-hover', active: '.is-pressed', focusVisible: '.is-focus' },
  },
  render: () => (
    <div className="grid grid-cols-[auto_repeat(3,max-content)] items-center gap-4 overflow-x-auto">
      <span />
      {variants.map((v) => (
        <span key={v} className="text-caption text-fg-muted capitalize">{v}</span>
      ))}
      {(['Default', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Loading'] as const).map((state) => (
        <div key={state} className="contents">
          <span className="text-caption text-fg-muted">{state}</span>
          {variants.map((v) => (
            <Button
              key={v}
              variant={v}
              className={pseudoClass[state]}
              disabled={state === 'Disabled'}
              loading={state === 'Loading'}
              loadingText="Adding…"
            >
              Add to cart
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
}

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      <Button {...args}>
        <Plus aria-hidden="true" /> Add
      </Button>
      <Button {...args} variant="secondary">
        View cart <ChevronRight aria-hidden="true" />
      </Button>
      <Button {...args} variant="tertiary" size="icon" aria-label="Add bananas to cart">
        <Plus aria-hidden="true" />
      </Button>
    </div>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

/** Loading keeps focus, sets aria-busy and ignores presses. */
export const Loading: Story = {
  args: { loading: true, loadingText: 'Placing order…', children: 'Place order' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Keyboard: Tab focuses, Enter activates. */
export const KeyboardInteraction: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.tab()
    const button = within(canvasElement).getByRole('button')
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="secondary">
      <Link to="/">Continue shopping</Link>
    </Button>
  ),
}
