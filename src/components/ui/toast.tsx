import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { lazy, Suspense } from 'react'

/**
 * Figma "Toast": brief confirmation of something the user just did, with an
 * optional action (e.g. Undo). Bottom of the screen, closes after 2s and pauses
 * on hover/focus. Toasts add to inline feedback, never
 * replace it: errors that block progress are always shown beside the problem
 * (Alert or field error) as well.
 *
 * App code calls `notify` and never imports sonner directly, so the toast
 * library can be swapped without touching features.
 */
/** Every toast closes after 2 seconds (still pauses while hovered or focused). */
const TOAST_DURATION_MS = 2_000

export type ToastTone = 'neutral' | 'success' | 'error'

export interface NotifyOptions {
  message: string
  tone?: ToastTone
  action?: { label: string; onClick: () => void }
  /** Milliseconds; defaults to 2000 for every toast, including ones with an action. */
  duration?: number
  /**
   * Toasts with the same id replace each other instead of stacking (e.g. one
   * toast per product while its quantity changes). Defaults to the message,
   * so the same notice is never shown twice at once.
   */
  id?: string
}

const toneIcon = {
  neutral: <Info aria-hidden="true" />,
  success: <CircleCheck aria-hidden="true" className="text-fg-brand-inverse" />,
  error: <CircleAlert aria-hidden="true" className="text-error-fg" />,
} satisfies Record<ToastTone, React.ReactNode>

export function notify({ message, tone = 'neutral', action, duration, id }: NotifyOptions): void {
  void import('sonner').then(({ toast }) => {
    const show = tone === 'success' ? toast.success : tone === 'error' ? toast.error : toast
    show(message, {
      id: id ?? message,
      icon: toneIcon[tone],
      duration: duration ?? TOAST_DURATION_MS,
      ...(action ? { action: { label: action.label, onClick: action.onClick } } : {}),
    })
  })
}

export function dismissToast(id?: string | number) {
  void import('sonner').then(({ toast }) => toast.dismiss(id))
}

const LazyToaster = lazy(() => import('./toaster'))

/** Mount once (AppProviders). The toast library loads after first paint; toasts only follow user actions. */
export function Toaster() {
  return (
    <Suspense fallback={null}>
      <LazyToaster />
    </Suspense>
  )
}
