import { cn } from '@/lib/utils'

/**
 * Small lowercase mono label above a title — the footer's column headings
 * ("directorio", "explora"). Use plain words; it lowercases them.
 */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p className={cn('font-mono text-xs lowercase text-muted', className)}>
      {children}
    </p>
  )
}
