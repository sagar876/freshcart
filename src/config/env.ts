import { z } from 'zod'

/**
 * Centralised, validated environment configuration.
 * Read env through `env` only — never `import.meta.env` directly (the mock
 * API's own VITE_MOCK_* knobs are read inside infrastructure/mock-api) — so a
 * misconfigured deployment fails fast at startup with a clear message.
 */
const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true')

const optionalId = (pattern: RegExp, example: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .refine((v) => v === undefined || pattern.test(v), `must look like ${example}`)

const envSchema = z.object({
  VITE_APP_NAME: z.string().min(1).default('FreshCart'),
  VITE_APP_ENV: z.enum(['prototype', 'staging', 'production']).default('prototype'),
  // Absolute URL, or a path like "/api" resolved against the current origin (same-origin mock API on any domain).
  VITE_API_BASE_URL: z
    .string()
    .trim()
    .min(1)
    .refine((v) => v.startsWith('/') || URL.canParse(v), 'must be an absolute URL or a path starting with /')
    .transform((v) => (v.startsWith('/') ? `${window.location.origin}${v}` : v).replace(/\/+$/, '')),
  VITE_ENABLE_MOCK_API: booleanString,
  VITE_GA4_MEASUREMENT_ID: optionalId(/^G-[A-Z0-9]{4,}$/, 'G-XXXXXXXXXX'),
  VITE_CLARITY_PROJECT_ID: optionalId(/^[a-z0-9]{6,20}$/, 'a Clarity project id (lowercase letters and digits)'),
  VITE_ANALYTICS_DEBUG: booleanString,
  VITE_ANALYTICS_REQUIRE_CONSENT: booleanString,
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`)
}

export const env = {
  appName: parsed.data.VITE_APP_NAME,
  appEnv: parsed.data.VITE_APP_ENV,
  apiBaseUrl: parsed.data.VITE_API_BASE_URL,
  enableMockApi: parsed.data.VITE_ENABLE_MOCK_API,
  analytics: {
    ga4MeasurementId: parsed.data.VITE_GA4_MEASUREMENT_ID,
    clarityProjectId: parsed.data.VITE_CLARITY_PROJECT_ID,
    /** Print sanitised events to the console (and enable GA4 DebugView). */
    debug: parsed.data.VITE_ANALYTICS_DEBUG,
    /** true: nothing runs until the shopper accepts the banner. false: on by default, opt-out via "Privacy choices". */
    requireConsent: parsed.data.VITE_ANALYTICS_REQUIRE_CONSENT,
  },
  isDev: import.meta.env.DEV,
} as const
