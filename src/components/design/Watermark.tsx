import { cn } from '@/lib/utils'

/**
 * A huge, faint word set in the display face — decoration only. Place it in a
 * `relative` (and usually `overflow-hidden`) container and position it with
 * `className`.
 */
export function Watermark({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <p
      aria-hidden="true"
      className={cn(
        'pointer-events-none select-none font-display font-bold lowercase leading-[0.8] tracking-[-0.06em] text-primary/[0.05]',
        className,
      )}
    >
      {children}
    </p>
  )
}
