import { DropdownMenu as MenuPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

export const DropdownMenu = MenuPrimitive.Root
export const DropdownMenuTrigger = MenuPrimitive.Trigger

export function DropdownMenuContent({ children, ...props }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        className="menu-surface"
        align="end"
        sideOffset={6}
        collisionPadding={10}
        {...props}
      >
        {children}
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }) {
  return (
    <MenuPrimitive.Item className={cn('menu-item', className)} {...props} />
  )
}

export function DropdownMenuSeparator() {
  return <MenuPrimitive.Separator className="bg-border my-1 h-px" />
}
