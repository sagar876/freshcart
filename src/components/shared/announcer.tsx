import { useEffect, useState } from 'react'
import { subscribeToAnnouncements } from '@/lib/announce'

/** Mount once (AppProviders). Alternates two live regions so a repeated message is still read out. */
export function Announcer() {
  const [state, setState] = useState<{ slot: 0 | 1; message: string }>({ slot: 1, message: '' })

  useEffect(
    () => subscribeToAnnouncements((message) => setState((prev) => ({ slot: prev.slot === 0 ? 1 : 0, message }))),
    [],
  )

  return (
    <div className="sr-only">
      <div role="status" aria-live="polite" aria-atomic="true">
        {state.slot === 0 ? state.message : ''}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {state.slot === 1 ? state.message : ''}
      </div>
    </div>
  )
}
