import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ErrorFallback } from '@/components/shared/error-fallback'
import { AppError } from '@/lib/errors'

/** Router-level errorElement: maps loader/render errors and unknown URLs to AppError. */
export function RouteError() {
  const error = useRouteError()
  const appError =
    isRouteErrorResponse(error) && error.status === 404
      ? new AppError('not_found', 'Route not found', { status: 404 })
      : error

  return <ErrorFallback error={appError} onRetry={() => window.location.reload()} />
}
