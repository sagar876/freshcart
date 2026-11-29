/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string
  readonly VITE_API_BASE_URL?: string
  readonly VITE_ENABLE_MOCK_API?: string
  readonly VITE_MOCK_LATENCY_MS?: string
  readonly VITE_MOCK_ERROR_RATE?: string
  readonly VITE_MOCK_SEED?: string
  readonly VITE_APP_ENV?: string
  readonly VITE_GA4_MEASUREMENT_ID?: string
  readonly VITE_CLARITY_PROJECT_ID?: string
  readonly VITE_ANALYTICS_DEBUG?: string
  readonly VITE_ANALYTICS_REQUIRE_CONSENT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
