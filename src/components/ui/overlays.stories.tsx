import type { Meta, StoryObj } from '@storybook/react-vite'
import { Info, MoreVertical, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import { Button } from './button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './dialog'
import { Drawer, DrawerContent, DrawerTrigger } from './drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

const meta = {
  title: 'UI/Overlays',
  parameters: { layout: 'centered' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const billRows = [
  ['Item total', 'AED 412.00'],
  ['Delivery fee', 'AED 15.00'],
  ['Service fee', 'AED 5.00'],
] as const

function BillBreakdown() {
  return (
    <dl className="flex flex-col gap-3 text-body-sm">
      {billRows.map(([k, v]) => (
        <div key={k} className="flex justify-between">
          <dt className="text-fg-secondary">{k}</dt>
          <dd className="text-price">{v}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t border-line-subtle pt-3">
        <dt className="text-h3">To pay</dt>
        <dd className="text-price-lg">AED 432.00</dd>
      </div>
    </dl>
  )
}

/** Bottom sheet below 600px, modal from 600px — resize the viewport to compare. */
export const ResponsiveDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">View bill details</Button>
      </DialogTrigger>
      <DialogContent
        title="Bill details"
        footer={
          <DialogClose asChild>
            <Button size="lg" fullWidth>Done</Button>
          </DialogClose>
        }
      >
        <BillBreakdown />
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'View bill details' })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Bill details' })
    await expect(dialog).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const ModalDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary">Remove item</Button>
      </DialogTrigger>
      <DialogContent
        presentation="modal"
        title="Remove bananas?"
        description="You can add them back from the shop at any time."
        footer={
          <>
            <DialogClose asChild><Button>Remove</Button></DialogClose>
            <DialogClose asChild><Button variant="secondary">Keep</Button></DialogClose>
          </>
        }
      >
        {null}
      </DialogContent>
    </Dialog>
  ),
}

export const BottomSheet: Story = {
  parameters: { viewport: { value: 'phone' } },
  render: () => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="secondary">Open sheet</Button>
      </DialogTrigger>
      <DialogContent presentation="sheet" title="Bill details">
        <BillBreakdown />
      </DialogContent>
    </Dialog>
  ),
}

export const Drawers: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      {(['left', 'right', 'bottom'] as const).map((side) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant="secondary" className="capitalize">{side} drawer</Button>
          </DrawerTrigger>
          <DrawerContent side={side} title="Filters" description="Narrow down what you see.">
            <ul className="flex flex-col gap-2 text-body-lg">
              {['Organic', 'On offer', 'Under AED 20', 'Bestsellers'].map((f) => (
                <li key={f}>
                  <label className="flex min-h-touch cursor-pointer items-center gap-3">
                    <input type="checkbox" className="size-5 accent-(--fc-color-action-primary)" /> {f}
                  </label>
                </li>
              ))}
            </ul>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
}

export const Dropdown: Story = {
  render: function DropdownStory() {
    const [sort, setSort] = useState('relevance')
    return (
      <div className="flex gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">Sort by</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Sort products</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="relevance">Relevance</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="price-asc">Price: low to high</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="price-desc">Price: high to low</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="discount">Discount</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="tertiary" size="icon" aria-label="Address actions">
              <MoreVertical aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem><Pencil aria-hidden="true" /> Edit address</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-error-fg"><Trash2 aria-hidden="true" /> Delete</DropdownMenuItem>
            <DropdownMenuItem disabled>Set as default</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Sort by' }))
    const menu = await screen.findByRole('menu')
    await expect(menu).toBeVisible()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  },
}

export const TooltipOnFocus: Story = {
  name: 'Tooltip',
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="tertiary" size="icon" aria-label="About handling fee">
          <Info aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Covers packing and keeping chilled items cold.</TooltipContent>
    </Tooltip>
  ),
  play: async () => {
    await userEvent.tab()
    await expect(await screen.findByRole('tooltip')).toHaveTextContent('Covers packing')
  },
}
