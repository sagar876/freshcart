/**
 * While the in-browser mock API (MSW) starts, the app renders straight away and
 * API requests wait here instead, so nothing is sent before the mock can answer it.
 * With a real backend nothing is registered and requests go out immediately.
 */
let ready: Promise<void> = Promise.resolve()

export function registerMockApiStartup(startup: Promise<void>) {
  // If the mock fails to start, requests still go out and fail normally (shown as errors).
  ready = startup.catch(() => undefined)
}

export function mockApiReady(): Promise<void> {
  return ready
}
