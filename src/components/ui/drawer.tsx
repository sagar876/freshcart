import { cva, type VariantProps } from 'class-variance-authority'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { DialogHeader, DialogOverlay } from './dialog'

/**
 * Drawer: a panel that slides in from an edge (navigation, filters, cart
 * preview). Same accessibility behaviour as Dialog (Radix Dialog underneath).
 */
const Drawer = DialogPrimitive.Root
const DrawerTrigger = DialogPrimitive.Trigger
const DrawerClose = DialogPrimitive.Close

const drawerVariants = cva(
  'fixed z-50 flex flex-col gap-4 bg-surface-elevated shadow-overlay outline-none duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out',
  {
    variants: {
      side: {
        right:
          'inset-y-0 right-0 h-dvh w-[min(100%-var(--fc-space-48),24rem)] p-4 pt-[max(var(--fc-space-16),env(safe-area-inset-top))] md:p-6 data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right',
        left:
          'inset-y-0 left-0 h-dvh w-[min(100%-var(--fc-space-48),24rem)] p-4 pt-[max(var(--fc-space-16),env(safe-area-inset-top))] md:p-6 data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left',
        bottom:
          'inset-x-0 bottom-0 max-h-[90dvh] rounded-t-xl px-4 pt-4 pb-[max(var(--fc-space-32),env(safe-area-inset-bottom))] data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom',
      },
    },
    defaultVariants: { side: 'right' },
  },
)

type DrawerContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof drawerVariants> & {
    title: string
    description?: string
    footer?: ReactNode
  }

function DrawerContent({ className, side, title, description, footer, children, ...props }: DrawerContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        className={cn(drawerVariants({ side }), className)}
        {...(description ? {} : { 'aria-describedby': undefined })}
        {...props}
      >
        <DialogHeader title={title} description={description} />
        <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">{children}</div>
        {footer ? <div className="flex flex-col gap-3">{footer}</div> : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export { Drawer, DrawerTrigger, DrawerClose, DrawerContent, type DrawerContentProps }
