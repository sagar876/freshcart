/**
 * Adds a third-party script once the page has finished loading and the browser is idle,
 * so analytics never competes with the page's own content. Calls made before then are
 * queued by each provider's stub (dataLayer / clarity.q) and sent when the script runs.
 */
export function loadScriptLater(src: string) {
  const inject = () => {
    const script = document.createElement('script')
    script.async = true
    script.src = src
    document.head.appendChild(script)
  }
  const whenIdle = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(inject, { timeout: 4000 })
    else setTimeout(inject, 1500)
  }
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}
