import type { Meta, StoryObj } from '@storybook/react-vite'
import { priceCart } from '@/domain/pricing/price-cart'
import { BillDetails } from './bill-details'

// Real outputs of the shared pricing function, not hand-written numbers.
const { promoError: _a, ...standard } = priceCart({
  lines: [
    { productId: 'fru-banana', quantity: 2, unitPrice: 695, unitMrp: 750 },
    { productId: 'fru-avocado-hass', quantity: 4, unitPrice: 1295, unitMrp: 1495 },
  ],
})
const { promoError: _b, ...withPromo } = priceCart({
  lines: [{ productId: 'stp-rice-basmati', quantity: 2, unitPrice: 4250, unitMrp: 4995 }],
  promoCode: 'FRESH5',
})

const meta = {
  title: 'Cart/Bill details',
  component: BillDetails,
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-sm rounded-lg border border-line-subtle bg-surface p-4"><Story /></div>],
  args: { breakdown: standard },
} satisfies Meta<typeof BillDetails>

export default meta
type Story = StoryObj<typeof meta>

export const Standard: Story = {}
export const WithPromo: Story = { args: { breakdown: withPromo } }
export const Confirming: Story = { args: { isConfirming: true } }
