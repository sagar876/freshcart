/**
 * Tiny stand-in for the "tldts" package (about 110 KB gzipped), which MSW's cookie
 * library imports only to find a cookie domain's registrable part. The mock API never
 * sets cookies, so a simple "last two labels" answer is enough. Aliased in vite.config.ts.
 */
export function getDomain(hostname: string): string | null {
  const labels = hostname.toLowerCase().replace(/\.$/, '').split('.').filter(Boolean)
  if (labels.length < 2) return null
  return labels.slice(-2).join('.')
}
