import { useEffect, useRef } from 'react'
import { CircleAlert } from 'lucide-react'

export interface SummaryError {
  fieldId: string
  label: string
  message: string
}

/**
 * Lists what needs fixing after a failed submit, each linked to its field.
 * Receives focus so screen-reader users hear the problems straight away.
 */
export function ErrorSummary({ errors, submitCount }: { errors: SummaryError[]; submitCount: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (submitCount > 0 && errors.length > 0) ref.current?.focus()
    // Only when a new submit fails, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitCount])

  if (errors.length === 0) return null
  const count = errors.length === 1 ? '1 thing needs fixing' : `${errors.length} things need fixing`

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="flex gap-3 rounded-md border border-error-border bg-error-bg p-4 focus-ring"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-icon-md shrink-0 text-error-fg" />
      <div className="flex flex-col gap-1">
        <h2 id="error-summary-title" className="text-h3 text-fg-primary">
          {count}
        </h2>
        <ul className="flex flex-col">
          {errors.map((e) => (
            <li key={e.fieldId}>
              <a
                href={`#${e.fieldId}`}
                onClick={(event) => {
                  event.preventDefault()
                  document.getElementById(e.fieldId)?.focus()
                }}
                className="inline-flex min-h-touch items-center text-body-sm text-fg-primary underline underline-offset-2 focus-ring"
              >
                {e.label}: {e.message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
