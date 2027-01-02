'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CalendarDays, MapPin } from 'lucide-react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useEventsData } from '@/hooks/useEventsData'
import type { TechEvent } from '@/hooks/useEventsData'
import {
  getEventPath,
  getEventDateToday,
  selectUpcomingEvents,
  formatEventDateBadge,
  formatEventTimeRange,
} from '@/lib/events'
import { EVENT_SURFACE, captureEventCardClicked } from '@/lib/analytics'
import { isPreviewStubEnabled, STUB_UPCOMING_EVENTS } from '@/lib/preview-stubs'
import { cn } from '@/lib/utils'
import EventTypeBadge from './EventTypeBadge'
import { EventTimingBadge } from './EventTimingBadge'

const UPCOMING_LIMIT = 4

/** Short weekday from a `YYYY-MM-DD` date, without locale data. */
const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

function weekdayOf(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number)
  return WEEKDAYS[new Date(y, m - 1, d).getDay()] ?? ''
}

/** Row: thumbnail, then a date kicker over the title, place and type on the right. */
const ROW = 'flex items-start gap-4 px-4 py-4 sm:items-center md:gap-5 md:px-5'

/** Thumbnail size, shared by the row and its skeleton. */
const THUMB = 'size-14 shrink-0 rounded-xl md:size-16'

/**
 * Square cover (event art is almost always 1:1, see EventCoverImage).
 * Events without art get a quiet calendar tile so the titles still line up.
 */
function EventThumb({ ev }: { ev: TechEvent }) {
  if (!ev.image) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          THUMB,
          'flex items-center justify-center border border-border bg-elevated text-muted',
        )}
      >
        <CalendarDays className="size-5" />
      </span>
    )
  }

  return (
    <span
      className={cn(
        THUMB,
        'relative overflow-hidden border border-border bg-elevated',
      )}
    >
      <Image
        src={ev.image}
        alt=""
        fill
        sizes="64px"
        className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </span>
  )
}

function EventRow({ ev }: { ev: TechEvent }) {
  const { day, month } = formatEventDateBadge(ev.date)
  const timeRange = formatEventTimeRange(ev.startTime, ev.endTime)

  return (
    <Link
      href={ev.id.startsWith('preview-') ? '/eventos' : getEventPath(ev.slug)}
      onClick={() => captureEventCardClicked(ev, EVENT_SURFACE.homeStrip)}
      className={cn(
        ROW,
        'group transition-colors hover:bg-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
      )}
    >
      <EventThumb ev={ev} />

      <span className="min-w-0 flex-1">
        {/* One mono line carries the when: date in the accent, then the time. */}
        <span className="flex flex-wrap items-center gap-x-2 font-mono text-xs leading-5 lowercase">
          <span className="font-medium text-accent">
            {weekdayOf(ev.date)} {day} {month}
          </span>
          {timeRange && (
            <>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span className="text-muted">{timeRange.toLowerCase()}</span>
            </>
          )}
        </span>
        <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-tight tracking-[-0.02em] text-primary md:truncate md:text-xl">
          {ev.title}
        </h3>
        {ev.organizer && (
          <span className="mt-0.5 block truncate text-sm text-secondary">
            {ev.organizer}
          </span>
        )}
        {/* Phones: place and badges under the title, the right column is hidden. */}
        <span className="mt-2 flex min-w-0 flex-wrap items-center gap-2 sm:hidden">
          {ev.location && <EventPlace location={ev.location} />}
          <EventTimingBadge event={ev} />
          <EventTypeBadge isInPerson={ev.isInPerson} />
        </span>
      </span>

      <span className="hidden max-w-56 shrink-0 flex-col items-end gap-2 sm:flex">
        {ev.location && <EventPlace location={ev.location} />}
        <span className="flex flex-wrap justify-end gap-2">
          <EventTimingBadge event={ev} />
          <EventTypeBadge isInPerson={ev.isInPerson} />
        </span>
      </span>
    </Link>
  )
}

function EventPlace({ location }: { location: string }) {
  return (
    <span className="flex min-w-0 max-w-full items-center gap-1 font-mono text-xs lowercase text-muted">
      <MapPin className="size-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{location}</span>
    </span>
  )
}

function SkeletonRow() {
  return (
    <div className={ROW} aria-hidden="true">
      <div className={cn(THUMB, 'animate-pulse bg-elevated')} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-3 w-32 animate-pulse rounded bg-elevated" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-elevated" />
        <div className="h-3.5 w-1/4 animate-pulse rounded bg-elevated" />
      </div>
      <div className="hidden h-4 w-24 animate-pulse rounded bg-elevated sm:block" />
    </div>
  )
}

/**
 * Home "Próximos eventos": schedule rows (uplink lineup style) separated by
 * hairlines. Renders its own section so it disappears whole when there is
 * nothing coming up.
 */
export default function UpcomingEventsStrip({
  className,
}: {
  className?: string
}) {
  const { events, status } = useEventsData()

  const todayStr = getEventDateToday()
  const liveUpcoming = selectUpcomingEvents(events, todayStr).slice(
    0,
    UPCOMING_LIMIT,
  )
  const isLoading =
    (status === 'loading' || status === 'idle') && events.length === 0
  const upcoming =
    !isLoading && liveUpcoming.length === 0 && isPreviewStubEnabled()
      ? STUB_UPCOMING_EVENTS.slice(0, UPCOMING_LIMIT)
      : liveUpcoming

  if (!isLoading && upcoming.length === 0) return null

  return (
    <section id="eventos" aria-labelledby="eventos-title" className={className}>
      <SectionHeader
        id="eventos-title"
        icon={CalendarDays}
        title="Próximos eventos"
        description="Meetups, talleres y conferencias en el ecosistema tech de Sinaloa."
        href="/eventos"
        linkLabel="Ver calendario"
      />

      <ul
        className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
        aria-busy={isLoading || undefined}
      >
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <li key={`skeleton-${i}`}>
                <SkeletonRow />
              </li>
            ))
          : upcoming.map((ev) => (
              <li key={ev.id}>
                <EventRow ev={ev} />
              </li>
            ))}
      </ul>
    </section>
  )
}
