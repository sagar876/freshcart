import { CircleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/errors'

interface ErrorFallbackProps {
  error: unknown
  onRetry?: () => void
}

/** Accessible fallback shown by error boundaries (app-level and route-level). */
export function ErrorFallback({ error, onRetry }: ErrorFallbackProps) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <CircleAlert aria-hidden="true" className="size-12 text-error-fg" />
      <h1 className="text-h1 text-fg-primary">Something went wrong</h1>
      <p className="text-body-lg text-fg-secondary">{getErrorMessage(error)}</p>
      {onRetry ? <Button onClick={onRetry}>Try again</Button> : null}
    </div>
  )
}
