import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import { Toaster as SonnerToaster, toast as sonnerToast } from 'sonner'

/**
 * Figma "Toast": brief confirmation of something the user just did, with an
 * optional action (e.g. Undo). Inverse surface, bottom of the screen, stays
 * ≥ 6s (10s with an action) and pauses on hover/focus. Not for errors that
 * block progress — use Alert for those.
 *
 * App code calls `notify` and never imports sonner directly, so the toast
 * library can be swapped without touching features.
 */
export type ToastTone = 'neutral' | 'success' | 'error'

export interface NotifyOptions {
  message: string
  tone?: ToastTone
  action?: { label: string; onClick: () => void }
  /** Milliseconds; defaults to 6000, or 10000 when there is an action. */
  duration?: number
}

const toneIcon = {
  neutral: <Info aria-hidden="true" />,
  success: <CircleCheck aria-hidden="true" />,
  error: <CircleAlert aria-hidden="true" />,
} satisfies Record<ToastTone, React.ReactNode>

export function notify({ message, tone = 'neutral', action, duration }: NotifyOptions) {
  return sonnerToast(message, {
    icon: toneIcon[tone],
    duration: duration ?? (action ? 10_000 : 6_000),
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
          toast:
            'flex w-full items-center gap-3 rounded-md bg-surface-inverse px-4 py-3 text-fg-inverse shadow-overlay md:w-[22rem]',
          icon: 'flex shrink-0 text-icon-inverse [&_svg]:size-icon-md',
          content: 'min-w-0 flex-1',
          title: 'text-body-sm',
          actionButton:
            'tap -my-2 -mr-2 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm px-2 text-label text-fg-brand-inverse hover:underline focus-ring',
        },
      }}
    />
  )
}
