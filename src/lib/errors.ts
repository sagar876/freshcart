/**
 * Centralised error model. Anything thrown in the app (network failures,
 * API errors, validation errors, bugs) is normalised to an AppError via
 * `toAppError` so UI and logging handle a single shape.
 */
export type AppErrorCode = 'network' | 'timeout' | 'http' | 'validation' | 'not_found' | 'unknown'

interface AppErrorOptions {
  status?: number | undefined
  cause?: unknown
  /** Machine-readable code from the API body, e.g. "insufficient_stock". */
  apiCode?: string | undefined
  /** Structured details from the API body (e.g. stock shortfalls, a new price breakdown). */
  details?: unknown
  /** Message safe to show shoppers, when the API provides one. */
  userMessage?: string | undefined
}

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly status: number | undefined
  readonly apiCode: string | undefined
  readonly details: unknown
  readonly userMessage: string | undefined

  constructor(code: AppErrorCode, message: string, options: AppErrorOptions = {}) {
    super(message, { cause: options.cause })
    this.name = 'AppError'
    this.code = code
    this.status = options.status
    this.apiCode = options.apiCode
    this.details = options.details
    this.userMessage = options.userMessage
  }

  /** Retrying could help (network blips, 5xx); 4xx business errors won't change on retry. */
  get retryable(): boolean {
    return this.code === 'network' || this.code === 'timeout' || (this.status !== undefined && this.status >= 500)
  }
}

export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error
  if (error instanceof Error) return new AppError('unknown', error.message, { cause: error })
  return new AppError('unknown', 'Something went wrong.', { cause: error })
}

/** True when the error is a specific API business error, e.g. isApiError(e, 'price_changed'). */
export function isApiError(error: unknown, apiCode: string): error is AppError {
  return error instanceof AppError && error.apiCode === apiCode
}

/** User-facing copy; never surface raw technical messages to shoppers. */
export function getErrorMessage(error: unknown): string {
  const appError = toAppError(error)
  if (appError.userMessage) return appError.userMessage
  switch (appError.code) {
    case 'network':
      return 'You appear to be offline. Check your connection and try again.'
    case 'timeout':
      return 'This is taking longer than usual. Please try again.'
    case 'not_found':
      return 'We couldn’t find what you were looking for.'
    default:
      return 'Something went wrong. Please try again.'
  }
}

/** Single reporting hook; swap the body for a real monitoring service later. */
export function reportError(error: unknown, context?: Record<string, unknown>): void {
  console.error('[FreshCart]', toAppError(error), context)
}
