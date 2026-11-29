type Listener = (message: string) => void
const listeners = new Set<Listener>()

/**
 * Announce a short status message to screen-reader users (polite), e.g.
 * "Robusta Bananas added to cart. 2 in cart." Rendered by <Announcer />.
 */
export function announce(message: string) {
  for (const listener of listeners) listener(message)
}

export function subscribeToAnnouncements(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
