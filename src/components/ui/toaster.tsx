import { Toaster as SonnerToaster } from 'sonner'

/** The toast container (sonner). Loaded after first paint by Toaster in toast.tsx. */
export default function SonnerToasterHost() {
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
