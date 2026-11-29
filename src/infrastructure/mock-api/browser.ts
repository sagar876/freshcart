import { setupWorker } from 'msw/browser'
import { MOCK_SCENARIOS, readMockConfig } from './config'
import { MockDb } from './db'
import { createHandlers } from './handlers'

/**
 * Starts the in-browser mock API (Mock Service Worker). The app talks to it
 * with real fetch calls, so swapping in a real backend only means not calling this.
 */
export async function startMockApi(): Promise<void> {
  const config = readMockConfig(window.location, window.sessionStorage)
  const db = new MockDb(window.localStorage, config.reset)
  const worker = setupWorker(...createHandlers(db, config))
  // freshcart-sw.js wraps MSW's worker so only /api/ requests reach it (see that file).
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true, serviceWorker: { url: '/freshcart-sw.js' } })

  // Dev console helpers: __freshcartMock.reset(), .scenarios, .config
  Object.assign(window, {
    __freshcartMock: { config, scenarios: MOCK_SCENARIOS, reset: () => db.reset() },
  })
  if (config.scenario !== 'default') {
    console.info(`[FreshCart mock API] scenario "${config.scenario}": ${MOCK_SCENARIOS[config.scenario]}`)
  }
}
