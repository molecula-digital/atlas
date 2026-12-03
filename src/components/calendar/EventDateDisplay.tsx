import type { ReactNode } from 'react'
import type { TechEvent } from '@/lib/events'
import {
  formatEventDateBadge,
  formatEventDateLong,
  formatEventTimeRange,
} from '@/lib/events'
import { cn } from '@/lib/utils'

interface EventDateDisplayProps {
  event: Pick<TechEvent, 'date' | 'startTime' | 'endTime'>
  className?: string
  /** Optional chip (e.g. Hoy) shown beside the long date. */
  badge?: ReactNode
}

/**
 * Big date block for the event page: an uppercase mono month over a large
 * day number, with the long date and the time range beside it.
 */
export function EventDateDisplay({
  event,
  className,
  badge,
}: EventDateDisplayProps) {
  const { day, month } = formatEventDateBadge(event.date)
  const year = event.date.slice(0, 4)
  const longDate = formatEventDateLong(event.date)
  const timeRange = formatEventTimeRange(event.startTime, event.endTime)

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div
        className="flex size-18 shrink-0 flex-col items-center justify-center rounded-2xl border border-border bg-card md:size-20"
        aria-hidden
      >
        <span className="font-mono text-[11px] font-medium uppercase leading-none tracking-wide text-accent">
          {month}
        </span>
        <span className="mt-1.5 font-sans text-3xl font-semibold leading-none tracking-[-0.04em] text-primary md:text-[2rem]">
          {day}
        </span>
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-base font-semibold leading-snug tracking-[-0.01em] text-primary md:text-lg">
          {longDate}
          {badge ? (
            <span className="ml-2 inline-flex align-middle">{badge}</span>
          ) : null}
        </p>
        <p className="font-mono text-xs lowercase text-muted">
          {timeRange ? `${timeRange} · ${year}` : year}
        </p>
      </div>
    </div>
  )
}
