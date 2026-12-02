import { cn } from '../../lib/utils'

const BADGE_VARIANTS = {
  default: 'bg-secondary text-secondary-foreground border-transparent',
  outline: 'border-border bg-transparent text-muted-foreground',
  brand: 'border-transparent bg-brand-soft text-brand-soft-foreground',
  accent: 'border-transparent bg-accent-soft text-accent-soft-foreground',
  success: 'border-transparent bg-success-soft text-success',
}

export function Badge({
  children,
  className,
  variant = 'default',
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide transition-colors',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default,
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
