import { QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Announcer } from '@/components/shared/announcer'
import { AppErrorBoundary } from '@/components/shared/app-error-boundary'
import { Toaster } from '@/components/ui/toast'
import { createQueryClient } from './query-client'

/** Composes app-wide providers. Zustand stores need no provider. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
        <Announcer />
      </QueryClientProvider>
    </AppErrorBoundary>
  )
}
