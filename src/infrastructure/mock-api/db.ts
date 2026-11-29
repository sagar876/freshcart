import type { Address, Order, PaymentResult } from '@/domain/models'
import type { Fils } from '@/domain/money'
import { PRODUCT_SEEDS } from './data/products'

/** The mock "server's" mutable state, persisted to localStorage so it survives reloads. */
export interface MockDbState {
  stock: Record<string, number>
  priceOverrides: Record<string, Fils>
  orders: Record<string, Order>
  /** Payment results by idempotency key, and payment id → key. */
  payments: Record<string, PaymentResult>
  paymentIds: Record<string, string>
  /** Order idempotency key → order id. */
  orderKeys: Record<string, string>
  orderSequence: number
  /** Addresses created at checkout: saved ones join the address book, one-off ones are only used for orders. */
  addresses: Record<string, Address & { saved: boolean }>
  /** Delivery slots booked by other shoppers (mock), and holds by slot id → ISO expiry. */
  takenSlots: string[]
  holds: Record<string, string>
}

const STORAGE_KEY = 'freshcart.mock-db.v3'

function seedState(): MockDbState {
  return {
    stock: Object.fromEntries(PRODUCT_SEEDS.map((p) => [p.id, p.stock])),
    priceOverrides: {},
    orders: {},
    payments: {},
    paymentIds: {},
    orderKeys: {},
    orderSequence: 0,
    addresses: {},
    takenSlots: [],
    holds: {},
  }
}

export class MockDb {
  private state: MockDbState
  private readonly storage: Storage

  constructor(storage: Storage, reset: boolean) {
    this.storage = storage
    this.state = reset ? seedState() : this.load()
    if (reset) this.save()
  }

  get data(): Readonly<MockDbState> {
    return this.state
  }

  update(mutate: (state: MockDbState) => void): void {
    mutate(this.state)
    this.save()
  }

  reset(): void {
    this.state = seedState()
    this.save()
  }

  private load(): MockDbState {
    try {
      const raw = this.storage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MockDbState>
        const seed = seedState()
        return { ...seed, ...parsed, stock: { ...seed.stock, ...parsed.stock } }
      }
    } catch {
      // Corrupt mock state: start from the seed.
    }
    return seedState()
  }

  private save(): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state))
  }
}
