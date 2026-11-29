import type {
  Address,
  CartIssue,
  CartQuote,
  CartQuoteRequest,
  CreateAddressRequest,
  CreateOrderRequest,
  DeliverySlot,
  Order,
  PaymentRequest,
  PaymentResult,
  PaymentSummary,
  Product,
} from '@/domain/models'
import { priceCart } from '@/domain/pricing/price-cart'
import { isDeliverable } from '@/domain/rules/delivery-zone'
import { findProduct } from './catalog'
import { ADDRESS_SEEDS, DECLINING_METHODS, DEMO_CUSTOMER, PAYMENT_METHOD_SEEDS } from './data/customer'
import { pastOrders } from './data/past-orders'
import type { MockDb } from './db'
import { MockApiError } from './errors'
import { redeemToken, type ProviderOutcome } from './payment-provider'
import { dubaiParts, findSlot, generateSlots, HOLD_MINUTES } from './slots'

interface ResolvedLine {
  productId: string
  quantity: number
  product: Product | null
}

function resolveLines(lines: readonly { productId: string; quantity: number }[], db: MockDb): ResolvedLine[] {
  return lines.map((l) => ({ ...l, product: findProduct(l.productId, db) }))
}

/** Prices a cart the way checkout will: unavailable lines are excluded, quantities capped to stock. */
export function quoteCart(request: CartQuoteRequest, db: MockDb): CartQuote {
  const issues: CartIssue[] = []
  const resolved = resolveLines(request.lines, db)
  const pricingLines = []

  for (const [index, line] of resolved.entries()) {
    const { product } = line
    if (!product) {
      issues.push({ type: 'unavailable', productId: line.productId })
      continue
    }
    if (product.inventoryStatus === 'out_of_stock') {
      issues.push({ type: 'out_of_stock', productId: product.id })
      continue
    }
    const quantity = Math.min(line.quantity, product.maxOrderQuantity)
    if (quantity < line.quantity) {
      issues.push({ type: 'quantity_reduced', productId: product.id, requested: line.quantity, available: quantity })
    }
    const expected = request.lines[index]?.expectedUnitPrice
    if (expected !== undefined && expected !== product.price) {
      issues.push({ type: 'price_changed', productId: product.id, previousPrice: expected, currentPrice: product.price })
    }
    pricingLines.push({ productId: product.id, quantity, unitPrice: product.price, unitMrp: product.mrp })
  }

  const { promoError, ...breakdown } = priceCart({ lines: pricingLines, promoCode: request.promoCode })
  if (promoError && !promoError.ok) issues.push({ type: 'promo_invalid', code: promoError.code, reason: promoError.reason })

  return {
    breakdown,
    availability: resolved.map(({ productId, product }) => ({
      productId,
      inventoryStatus: product?.inventoryStatus ?? 'out_of_stock',
      maxOrderQuantity: product?.maxOrderQuantity ?? 0,
      price: product?.price ?? 0,
      mrp: product?.mrp ?? 0,
      available: product !== null,
    })),
    issues,
  }
}

/** Throws 409 insufficient_stock if any line can't be fulfilled in full right now. */
function assertStock(lines: readonly { productId: string; quantity: number }[], db: MockDb): void {
  const shortfalls = resolveLines(lines, db)
    .filter((l) => !l.product || l.product.stock < l.quantity)
    .map((l) => ({ productId: l.productId, requested: l.quantity, available: l.product?.maxOrderQuantity ?? 0 }))
  if (shortfalls.length) {
    throw new MockApiError(409, 'insufficient_stock', 'Some items are no longer available in the quantity you chose.', { shortfalls })
  }
}

function decrementStock(lines: readonly { productId: string; quantity: number }[], db: MockDb): void {
  db.update((s) => {
    for (const l of lines) s.stock[l.productId] = Math.max(0, (s.stock[l.productId] ?? 0) - l.quantity)
  })
}

export function createOrder(request: CreateOrderRequest, db: MockDb, now: Date, seed: number): Order {
  // Idempotency: a repeated submit returns the order it already created.
  const existingId = db.data.orderKeys[request.idempotencyKey]
  const existing = existingId ? db.data.orders[existingId] : undefined
  if (existing) return existing

  const address = findAddress(request.addressId, db)
  if (!address) throw new MockApiError(404, 'not_found', 'That address no longer exists.')
  if (!address.deliverable) throw new MockApiError(422, 'address_not_deliverable', `We don't deliver to ${address.area} yet.`)

  const slot = findSlot(request.slotId, now, seed, db.data.takenSlots)
  if (!slot || !slot.available) {
    throw new MockApiError(409, 'slot_unavailable', 'That delivery time is no longer available. Please choose another.')
  }

  assertStock(request.lines, db)

  const quote = quoteCart({ lines: request.lines, promoCode: request.promoCode }, db)
  const promoIssue = quote.issues.find((i) => i.type === 'promo_invalid')
  if (promoIssue) throw new MockApiError(422, 'promo_invalid', promoIssue.reason)
  if (quote.breakdown.total !== request.expectedTotal) {
    throw new MockApiError(409, 'price_changed', 'Your total has changed. Please review it before paying.', {
      breakdown: quote.breakdown,
      issues: quote.issues,
    })
  }

  const cashOnDelivery = request.paymentType === 'cash_on_delivery'
  const sequence = db.data.orderSequence + 1
  const id = `ord-${now.getTime().toString(36)}-${sequence}`
  const order: Order = {
    id,
    number: `FC-${dubaiParts(now).date.slice(5).replace('-', '')}-${String(sequence).padStart(4, '0')}`,
    status: cashOnDelivery ? 'confirmed' : 'pending_payment',
    createdAt: now.toISOString(),
    lines: request.lines.map((l) => {
      const product = findProduct(l.productId, db) as Product
      return {
        productId: product.id,
        name: product.name,
        categoryId: product.categoryId,
        brand: product.brand,
        unit: product.unit,
        image: product.image,
        quantity: l.quantity,
        unitPrice: product.price,
        lineTotal: product.price * l.quantity,
      }
    }),
    breakdown: quote.breakdown,
    contact: request.contact,
    address,
    instructions: request.instructions,
    slot,
    payment: cashOnDelivery ? { type: 'cash_on_delivery', label: 'Cash on delivery' } : null,
    ...(request.customerId ? { customerId: request.customerId } : {}),
  }

  db.update((s) => {
    s.orderSequence = sequence
    s.orders[id] = order
    s.orderKeys[request.idempotencyKey] = id
  })
  // Cash on delivery needs no payment step, so stock and the delivery time are committed now.
  if (cashOnDelivery) commitOrder(order, db)
  return order
}

export function getOrder(orderId: string, db: MockDb, now: Date = new Date()): Order {
  const order = db.data.orders[orderId] ?? pastOrders(DEMO_CUSTOMER.id, now).find((o) => o.id === orderId)
  if (!order) throw new MockApiError(404, 'not_found', 'Order not found.')
  return order
}

/** A customer's orders, newest first: their earlier (seeded) orders plus any placed in this demo. */
export function listOrders(customerId: string, db: MockDb, now: Date): Order[] {
  const placed = Object.values(db.data.orders).filter((o) => o.customerId === customerId)
  return [...placed, ...pastOrders(customerId, now)].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function payableOrder(orderId: string, db: MockDb): Order {
  const order = getOrder(orderId, db)
  if (order.status === 'confirmed') throw new MockApiError(409, 'order_not_payable', 'This order has already been paid.')
  return order
}

export interface PaymentOptions {
  /** payment-declined scenario: decline the first attempt. */
  forceDecline: boolean
}

/**
 * Deterministic payment: the same idempotency key always returns the same
 * result (no double charge). Outcomes come from the mock provider's test
 * cards and the saved methods (Mastercard •• 0002 and Amex •• 0069 decline).
 * Returns `slow: true` when the response should be delayed past the client's timeout.
 */
export function payOrder(request: PaymentRequest, db: MockDb, options: PaymentOptions): { result: PaymentResult; slow: boolean } {
  const previous = db.data.payments[request.idempotencyKey]
  if (previous) return { result: previous, slow: false }

  const order = payableOrder(request.orderId, db)
  assertStock(order.lines, db)

  let summary: PaymentSummary
  let outcome: ProviderOutcome
  const { instrument } = request
  if (instrument.type === 'saved_card') {
    const method = PAYMENT_METHOD_SEEDS.find((m) => m.id === instrument.paymentMethodId)
    if (!method || method.type !== 'card') throw new MockApiError(404, 'not_found', 'That saved card is no longer available.')
    summary = { type: 'card', label: method.label, brand: method.brand, last4: method.last4 }
    const reason = DECLINING_METHODS[method.id]
    outcome = reason ? { kind: 'decline', reason } : { kind: 'succeed' }
  } else {
    const record = redeemToken(instrument.token)
    summary =
      instrument.type === 'apple_pay'
        ? { type: 'apple_pay', label: 'Apple Pay' }
        : { type: 'card', label: brandLabel(record.brand), brand: record.brand, last4: record.last4 }
    outcome = record.outcome
  }
  if (options.forceDecline && outcome.kind === 'succeed') outcome = { kind: 'decline', reason: 'card_declined' }

  const paymentId = `pay-${request.idempotencyKey.slice(0, 12)}`
  const withPayment: Order = { ...order, payment: summary }
  let result: PaymentResult
  switch (outcome.kind) {
    case 'decline':
      result = { status: 'declined', paymentId, reason: outcome.reason, order: { ...order, payment: null } }
      break
    case 'verify':
      result = { status: 'requires_action', paymentId, order: withPayment }
      break
    case 'succeed':
    case 'slow':
      result = { status: 'succeeded', paymentId, order: { ...withPayment, status: 'confirmed' } }
      break
  }

  if (result.status === 'succeeded') commitOrder(order, db)
  db.update((s) => {
    s.orders[order.id] = result.order
    s.payments[request.idempotencyKey] = result
    s.paymentIds[paymentId] = request.idempotencyKey
  })
  return { result, slow: outcome.kind === 'slow' }
}

/** Status check after a timeout or lost connection: what happened to this payment attempt? */
export function getPayment(idempotencyKey: string, db: MockDb): PaymentResult {
  const result = db.data.payments[idempotencyKey]
  if (!result) throw new MockApiError(404, 'not_found', 'No payment was made with this attempt.')
  return result
}

/** Simulated bank verification (3-D Secure): approve completes the payment, cancel leaves the order unpaid. */
export function confirmPayment(paymentId: string, approved: boolean, db: MockDb): PaymentResult {
  const key = db.data.paymentIds[paymentId]
  const pending = key ? db.data.payments[key] : undefined
  if (!key || !pending) throw new MockApiError(404, 'not_found', 'Payment not found.')
  if (pending.status !== 'requires_action') return pending

  const order = payableOrder(pending.order.id, db)
  let result: PaymentResult
  if (approved) {
    assertStock(order.lines, db)
    commitOrder(order, db)
    result = { status: 'succeeded', paymentId, order: { ...pending.order, status: 'confirmed' } }
  } else {
    result = { status: 'cancelled', paymentId, order: { ...order, payment: null } }
  }
  db.update((s) => {
    s.orders[order.id] = result.order
    s.payments[key] = result
  })
  return result
}

/** A confirmed order takes its stock and its delivery time. */
function commitOrder(order: Order, db: MockDb): void {
  decrementStock(order.lines, db)
  db.update((s) => {
    if (!s.takenSlots.includes(order.slot.id)) s.takenSlots.push(order.slot.id)
  })
}

function brandLabel(brand: PaymentSummary['brand']): string {
  return brand === 'visa' ? 'Visa' : brand === 'mastercard' ? 'Mastercard' : brand === 'amex' ? 'American Express' : 'Card'
}

export function findAddress(addressId: string, db: MockDb): Address | null {
  const created = db.data.addresses[addressId]
  if (created) {
    const { saved: _saved, ...address } = created
    return address
  }
  return ADDRESS_SEEDS.find((a) => a.id === addressId) ?? null
}

/** The address book: seed addresses plus any saved at checkout. */
export function listAddresses(db: MockDb): Address[] {
  const saved = Object.values(db.data.addresses)
    .filter((a) => a.saved)
    .map(({ saved: _saved, ...address }) => address)
  return [...ADDRESS_SEEDS, ...saved]
}

export function createAddress(request: CreateAddressRequest, db: MockDb, now: Date): Address {
  const deliverable = isDeliverable(request.city, request.area)
  const id = `addr-${now.getTime().toString(36)}-${Object.keys(db.data.addresses).length + 1}`
  const address: Address = {
    id,
    label: request.label,
    recipientName: request.recipientName,
    phone: request.phone,
    building: request.building,
    street: request.street,
    area: request.area,
    city: request.city,
    ...(request.landmark ? { landmark: request.landmark } : {}),
    isDefault: false,
    deliverable,
  }
  if (!deliverable) {
    throw new MockApiError(422, 'address_not_deliverable', `We don't deliver to ${request.area}, ${request.city} yet.`)
  }
  db.update((s) => {
    s.addresses[id] = { ...address, saved: request.save }
  })
  return address
}

/**
 * Holds a delivery time for the shopper (renewing an existing hold). Fails with
 * 409 slot_unavailable when it has been booked, offering the nearest open times.
 */
export function holdSlot(
  request: { slotId: string; addressId: string },
  db: MockDb,
  now: Date,
  seed: number,
  options: { takenByOthers: boolean },
): { slot: DeliverySlot; heldUntil: string } {
  const address = findAddress(request.addressId, db)
  if (!address) throw new MockApiError(404, 'not_found', 'That address no longer exists.')
  if (options.takenByOthers) db.update((s) => void s.takenSlots.push(request.slotId))

  const slot = findSlot(request.slotId, now, seed, db.data.takenSlots)
  if (!slot || !slot.available) {
    const alternatives = generateSlots(now, seed, db.data.takenSlots)
      .flatMap((d) => d.slots)
      .filter((s) => s.available && s.kind === 'scheduled')
      .sort((a, b) => Math.abs(Date.parse(a.start) - Date.parse(slot?.start ?? a.start)) - Math.abs(Date.parse(b.start) - Date.parse(slot?.start ?? b.start)))
      .slice(0, 2)
    throw new MockApiError(409, 'slot_unavailable', 'That delivery time was just booked by someone else.', { alternatives })
  }
  const heldUntil = new Date(now.getTime() + HOLD_MINUTES * 60_000).toISOString()
  db.update((s) => {
    s.holds[slot.id] = heldUntil
  })
  return { slot, heldUntil }
}

/** Scenario hooks that change inventory or prices between requests. */
export function applyStockDrift(productIds: readonly string[], db: MockDb): void {
  const [first, second] = productIds
  db.update((s) => {
    if (first) s.stock[first] = 0
    if (second && (s.stock[second] ?? 0) > 1) s.stock[second] = 1
  })
}

export function applyPriceIncrease(productId: string | undefined, db: MockDb): void {
  if (!productId) return
  const product = findProduct(productId, db)
  if (!product) return
  db.update((s) => {
    s.priceOverrides[productId] = Math.round((product.price * 1.1) / 5) * 5
  })
}
