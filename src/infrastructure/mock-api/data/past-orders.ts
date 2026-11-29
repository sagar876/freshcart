import type { Order, OrderLine, PaymentSummary } from '@/domain/models'
import { aed, type Fils } from '@/domain/money'
import { priceCart } from '@/domain/pricing/price-cart'
import { addDays, dubaiInstant, dubaiParts, hourLabel, toDubaiIso } from '../slots'
import { ADDRESS_SEEDS, DEMO_CUSTOMER } from './customer'
import { PRODUCT_SEEDS } from './products'

/**
 * The demo customer's earlier orders, so Order History and "Repeat order" have
 * something realistic to show. Generated relative to today (never stored), from
 * real catalogue products. Some lines are chosen on purpose to exercise repeat
 * ordering: a product now out of stock, one with less stock than was ordered,
 * one whose price has gone up, and one the shop no longer sells.
 */

interface PastLine {
  productId: string
  quantity: number
  /** What it cost then, when different from today's price. */
  paid?: number
}

interface PastOrderSeed {
  daysAgo: number
  /** Delivery window start hour in Dubai, or 'express'. */
  window: number | 'express'
  status: Order['status']
  payment: PaymentSummary
  lines: PastLine[]
  instructions?: string
}

/** No longer in the catalogue — repeating an order that had it must say so. */
const DISCONTINUED: Omit<OrderLine, 'quantity' | 'lineTotal'> = {
  productId: 'bev-juice-pomegranate',
  name: 'Cold-Pressed Pomegranate Juice',
  categoryId: 'beverages',
  brand: 'Oasis Press',
  unit: '1 L',
  image: { src: '/images/products/juice.webp', alt: 'A bottle of red juice' },
  unitPrice: aed(18.5),
}

const VISA: PaymentSummary = { type: 'card', label: 'Visa', brand: 'visa', last4: '4242' }

const SEEDS: readonly PastOrderSeed[] = [
  {
    daysAgo: 3,
    window: 18,
    status: 'confirmed',
    payment: VISA,
    instructions: 'Leave at door',
    lines: [
      { productId: 'fru-banana', quantity: 2, paid: 6.5 },
      { productId: 'dai-milk-full-fat', quantity: 2 },
      { productId: 'dai-eggs-free-range', quantity: 1 },
      { productId: 'bak-khubz', quantity: 2 },
      { productId: 'veg-tomato-vine', quantity: 1 },
      { productId: 'dai-laban', quantity: 2 },
    ],
  },
  {
    daysAgo: 9,
    window: 'express',
    status: 'confirmed',
    payment: { type: 'apple_pay', label: 'Apple Pay' },
    lines: [
      { productId: 'fru-dates-medjool', quantity: 1 },
      { productId: 'fru-strawberry', quantity: 2 },
      { productId: 'veg-spinach-baby', quantity: 5 },
      { productId: 'fru-avocado-hass', quantity: 2, paid: 11.95 },
      { productId: 'bak-sourdough', quantity: 1 },
      { productId: DISCONTINUED.productId, quantity: 1 },
    ],
  },
  {
    daysAgo: 15,
    window: 20,
    status: 'cancelled',
    payment: { type: 'cash_on_delivery', label: 'Cash on delivery' },
    lines: [
      { productId: 'snk-chips-sea-salt', quantity: 2 },
      { productId: 'snk-chocolate-dark', quantity: 3 },
      { productId: 'snk-hummus', quantity: 1 },
    ],
  },
  {
    daysAgo: 26,
    window: 10,
    status: 'confirmed',
    payment: VISA,
    lines: [
      { productId: 'dai-cheddar-mature', quantity: 1 },
      { productId: 'dai-butter-unsalted', quantity: 2 },
      { productId: 'bak-croissant', quantity: 1 },
      { productId: 'bak-muffin-blueberry', quantity: 1 },
      { productId: 'veg-carrot', quantity: 1 },
    ],
  },
]

function toLine({ productId, quantity, paid }: PastLine): { line: OrderLine; mrp: Fils } | null {
  if (productId === DISCONTINUED.productId) {
    return { line: { ...DISCONTINUED, quantity, lineTotal: DISCONTINUED.unitPrice * quantity }, mrp: DISCONTINUED.unitPrice }
  }
  const p = PRODUCT_SEEDS.find((s) => s.id === productId)
  if (!p) return null
  const unitPrice = paid === undefined ? p.price : aed(paid)
  return {
    line: {
      productId,
      name: p.name,
      categoryId: p.categoryId,
      brand: p.brand,
      unit: p.unit,
      image: { src: `/images/products/${p.imageKey}.webp`, alt: p.imageAlt },
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    },
    mrp: Math.max(p.mrp, unitPrice),
  }
}

export function pastOrders(customerId: string, now: Date): Order[] {
  if (customerId !== DEMO_CUSTOMER.id) return []
  const address = ADDRESS_SEEDS[0]
  if (!address) return []
  const today = dubaiParts(now).date

  return SEEDS.map((seed, index) => {
    const date = addDays(today, -seed.daysAgo)
    const priced = seed.lines.map(toLine).filter((l) => l !== null)
    const lines = priced.map((p) => p.line)
    const breakdown = priceCart({ lines: priced.map((p) => ({ productId: p.line.productId, quantity: p.line.quantity, unitPrice: p.line.unitPrice, unitMrp: p.mrp })) })
    const { promoError: _ignored, ...cleanBreakdown } = breakdown
    const express = seed.window === 'express'
    const start = express ? dubaiInstant(date, 11, 5) : dubaiInstant(date, seed.window as number)
    const end = new Date(start.getTime() + (express ? 30 : 120) * 60_000)
    const placed = new Date(start.getTime() - (express ? 25 : 5 * 60) * 60_000)
    return {
      id: `ord-history-${index + 1}`,
      number: `FC-${date.slice(5).replace('-', '')}-${String(310 + index * 37).padStart(4, '0')}`,
      status: seed.status,
      createdAt: placed.toISOString(),
      lines,
      breakdown: cleanBreakdown,
      contact: { name: DEMO_CUSTOMER.name, email: DEMO_CUSTOMER.email, phone: DEMO_CUSTOMER.phone },
      address,
      instructions: seed.instructions ?? '',
      slot: {
        id: express ? `express-${date}` : `slot-${date}-${seed.window}`,
        kind: express ? 'express' : 'scheduled',
        start: toDubaiIso(start),
        end: toDubaiIso(end),
        date,
        label: express ? 'Express · 20–30 min' : `${hourLabel(seed.window as number)} – ${hourLabel((seed.window as number) + 2)}`,
        available: false,
      },
      payment: seed.payment,
      customerId,
    } satisfies Order
  })
}
