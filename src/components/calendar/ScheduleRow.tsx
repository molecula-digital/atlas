'use client'

import { ArrowRight, Ticket } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { formatEventDateBadge } from '@/lib/events'
import {
  captureEventRegistrationStarted,
  type EventSurface,
} from '@/lib/analytics'
import { buttonVariants } from '@/components/ui/button-variants'
import { EventCardLink } from './EventCardLink'
import EventTypeBadge from './EventTypeBadge'
import { EventTimingBadge } from './EventTimingBadge'
import { LumaSourceBadge } from './LumaSourceBadge'

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

/** Weekday from the date key alone, so server and client always agree. */
function weekdayOf(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? ''
}

export function ScheduleRow({
  event,
  surface,
}: {
  event: TechEvent
  surface: EventSurface
}) {
  const { day, month } = formatEventDateBadge(event.date)
  const weekday = weekdayOf(event.date.slice(0, 10))
  const meta = [event.location, event.organizer].filter(Boolean)

  return (
    <li className="group relative grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 px-4 py-5 transition-colors hover:bg-card sm:grid-cols-[6.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-6 md:px-6">
      <EventCardLink
        event={event}
        surface={surface}
        className="absolute inset-0 z-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        aria-label={`Ver detalles: ${event.title}`}
      >
        <span className="sr-only">Ver detalles: {event.title}</span>
      </EventCardLink>

      <div className="flex flex-col font-mono lowercase sm:self-start sm:pt-1">
        <span className="text-sm text-primary">
          {day.padStart(2, '0')} {month}
        </span>
        <span className="mt-0.5 text-xs text-muted">
          {weekday}
          {event.startTime ? (
            <span className="hidden sm:inline"> · {event.startTime}</span>
          ) : null}
        </span>
        {event.startTime && (
          <span className="text-xs text-muted sm:hidden">
            {event.startTime}
          </span>
        )}
      </div>

      <div className="min-w-0">
        <h4 className="font-sans text-lg font-semibold leading-tight tracking-[-0.02em] text-pretty text-primary md:text-xl">
          {event.title}
        </h4>
        {meta.length > 0 && (
          <p className="mt-1.5 truncate font-mono text-xs lowercase text-muted">
            {meta.join(' / ')}
          </p>
        )}
      </div>

      <div className="col-start-2 mt-3 flex flex-wrap items-center gap-2 sm:col-start-auto sm:mt-0 sm:flex-nowrap sm:justify-end">
        <EventTimingBadge event={event} />
        <EventTypeBadge isInPerson={event.isInPerson} />
        <LumaSourceBadge event={event} />
        {event.registerUrl && (
          <a
            href={event.registerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => captureEventRegistrationStarted(event, surface)}
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'relative z-10 ml-1 bg-background',
            })}
          >
            <Ticket className="size-3.5 text-accent" />
            Registrarse
          </a>
        )}
        <ArrowRight
          className="hidden size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block"
          aria-hidden
        />
      </div>
    </li>
  )
}
