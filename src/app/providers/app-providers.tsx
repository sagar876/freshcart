import { QueryClientProvider } from '@tanstack/react-query'
import { Direction } from 'radix-ui'
import { useState, type ReactNode } from 'react'
import { Announcer } from '@/components/shared/announcer'
import { AppErrorBoundary } from '@/components/shared/app-error-boundary'
import { Toaster } from '@/components/ui/toast'
import { useApplyPreferences } from '@/features/preferences/use-apply-preferences'
import { createQueryClient } from './query-client'

/** Composes app-wide providers. Zustand stores need no provider. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)
  // Theme and direction on <html>; Radix menus and popovers follow the same direction.
  const direction = useApplyPreferences()

  return (
    <AppErrorBoundary>
      <Direction.Provider dir={direction}>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster />
          <Announcer />
        </QueryClientProvider>
      </Direction.Provider>
    </AppErrorBoundary>
  )
}
