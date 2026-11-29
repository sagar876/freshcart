import { Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Input } from '@/components/ui/input'
import { ROUTES, searchPath } from '@/config/routes'
import { cn } from '@/lib/utils'

/** How long typing must pause before results update. */
const SEARCH_DEBOUNCE_MS = 300

/** Navigation state marking a URL change made while typing, so focus stays in the search box. */
export interface SearchNavigationState {
  fromSearchInput: true
}

/**
 * Header search: results update as the shopper types (debounced), no Enter needed.
 * The first keystroke opens the results page; later ones replace its URL, so
 * Back returns to where the search started rather than stepping through each letter.
 */
export function SearchEntry({ className }: { className?: string }) {
  const { pathname, search, key } = useLocation()
  const [params] = useSearchParams()
  const onSearchPage = pathname === ROUTES.search
  const urlQuery = onSearchPage ? (params.get('q') ?? '') : ''
  const [query, setQuery] = useState(urlQuery)
  const navigate = useNavigate()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  /** The URL the box last opened while typing; any other navigation (Back/Forward, links) resets the text. */
  const lastOpened = useRef<string | null>(null)
  useEffect(() => {
    if (`${pathname}${search}` !== lastOpened.current) setQuery(urlQuery)
    lastOpened.current = null
    // Once per navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const go = (term: string) => {
    if (term === urlQuery.trim() && onSearchPage) return
    if (!term && !onSearchPage) return
    const state: SearchNavigationState = { fromSearchInput: true }
    // Clearing the search returns to the full shop rather than an empty results page.
    const to = term ? searchPath(term) : ROUTES.home
    lastOpened.current = to
    void navigate(to, { replace: onSearchPage, state })
  }

  useEffect(() => {
    const term = query.trim()
    if (term === urlQuery.trim()) return undefined
    const timer = window.setTimeout(() => go(term), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
    // `go` reads the latest route on each render; re-run only when the text or URL changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, urlQuery])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    go(query.trim())
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search groceries
      </label>
      <Input
        ref={inputRef}
        id={inputId}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder="Search for fruit, milk, bread…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={<Search />}
        className="bg-surface-subtle focus-within:bg-surface [&_input::-webkit-search-cancel-button]:hidden"
        trailing={
          query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
                go('')
              }}
              aria-label="Clear search"
              className="inline-flex size-touch cursor-pointer items-center justify-center rounded-md hover:bg-surface-subtle focus-ring"
            >
              <X aria-hidden="true" className="size-icon-md" />
            </button>
          ) : null
        }
      />
    </form>
  )
}
