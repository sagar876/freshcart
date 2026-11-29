import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import type { Product } from '@/domain/models'
import { ProductCard } from './product-card'

const bananas: Product = {
  id: 'fru-banana',
  sku: 'FC-FRU-0001',
  name: 'Robusta Bananas',
  brand: 'FreshCart Farms',
  description: 'Sweet, creamy bananas from Ecuador.',
  categoryId: 'fruits',
  image: { src: '/images/products/bananas.webp', alt: 'A single ripe yellow banana' },
  unit: '1 kg',
  price: 695,
  mrp: 750,
  discountPercent: 7,
  stock: 120,
  inventoryStatus: 'in_stock',
  maxOrderQuantity: 10,
  badges: ['bestseller'],
}

const meta = {
  title: 'Products/Product card',
  component: ProductCard,
  decorators: [(Story) => <div className="w-44 sm:w-52"><Story /></div>],
  args: {
    product: bananas,
    quantity: 0,
    canAdd: true,
    max: 10,
    limitMessage: null,
    onAdd: fn(),
    onIncrement: fn(),
    onDecrement: fn(),
  },
} satisfies Meta<typeof ProductCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const InCart: Story = { args: { quantity: 2 } }
export const LowStockAtLimit: Story = {
  args: {
    product: { ...bananas, stock: 4, inventoryStatus: 'low_stock', maxOrderQuantity: 4, badges: [] },
    quantity: 4,
    max: 4,
    limitMessage: 'Only 4 available',
  },
}
export const OutOfStock: Story = {
  args: { product: { ...bananas, stock: 0, inventoryStatus: 'out_of_stock', maxOrderQuantity: 0 }, canAdd: false, max: 0 },
}
export const NoDiscount: Story = { args: { product: { ...bananas, mrp: 695, discountPercent: 0, badges: ['organic'] } } }
