import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProductImage } from './product-image'

const meta = {
  title: 'Products/Product image',
  component: ProductImage,
  decorators: [(Story) => <div className="w-48"><Story /></div>],
  args: { src: '/images/products/bananas.webp', alt: 'A single ripe yellow banana', categoryId: 'fruits' },
} satisfies Meta<typeof ProductImage>

export default meta
type Story = StoryObj<typeof meta>

export const Photo: Story = {}
/** A missing or broken image falls back to the category icon, keeping its accessible name. */
export const Fallback: Story = { args: { src: '/images/products/does-not-exist.webp', categoryId: 'dairy-eggs', alt: 'Fresh Full Fat Milk' } }
export const NoCategoryFallback: Story = { args: { src: '', categoryId: undefined, alt: 'Product' } }
