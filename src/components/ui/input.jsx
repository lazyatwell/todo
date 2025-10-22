import { cn } from '@/lib/utils'

export function Input({ className, ...props }) {
  return (
    <input
      data-slot="input"
      className={cn(
        'border-input bg-card placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/20 h-11 w-full min-w-0 rounded-lg border px-3 text-base shadow-xs transition-[border-color,box-shadow] outline-none focus-visible:ring-[3px] md:text-sm',
        className,
      )}
      {...props}
    />
  )
}
