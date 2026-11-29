import type { Product } from '@/domain/models'
import { useProductCartControls } from '@/features/cart/use-product-cart-controls'
import { useProductImpression } from '../use-shop-analytics'
import { ProductCard } from './product-card'

/** ProductCard connected to the cart store (and impression analytics). */
export function ShopProductCard({ product, index, priority }: { product: Product; index: number; priority?: boolean | 'high' }) {
  const controls = useProductCartControls(product)
  const impressionRef = useProductImpression(product, index)
  return (
    <div ref={impressionRef} className="h-full">
      <ProductCard
        product={product}
        quantity={controls.quantity}
        canAdd={controls.canAdd}
        max={controls.max}
        limitMessage={controls.limitMessage}
        onAdd={controls.add}
        onIncrement={controls.increment}
        onDecrement={controls.decrement}
        priority={priority ?? false}
      />
    </div>
  )
}
