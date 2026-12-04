import { formatEventDateBadge } from '@/lib/events'
import { cn } from '@/lib/utils'

/**
 * Day/month tile shown beside an event in cards and rows: the month in
 * uppercase mono over a tight day number.
 */
export function EventDateBadge({
  date,
  variant = 'default',
  className,
}: {
  date: string
  /** Quieter styling for past-event archives. */
  variant?: 'default' | 'muted'
  className?: string
}) {
  const { day, month } = formatEventDateBadge(date)
  const muted = variant === 'muted'
  return (
    <div
      className={cn(
        'flex size-14 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-elevated',
        className,
      )}
      aria-hidden
    >
      <span
        className={cn(
          'font-mono text-[10px] font-medium uppercase leading-none tracking-wide',
          muted ? 'text-muted' : 'text-accent',
        )}
      >
        {month}
      </span>
      <span
        className={cn(
          'mt-1 font-sans text-xl font-semibold leading-none tracking-[-0.03em]',
          muted ? 'text-secondary' : 'text-primary',
        )}
      >
        {day}
      </span>
    </div>
  )
}
