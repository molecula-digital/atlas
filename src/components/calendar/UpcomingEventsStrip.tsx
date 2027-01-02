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

/** Row grid: mono date column, title, place and type on the right. */
const ROW_GRID =
  'grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 px-4 py-5 sm:grid-cols-[6rem_minmax(0,1fr)] md:grid-cols-[8.5rem_minmax(0,1fr)_minmax(0,14rem)] md:items-center md:gap-x-6 md:px-5'

/** Thumbnail size, shared by the row and its skeleton. */
const THUMB = 'size-12 shrink-0 rounded-lg md:size-14'

/**
 * Square cover next to the title (event art is almost always 1:1, see
 * EventCoverImage). Events without art get a quiet calendar tile so the
 * titles still line up.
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
        sizes="56px"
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
        ROW_GRID,
        'group transition-colors hover:bg-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
      )}
    >
      <span className="font-mono text-xs leading-5 lowercase text-muted md:row-span-1">
        <span className="block text-sm text-primary">
          {day.padStart(2, '0')} {month}
        </span>
        {weekdayOf(ev.date)}
        {ev.startTime && (
          <span className="block md:hidden">{ev.startTime.toLowerCase()}</span>
        )}
        {timeRange && (
          <span className="hidden md:block">{timeRange.toLowerCase()}</span>
        )}
      </span>

      <span className="flex min-w-0 items-center gap-3 md:gap-4">
        <EventThumb ev={ev} />
        <span className="min-w-0">
          <h3 className="line-clamp-2 text-lg font-semibold leading-tight tracking-[-0.02em] text-primary md:text-xl">
            {ev.title}
          </h3>
          {ev.organizer && (
            <span className="mt-1 block truncate text-sm text-secondary">
              {ev.organizer}
            </span>
          )}
        </span>
      </span>

      <span className="col-start-2 flex min-w-0 flex-wrap items-center gap-2 md:col-start-3 md:justify-end">
        {ev.location && (
          <span className="flex min-w-0 max-w-full items-center gap-1 font-mono text-xs lowercase text-muted md:w-full md:justify-end">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{ev.location}</span>
          </span>
        )}
        <EventTimingBadge event={ev} />
        <EventTypeBadge isInPerson={ev.isInPerson} />
      </span>
    </Link>
  )
}

function SkeletonRow() {
  return (
    <div className={ROW_GRID} aria-hidden="true">
      <div className="space-y-1.5">
        <div className="h-4 w-12 animate-pulse rounded bg-elevated" />
        <div className="h-3 w-8 animate-pulse rounded bg-elevated" />
      </div>
      <div className="flex items-center gap-3 md:gap-4">
        <div className={cn(THUMB, 'animate-pulse bg-elevated')} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-5 w-3/4 animate-pulse rounded bg-elevated" />
          <div className="h-3.5 w-1/3 animate-pulse rounded bg-elevated" />
        </div>
      </div>
      <div className="col-start-2 h-4 w-24 animate-pulse rounded bg-elevated md:col-start-3 md:justify-self-end" />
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
