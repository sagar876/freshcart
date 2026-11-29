import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import type { SearchNavigationState } from '@/features/search/search-entry'

/**
 * After in-app navigation, move focus to the new page's main heading so
 * keyboard and screen-reader users start at the top of the new content
 * (instead of staying on a link that no longer exists). Lazy pages may render
 * a moment later, so it waits briefly for the heading to appear.
 */
export function RouteFocus() {
  const { pathname, state } = useLocation()
  const first = useRef(true)
  // Typing in the header search opens results; focus must stay in the search box.
  const keepFocus = (state as Partial<SearchNavigationState> | null)?.fromSearchInput === true

  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    if (keepFocus) return undefined
    let frame = 0
    const deadline = performance.now() + 1500
    const tryFocus = () => {
      const heading = document.querySelector<HTMLElement>('#main h1')
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: false })
        return
      }
      if (performance.now() < deadline) frame = requestAnimationFrame(tryFocus)
    }
    frame = requestAnimationFrame(tryFocus)
    return () => cancelAnimationFrame(frame)
    // Only on a change of page; keepFocus is read for that change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return null
}
