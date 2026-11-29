import { Check } from 'lucide-react'
import { DropdownMenu as MenuPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * Dropdown menu (Radix): arrow-key navigation, type-ahead, Esc to close,
 * focus returns to the trigger. Items are 48px rows to stay thumb-friendly.
 */
const DropdownMenu = MenuPrimitive.Root
const DropdownMenuTrigger = MenuPrimitive.Trigger
const DropdownMenuGroup = MenuPrimitive.Group
const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup

function DropdownMenuContent({ className, sideOffset = 8, align = 'start', ...props }: ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        collisionPadding={16}
        className={cn(
          'z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-56 max-w-[calc(100vw-var(--fc-space-32))] overflow-y-auto rounded-md border border-line-subtle bg-surface-elevated p-1 shadow-overlay',
          'origin-(--radix-dropdown-menu-content-transform-origin) duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  )
}

const itemBase =
  'relative flex min-h-control-md cursor-pointer items-center gap-3 rounded-sm px-3 text-body-lg text-fg-primary outline-none select-none data-highlighted:bg-surface-subtle data-disabled:cursor-not-allowed data-disabled:text-fg-disabled [&_svg]:size-icon-md [&_svg]:shrink-0 [&_svg]:text-icon-muted'

function DropdownMenuItem({ className, ...props }: ComponentProps<typeof MenuPrimitive.Item>) {
  return <MenuPrimitive.Item data-slot="dropdown-menu-item" className={cn(itemBase, className)} {...props} />
}

function DropdownMenuRadioItem({ className, children, ...props }: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(itemBase, 'pr-10 data-[state=checked]:text-fg-brand', className)}
      {...props}
    >
      {children}
      <MenuPrimitive.ItemIndicator className="absolute right-3 flex">
        <Check aria-hidden="true" className="text-fg-brand!" />
      </MenuPrimitive.ItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn('px-3 pt-2 pb-1 text-caption text-fg-muted', className)} {...props} />
}

function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn('-mx-1 my-1 h-px bg-line-subtle', className)} {...props} />
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
}
