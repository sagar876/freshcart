import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Floating "Back to top" button for long pages. Appears after about 1.5 screens of
 * scrolling, sits in the bottom corner (start/end aware for RTL) above the cart bar —
 * which raises --fc-toast-offset-* while it's on screen — and returns focus to the page
 * heading so keyboard and screen-reader users land at the top too.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 1.5)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    const heading = document.querySelector<HTMLElement>('#main h1')
    if (heading) {
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
      heading.focus({ preventScroll: true })
    }
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        'fixed end-4 z-20 inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-line-subtle bg-surface-elevated text-icon shadow-overlay transition-[opacity,transform] transition-base hover:bg-surface-subtle focus-ring md:end-6',
        'bottom-[calc(var(--fc-toast-offset-bottom-mobile,16px)+8px)] md:bottom-[calc(var(--fc-toast-offset-bottom,24px)+8px)]',
        visible ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <ArrowUp aria-hidden="true" className="size-icon-md" />
    </button>
  )
}
