import { delay, http, HttpResponse, type HttpResponseResolver } from 'msw'
import { z } from 'zod'
import {
  BadgeSchema,
  CartQuoteRequestSchema,
  CreateAddressRequestSchema,
  CategoryIdSchema,
  CardTokenRequestSchema,
  CreateOrderRequestSchema,
  PaymentRequestSchema,
  ProductQuerySchema,
  SortOptionSchema,
} from '@/domain/models'
import { env } from '@/config/env'
import { findProduct, inventoryFor, listCategories, queryProducts } from './catalog'
import {
  applyPriceIncrease,
  applyStockDrift,
  createAddress,
  createOrder,
  findAddress,
  confirmPayment,
  getOrder,
  listOrders,
  getPayment,
  holdSlot,
  listAddresses,
  payOrder,
  quoteCart,
} from './commerce'
import { MockApiError } from './errors'
import { tokenizeApplePay, tokenizeCard } from './payment-provider'
import { createRng, type MockConfig } from './config'
import { DEMO_CUSTOMER, PAYMENT_METHOD_SEEDS } from './data/customer'
import type { MockDb } from './db'
import { generateSlots } from './slots'

const api = (path: string) => `${env.apiBaseUrl}${path}`

/** Longer than the app's payment timeout, to exercise the 'checking your payment' path. */
const SLOW_PAYMENT_MS = 14_000

function errorResponse(status: number, code: string, message: string, details?: unknown) {
  return HttpResponse.json({ error: { code, message, ...(details === undefined ? {} : { details }) } }, { status })
}

const list = (value: string | null) => (value ? value.split(',').map((v) => v.trim()).filter(Boolean) : undefined)
const int = (value: string | null) => (value === null || value === '' ? undefined : Number(value))

export function createHandlers(db: MockDb, config: MockConfig) {
  const rng = createRng(config.seed)
  const attempts = new Map<string, number>()
  const clock = () => {
    // A fixed ?mock-now keeps advancing in real time from that starting point.
    const startedAt = Date.now()
    const base = config.now?.getTime()
    return () => new Date(base === undefined ? Date.now() : base + (Date.now() - startedAt))
  }
  const now = clock()

  const attempt = (name: string) => {
    const n = (attempts.get(name) ?? 0) + 1
    attempts.set(name, n)
    return n
  }

  /** Latency, scenario failures and error mapping shared by every endpoint. */
  const route =
    (name: string, resolver: HttpResponseResolver, options: { mutating?: boolean } = {}): HttpResponseResolver =>
    async (info) => {
      const jitter = 0.7 + rng() * 0.6
      await delay(Math.round(config.latencyMs * (config.scenario === 'slow' ? 1 : jitter)))
      if (config.scenario === 'offline') return HttpResponse.error()
      if (config.errorRate > 0 && rng() < config.errorRate) {
        return errorResponse(503, 'service_unavailable', 'The service is busy. Please try again.')
      }
      if (config.scenario === 'server-error-once' && options.mutating && attempt(`fail:${name}`) === 1) {
        return errorResponse(500, 'server_error', 'Something went wrong on our side. Please try again.')
      }
      try {
        return await resolver(info)
      } catch (error) {
        if (error instanceof MockApiError) return errorResponse(error.status, error.code, error.message, error.details)
        if (error instanceof z.ZodError) return errorResponse(400, 'validation', 'The request was invalid.', z.flattenError(error))
        throw error
      }
    }

  return [
    http.get(
      api('/categories'),
      route('categories', () => HttpResponse.json(listCategories())),
    ),

    http.get(
      api('/products'),
      route('products', ({ request }) => {
        const p = new URL(request.url).searchParams
        const query = ProductQuerySchema.parse({
          q: p.get('q') ?? undefined,
          category: p.get('category') ? CategoryIdSchema.parse(p.get('category')) : undefined,
          brands: list(p.get('brands')),
          badges: list(p.get('badges'))?.map((b) => BadgeSchema.parse(b)),
          inStockOnly: p.get('inStock') === 'true' ? true : undefined,
          minPrice: int(p.get('minPrice')),
          maxPrice: int(p.get('maxPrice')),
          sort: p.get('sort') ? SortOptionSchema.parse(p.get('sort')) : undefined,
          page: int(p.get('page')),
          pageSize: int(p.get('pageSize')),
        })
        return HttpResponse.json(queryProducts(query, db))
      }),
    ),

    http.get(
      api('/products/:id'),
      route('product', ({ params }) => {
        const product = findProduct(String(params['id']), db)
        return product ? HttpResponse.json(product) : errorResponse(404, 'not_found', 'Product not found.')
      }),
    ),

    http.get(
      api('/inventory'),
      route('inventory', ({ request }) => {
        const ids = list(new URL(request.url).searchParams.get('ids')) ?? []
        return HttpResponse.json(inventoryFor(ids, db))
      }),
    ),

    http.post(
      api('/cart/quote'),
      route('quote', async ({ request }) => {
        const body = CartQuoteRequestSchema.parse(await request.json())
        const n = attempt('quote')
        const ids = body.lines.map((l) => l.productId)
        if (n === 2 && config.scenario === 'stock-drift') applyStockDrift(ids, db)
        if (n === 2 && config.scenario === 'price-change') applyPriceIncrease(ids[0], db)
        return HttpResponse.json(quoteCart(body, db))
      }),
    ),

    http.post(
      api('/auth/demo-sign-in'),
      route('sign-in', () => HttpResponse.json(DEMO_CUSTOMER), { mutating: true }),
    ),

    http.get(
      api('/addresses'),
      route('addresses', () => HttpResponse.json(listAddresses(db))),
    ),

    http.post(
      api('/addresses'),
      route(
        'create-address',
        async ({ request }) => {
          const body = CreateAddressRequestSchema.parse(await request.json())
          return HttpResponse.json(createAddress(body, db, now()), { status: 201 })
        },
        { mutating: true },
      ),
    ),

    http.get(
      api('/delivery-slots'),
      route('slots', ({ request }) => {
        const addressId = new URL(request.url).searchParams.get('addressId')
        const address = addressId ? findAddress(addressId, db) : null
        if (!address) return errorResponse(404, 'not_found', 'Address not found.')
        if (!address.deliverable) {
          return errorResponse(422, 'address_not_deliverable', `We don't deliver to ${address.area} yet.`)
        }
        return HttpResponse.json(generateSlots(now(), config.seed, db.data.takenSlots))
      }),
    ),

    http.post(
      api('/delivery-slots/hold'),
      route(
        'hold-slot',
        async ({ request }) => {
          const body = z.object({ slotId: z.string(), addressId: z.string() }).parse(await request.json())
          const takenByOthers = config.scenario === 'slot-taken' && attempt('hold-slot') === 1
          return HttpResponse.json(holdSlot(body, db, now(), config.seed, { takenByOthers }))
        },
        { mutating: true },
      ),
    ),

    http.get(
      api('/payment-methods'),
      route('payment-methods', () => HttpResponse.json(PAYMENT_METHOD_SEEDS)),
    ),

    http.post(
      api('/orders'),
      route(
        'create-order',
        async ({ request }) => {
          const body = CreateOrderRequestSchema.parse(await request.json())
          return HttpResponse.json(createOrder(body, db, now(), config.seed), { status: 201 })
        },
        { mutating: true },
      ),
    ),

    http.get(
      api('/orders'),
      route('orders', ({ request }) => {
        // Demo only: a real API would take the customer from the signed-in session, never from the URL.
        const customerId = new URL(request.url).searchParams.get('customerId')
        if (!customerId) return errorResponse(401, 'unauthorized', 'Sign in to see your orders.')
        return HttpResponse.json(listOrders(customerId, db, now()))
      }),
    ),

    http.get(
      api('/orders/:id'),
      route('order', ({ params }) => HttpResponse.json(getOrder(String(params['id']), db, now()))),
    ),

    http.post(
      api('/payments'),
      route(
        'payment',
        async ({ request }) => {
          const body = PaymentRequestSchema.parse(await request.json())
          const forceDecline = config.scenario === 'payment-declined' && attempt('payment-attempt') === 1
          const { result, slow } = payOrder(body, db, { forceDecline })
          // Slow test card: the payment goes through, but the response arrives after the app stops waiting.
          if (slow) await delay(SLOW_PAYMENT_MS)
          return HttpResponse.json(result)
        },
        { mutating: true },
      ),
    ),

    http.get(
      api('/payments/:idempotencyKey'),
      route('payment-status', ({ params }) => HttpResponse.json(getPayment(String(params['idempotencyKey']), db))),
    ),

    http.post(
      api('/payments/:paymentId/confirm'),
      route(
        'payment-confirm',
        async ({ request, params }) => {
          const { approved } = z.object({ approved: z.boolean() }).parse(await request.json())
          return HttpResponse.json(confirmPayment(String(params['paymentId']), approved, db))
        },
        { mutating: true },
      ),
    ),

    // --- Mock payment provider (a separate service in real life). Card details stop here. ---
    http.post(
      api('/psp/tokens'),
      route('psp-token', async ({ request }) => HttpResponse.json(tokenizeCard(CardTokenRequestSchema.parse(await request.json())))),
    ),

    http.post(
      api('/psp/wallet-tokens'),
      route('psp-wallet-token', () => HttpResponse.json(tokenizeApplePay())),
    ),
  ]
}
