/**
 * FreshCart's service worker: the Mock Service Worker script, limited to the mock API.
 *
 * MSW intercepts every request a page makes and re-sends the ones it doesn't
 * mock. That re-sending can fail (page loads, third-party scripts such as
 * analytics), so this listener runs first and stops every request that isn't
 * a same-origin `/api/` call from reaching MSW. The browser then handles it
 * normally, as if no service worker were installed.
 */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  const isMockApi = url.origin === self.location.origin && url.pathname.startsWith('/api/')
  if (!isMockApi) event.stopImmediatePropagation()
})

importScripts('/mockServiceWorker.js')
