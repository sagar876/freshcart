import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner'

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

const show = { neutral: sonnerToast, success: sonnerToast.success, error: sonnerToast.error } satisfies Record<ToastTone, unknown>

export function notify({ message, tone = 'neutral', action, duration, id }: NotifyOptions) {
  return show[tone](message, {
    id: id ?? message,
    icon: toneIcon[tone],
    duration: duration ?? TOAST_DURATION_MS,
    ...(action ? { action: { label: action.label, onClick: action.onClick } } : {}),
  })
}

export function dismissToast(id?: string | number) {
  sonnerToast.dismiss(id)
}

/** Mount once (AppProviders). */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      // Fixed bottom bars (e.g. the cart bar) raise these via --fc-toast-offset-* so toasts never cover them.
      offset={{ bottom: 'var(--fc-toast-offset-bottom, 24px)' }}
      mobileOffset={{ bottom: 'var(--fc-toast-offset-bottom-mobile, 16px)', left: 16, right: 16 }}
      gap={8}
      visibleToasts={3}
      containerAriaLabel="Notifications"
      toastOptions={{
        unstyled: true,
        classNames: {
          // Neutral and success: inverse surface. Errors: the error colours used by inline alerts, so they read as problems.
          toast:
            'flex w-full items-center gap-3 rounded-md border border-transparent bg-surface-inverse px-4 py-3 text-fg-inverse shadow-overlay md:w-[22rem] data-[type=error]:border-error-border data-[type=error]:bg-error-bg data-[type=error]:text-error-fg',
          icon: 'flex shrink-0 text-icon-inverse [&_svg]:size-icon-md',
          content: 'min-w-0 flex-1',
          title: 'text-body-sm',
          actionButton:
            'tap -my-2 -mr-2 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm px-2 text-label text-fg-brand-inverse hover:underline focus-ring in-data-[type=error]:text-error-fg in-data-[type=error]:underline',
        },
      }}
    />
  )
}
