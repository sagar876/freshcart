/**
 * Mock API behaviour. Defaults come from env (VITE_MOCK_*); a scenario can be
 * chosen per browser tab with `?mock=<scenario>` (remembered for the session),
 * and `?mock=default` clears it. `?mock-reset` restores the seed inventory.
 */
export const MOCK_SCENARIOS = {
  default: 'Normal behaviour with the configured latency and error rate.',
  slow: 'Every request takes about 3 seconds.',
  offline: 'Every request fails with a network error.',
  flaky: 'About 1 in 4 requests fails with a 503, in a repeatable order.',
  'server-error-once': 'The first attempt of every order or payment request fails with a 500.',
  'stock-drift': 'After the first cart quote, the first item in the cart sells out and the second drops to 1 left.',
  'price-change': 'After the first cart quote, the first item in the cart goes up by 10%.',
  'payment-declined': 'The first payment attempt is declined; retrying succeeds.',
  'slot-taken': 'The first delivery time you choose is booked by someone else a moment before you.',
} as const

export type MockScenario = keyof typeof MOCK_SCENARIOS

export interface MockConfig {
  scenario: MockScenario
  latencyMs: number
  errorRate: number
  seed: number
  /** Fixed "now" for repeatable delivery slots, from `?mock-now=2026-12-01T09:00:00+04:00`. */
  now: Date | null
  reset: boolean
}

const SCENARIO_KEY = 'freshcart.mock-scenario'

function isScenario(value: string | null): value is MockScenario {
  return value !== null && Object.prototype.hasOwnProperty.call(MOCK_SCENARIOS, value)
}

function numberFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return value !== undefined && value !== '' && Number.isFinite(parsed) ? parsed : fallback
}

export function readMockConfig(location: Location, storage: Storage): MockConfig {
  const params = new URLSearchParams(location.search)
  const requested = params.get('mock')
  if (isScenario(requested)) storage.setItem(SCENARIO_KEY, requested)
  const stored = storage.getItem(SCENARIO_KEY)
  const scenario: MockScenario = isScenario(stored) ? stored : 'default'

  const nowParam = params.get('mock-now')
  const now = nowParam && !Number.isNaN(Date.parse(nowParam)) ? new Date(nowParam) : null

  return {
    scenario,
    latencyMs: scenario === 'slow' ? 3000 : numberFromEnv(import.meta.env.VITE_MOCK_LATENCY_MS, 400),
    errorRate: scenario === 'flaky' ? 0.25 : Math.min(1, Math.max(0, numberFromEnv(import.meta.env.VITE_MOCK_ERROR_RATE, 0))),
    seed: numberFromEnv(import.meta.env.VITE_MOCK_SEED, 20261129),
    now,
    reset: params.has('mock-reset'),
  }
}

/** mulberry32: tiny seeded PRNG, so "random" latency and failures repeat exactly. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** FNV-1a string hash, for stable per-entity decisions (e.g. which slots are full). */
export function hashString(value: string): number {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619)
  return h >>> 0
}
