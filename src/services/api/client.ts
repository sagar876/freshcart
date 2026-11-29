import { z } from 'zod'
import { env } from '@/config/env'
import { AppError } from '@/lib/errors'
import { mockApiReady } from './mock-ready'

type QueryValue = string | number | boolean | readonly string[] | undefined

interface RequestOptions<TSchema extends z.ZodType> extends Omit<RequestInit, 'body'> {
  /** Schema the response body must satisfy; the return type is inferred from it. */
  schema: TSchema
  body?: unknown
  /** Query parameters; undefined values and empty arrays are omitted, arrays are comma-joined. */
  query?: Record<string, QueryValue>
  /** Give up after this long and throw AppError('timeout'). */
  timeoutMs?: number
}

const ApiErrorBodySchema = z.object({
  error: z.object({ code: z.string(), message: z.string(), details: z.unknown().optional() }),
})

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = `${env.apiBaseUrl}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue
    if (Array.isArray(value)) {
      if (value.length) params.set(key, value.join(','))
    } else {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `${url}?${qs}` : url
}

/**
 * Typed HTTP client. Every response is validated against a Zod schema, so API
 * contracts are enforced at runtime as well as compile time, and every failure
 * surfaces as an AppError (with the API's business error code when present).
 */
export async function apiRequest<TSchema extends z.ZodType>(
  path: string,
  { schema, body, query, headers, timeoutMs, signal, ...init }: RequestOptions<TSchema>,
): Promise<z.infer<TSchema>> {
  const timeout = timeoutMs ? AbortSignal.timeout(timeoutMs) : null
  const signals = [signal, timeout].filter((s): s is AbortSignal => Boolean(s))
  await mockApiReady()
  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      signal: signals.length ? AbortSignal.any(signals) : null,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
      body: body === undefined ? null : JSON.stringify(body),
    })
  } catch (cause) {
    if (timeout?.aborted) throw new AppError('timeout', `${init.method ?? 'GET'} ${path} timed out`, { cause })
    throw new AppError('network', 'Network request failed', { cause })
  }

  if (!response.ok) {
    const parsedError = ApiErrorBodySchema.safeParse(await response.json().catch(() => null))
    const apiError = parsedError.success ? parsedError.data.error : undefined
    throw new AppError(response.status === 404 ? 'not_found' : 'http', `${init.method ?? 'GET'} ${path} failed with ${response.status}`, {
      status: response.status,
      apiCode: apiError?.code,
      details: apiError?.details,
      userMessage: apiError?.message,
    })
  }

  const json: unknown = response.status === 204 ? null : await response.json()
  const result = schema.safeParse(json)
  if (!result.success) {
    throw new AppError('validation', `Unexpected response shape from ${path}`, { cause: result.error })
  }
  return result.data
}
