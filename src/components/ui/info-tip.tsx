import { Info } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface InfoTipProps {
  /** Accessible name of the (i) button, e.g. "Why can't I choose Office?". */
  label: string
  children: ReactNode
  className?: string
}

/**
 * An (i) button that explains something, opening on hover, keyboard focus or
 * tap (tooltips can't be tapped, so this is a small popover instead). The
 * same explanation must also be reachable without it — e.g. linked to the
 * control with aria-describedby — so it is never the only place it appears.
 */
export function InfoTip({ label, children, className }: InfoTipProps) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const lastPointer = useRef<string>('')
  const descriptionId = useId()
  const hover = (next: boolean) => (event: PointerEvent) => {
    if (event.pointerType === 'mouse') setOpen(next)
  }
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <button
          ref={buttonRef}
          type="button"
          aria-label={label}
          aria-expanded={open}
          aria-describedby={descriptionId}
          onPointerDown={(event) => {
            lastPointer.current = event.pointerType
          }}
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          // Tap toggles; a mouse click keeps it open (hover already opened it).
          onClick={() => setOpen((was) => (lastPointer.current === 'mouse' ? true : !was))}
          onFocus={(event) => {
            if (event.currentTarget.matches(':focus-visible')) setOpen(true)
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false)
          }}
          className={cn(
            'tap inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full text-icon-muted hover:bg-surface-subtle hover:text-icon focus-ring',
            className,
          )}
        >
          <Info aria-hidden="true" className="size-icon-md" />
          {/* Read with the button's name, so screen readers get the explanation without opening it. */}
          <span id={descriptionId} hidden>
            {children}
          </span>
        </button>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side="top"
          align="end"
          sideOffset={4}
          collisionPadding={16}
          // Focus stays on the (i) button, so moving away closes it and keyboard users aren't trapped.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (buttonRef.current?.contains(event.target as Node)) event.preventDefault()
          }}
          className={cn(
            'z-50 max-w-72 rounded-sm bg-surface-inverse px-3 py-2 text-body-sm text-fg-inverse shadow-overlay',
            'duration-150 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          )}
        >
          {children}
          <PopoverPrimitive.Arrow className="fill-surface-inverse" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
