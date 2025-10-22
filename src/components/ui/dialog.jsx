import { Dialog as DialogPrimitive } from 'radix-ui'
import { X } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

export const Dialog = DialogPrimitive.Root
export const DialogTitle = DialogPrimitive.Title
export const DialogClose = DialogPrimitive.Close

export function DialogContent({ children, className, closeLabel, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-overlay" />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn('dialog-panel', className)}
        {...props}
      >
        {children}
        <DialogClose asChild>
          <Button
            className="dialog-close"
            variant="ghost"
            size="icon"
            aria-label={closeLabel}
          >
            <X />
          </Button>
        </DialogClose>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
