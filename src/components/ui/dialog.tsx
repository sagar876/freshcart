import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { Dialog as DialogPrimitive, VisuallyHidden } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Figma "Bottom sheet": a bottom sheet on mobile and a modal on tablet/desktop
 * with the same content API. Built on Radix Dialog: traps focus, closes on Esc,
 * close button and scrim tap, and returns focus to the trigger.
 */
const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close

function DialogOverlay({ className, ...props }: ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        'fixed inset-0 z-50 bg-overlay',
        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
        className,
      )}
      {...props}
    />
  )
}

const panelBase =
  'fixed z-50 flex max-h-[calc(100dvh-var(--fc-space-48))] flex-col gap-4 bg-surface-elevated shadow-overlay outline-none duration-200'

const sheetClasses =
  'inset-x-0 bottom-0 max-h-[90dvh] rounded-t-xl px-4 pt-2 pb-[max(var(--fc-space-32),env(safe-area-inset-bottom))] data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom'

const modalClasses =
  'top-1/2 left-1/2 w-[calc(100%-var(--fc-space-32))] max-w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-lg p-6 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95'

const dialogContentVariants = cva(panelBase, {
  variants: {
    presentation: {
      /** Bottom sheet below 600px, centred modal from 600px. */
      responsive: cn(
        sheetClasses,
        'md:inset-x-auto md:bottom-auto md:top-1/2 md:left-1/2 md:w-[calc(100%-var(--fc-space-32))] md:max-w-[30rem] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg md:p-6',
        'md:data-[state=open]:slide-in-from-bottom-0 md:data-[state=open]:zoom-in-95 md:data-[state=closed]:slide-out-to-bottom-0 md:data-[state=closed]:zoom-out-95',
      ),
      sheet: sheetClasses,
      modal: modalClasses,
    },
  },
  defaultVariants: { presentation: 'responsive' },
})

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof dialogContentVariants> & {
    title: string
    description?: string
    /** Keep the title for screen readers only. */
    hideTitle?: boolean
    hideClose?: boolean
    footer?: ReactNode
  }

function DialogContent({
  className,
  presentation,
  title,
  description,
  hideTitle = false,
  hideClose = false,
  footer,
  children,
  ...props
}: DialogContentProps) {
  const resolved = presentation ?? 'responsive'
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogContentVariants({ presentation }), className)}
        {...(description ? {} : { 'aria-describedby': undefined })}
        {...props}
      >
        {resolved === 'modal' ? null : (
          <div aria-hidden="true" className={cn('flex justify-center', resolved === 'responsive' && 'md:hidden')}>
            <span className="h-1 w-9 rounded-full bg-icon-muted/40" />
          </div>
        )}
        <DialogHeader title={title} description={description} hideTitle={hideTitle} hideClose={hideClose} />
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">{children}</div>
        {footer ? <div className="flex flex-col gap-3 md:flex-row-reverse md:*:min-w-0 md:*:flex-1 md:*:basis-0">{footer}</div> : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

interface DialogHeaderProps {
  title: string
  description?: string | undefined
  hideTitle?: boolean
  hideClose?: boolean
}

/** Title row with a 44px close button; shared by Dialog and Drawer. */
function DialogHeader({ title, description, hideTitle = false, hideClose = false }: DialogHeaderProps) {
  const titleNode = <DialogPrimitive.Title className="flex-1 text-h2 text-fg-primary">{title}</DialogPrimitive.Title>
  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-touch items-center gap-2">
        {hideTitle ? <VisuallyHidden.Root>{titleNode}</VisuallyHidden.Root> : titleNode}
        {hideClose ? null : (
          <DialogPrimitive.Close
            className="-me-2 ms-auto inline-flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-icon hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus"
            aria-label="Close"
          >
            <X aria-hidden="true" className="size-icon-lg" />
          </DialogPrimitive.Close>
        )}
      </div>
      {description ? (
        <DialogPrimitive.Description className="text-body-sm text-fg-secondary">{description}</DialogPrimitive.Description>
      ) : null}
    </div>
  )
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogOverlay, DialogHeader, type DialogContentProps }
