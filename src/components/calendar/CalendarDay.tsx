'use client'

import type { TechEvent } from '@/lib/events'
import { EVENT_SURFACE, captureCalendarDaySelected } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { EventCardLink } from './EventCardLink'

const MAX_PILLS = 2

export const CALENDAR_CELL = 'min-h-14 bg-background p-1.5 md:min-h-24 md:p-2'

export function CalendarDay({
  day,
  events,
  isToday,
}: {
  day: number
  events: TechEvent[]
  isToday: boolean
}) {
  const overflow = events.length > MAX_PILLS ? events.length - MAX_PILLS : 0
  const hasEvents = events.length > 0

  return (
    // Day cells have no keyboard action of their own; the event pills inside
    // are the interactive elements, so only clicks outside them count.
    <div
      onClick={(event) => {
        if ((event.target as HTMLElement).closest('a, button')) return
        captureCalendarDaySelected(hasEvents)
      }}
      className={cn(
        CALENDAR_CELL,
        'flex flex-col transition-colors',
        hasEvents && 'hover:bg-card',
      )}
    >
      <span
        className={cn(
          'inline-flex size-5 items-center justify-center self-start rounded-full font-mono text-[11px] md:size-6 md:text-xs',
          isToday
            ? 'bg-accent font-semibold text-accent-foreground'
            : hasEvents
              ? 'font-medium text-primary'
              : 'text-muted',
        )}
      >
        {day}
      </span>

      <div className="mt-1 min-h-0 flex-1 space-y-1">
        {events.slice(0, MAX_PILLS).map((ev) => (
          <EventCardLink
            key={ev.id}
            event={ev}
            surface={EVENT_SURFACE.eventsPageCalendar}
            className="flex min-h-6 w-full items-center rounded-md bg-accent/12 px-1 text-left text-[10px] font-medium leading-4 text-accent transition-colors hover:bg-accent/20 md:block md:min-h-0 md:truncate md:px-1.5 md:py-0.5 md:text-[11px]"
            title={ev.title}
          >
            <span className="block min-w-0 truncate">{ev.title}</span>
          </EventCardLink>
        ))}
        {overflow > 0 && (
          <span className="block font-mono text-[10px] text-muted md:px-1.5 md:text-[11px]">
            +{overflow}
            <span className="hidden md:inline"> más</span>
          </span>
        )}
      </div>
    </div>
  )
}
