import { Search, X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Input } from '@/components/ui/input'
import { searchPath } from '@/config/routes'
import { cn } from '@/lib/utils'

/** Header search entry point: a labelled search landmark that opens results for the query. */
export function SearchEntry({ className }: { className?: string }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const inputId = useId()

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = query.trim()
    if (trimmed) void navigate(searchPath(trimmed))
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search groceries
      </label>
      <Input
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
              onClick={() => setQuery('')}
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
