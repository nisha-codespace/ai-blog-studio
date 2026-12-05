import { cn } from '../../lib/utils'

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-primary-foreground shadow-sm hover:opacity-92 active:scale-[0.99]',
  brand:
    'bg-brand text-white shadow-sm hover:brightness-110 active:scale-[0.99]',
  secondary:
    'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline:
    'border border-border bg-card text-foreground hover:bg-muted/60',
  ghost:
    'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
  destructive:
    'bg-destructive text-destructive-foreground hover:opacity-92',
}

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-12 px-5 text-sm rounded-xl gap-2',
  icon: 'h-9 w-9 rounded-xl p-0 justify-center',
}

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 select-none',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
