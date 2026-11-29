import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/app'
import { env } from '@/config/env'
import { registerMockApiStartup } from '@/services/api/mock-ready'
import '@/styles/globals.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root not found')

// The mock API starts once the page has loaded, so it never competes with the first paint
// (the shop renders from a catalogue snapshot meanwhile). API requests wait for it.
if (env.enableMockApi) {
  registerMockApiStartup(
    new Promise<void>((resolve) => {
      const start = () => resolve(import('@/infrastructure/mock-api/browser').then(({ startMockApi }) => startMockApi()))
      if (document.readyState === 'complete') start()
      else window.addEventListener('load', start, { once: true })
    }),
  )
}

document.title = env.appName
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
