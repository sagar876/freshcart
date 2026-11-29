import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { reportError, toAppError } from '@/lib/errors'

function shouldRetry(failureCount: number, error: unknown): boolean {
  // Business errors (4xx) and contract violations won't fix themselves on retry.
  return toAppError(error).retryable && failureCount < 2
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => reportError(error, { queryKey: query.queryKey }) }),
    mutationCache: new MutationCache({ onError: (error) => reportError(error) }),
    defaultOptions: {
      queries: { staleTime: 60_000, retry: shouldRetry, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })
}
