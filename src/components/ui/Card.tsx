import { cn } from '@/lib/utils'

type CardProps = React.HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'section' | 'article' | 'aside'
}

/**
 * Content surface: `bg-card`, hairline border, `rounded-2xl`, no shadow.
 * Callers override padding via className.
 */
export function Card({
  as: Component = 'div',
  className,
  ...props
}: CardProps) {
  return (
    <Component
      className={cn('rounded-2xl border border-border bg-card p-6', className)}
      {...props}
    />
  )
}
