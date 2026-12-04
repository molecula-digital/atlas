'use client'

import { MapPin } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { formatEventTimeRange, getEventPath } from '@/lib/events'
import { EVENT_SURFACE, captureEventCardClicked } from '@/lib/analytics'
import { ListCard } from '@/components/ui/ListCard'
import { EventDateBadge } from './EventDateBadge'
import EventTypeBadge from './EventTypeBadge'

/** Compact event card (date tile + title) for related / other event grids. */
export function EventLinkCard({ event }: { event: TechEvent }) {
  const time = formatEventTimeRange(event.startTime, event.endTime)
  const meta = [event.organizer, time].filter(Boolean).join(' · ')

  return (
    <ListCard
      href={getEventPath(event.slug)}
      onClick={() =>
        captureEventCardClicked(event, EVENT_SURFACE.detailRelated, 'page')
      }
      title={event.title}
      description={
        event.location ? (
          <span className="inline-flex max-w-full items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-muted" aria-hidden />
            <span className="truncate">{event.location}</span>
          </span>
        ) : undefined
      }
      meta={meta ? <span className="truncate">{meta}</span> : undefined}
      badge={<EventTypeBadge isInPerson={event.isInPerson} />}
      media={<EventDateBadge date={event.date} />}
    />
  )
}
