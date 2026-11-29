import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/app'
import { env } from '@/config/env'
import '@/styles/globals.css'

async function bootstrap() {
  const rootElement = document.getElementById('root')
  if (!rootElement) throw new Error('Root element #root not found')

  if (env.enableMockApi) {
    const { startMockApi } = await import('@/infrastructure/mock-api/browser')
    await startMockApi()
  }

  document.title = env.appName
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
