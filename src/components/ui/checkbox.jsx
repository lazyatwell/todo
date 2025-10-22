import { Check } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

export function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'border-input bg-card text-primary-foreground focus-visible:ring-ring/50 data-[state=checked]:bg-primary grid size-5 shrink-0 place-items-center rounded-md border shadow-xs transition-colors outline-none focus-visible:ring-[3px] data-[state=checked]:border-[var(--primary-border)]',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="check-indicator">
        <Check size={14} strokeWidth={2.7} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
