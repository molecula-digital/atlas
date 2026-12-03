'use client'

import { useEffect, useRef, useState } from 'react'
import { EVENT_SURFACE, captureEventViewed } from '@/lib/analytics'
import {
  CalendarDays,
  Clock,
  FileText,
  Link2,
  MapPin,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import {
  formatEventDateLong,
  formatEventTimeRange,
  isLumaImportedEvent,
} from '@/lib/events'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import EventTypeBadge from './EventTypeBadge'
import { EventTimingBadge } from './EventTimingBadge'
import { EventMapDialog } from './EventMapDialog'
import { LumaSourceDetail } from './LumaSourceBadge'
import { EventRichDescription } from './EventRichDescription'

/** Hairline row: mono label on the left, value on the right. */
function DetailRow({
  label,
  Icon,
  children,
}: {
  label: string
  Icon: LucideIcon
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-start gap-3 px-4 py-3.5">
      <dt className="flex items-center gap-2 pt-px font-mono text-xs lowercase text-muted">
        <Icon className="size-3.5 shrink-0" aria-hidden />
        {label}
      </dt>
      <dd className="min-w-0 text-sm leading-5 text-primary break-words">
        {children}
      </dd>
    </div>
  )
}

export function buildEventSchedule(event: TechEvent): string {
  return event.startTime && event.endTime
    ? `${event.startTime}–${event.endTime}`
    : event.startTime || event.endTime
}

/** Location value; opens the map dialog when the event has a Maps link. */
function LocationValue({
  event,
  mapEmbedUrl,
}: {
  event: TechEvent
  mapEmbedUrl: string | null
}) {
  const [mapOpen, setMapOpen] = useState(false)
  const canOpenMap = Boolean(event.mapsUrl)

  return (
    <>
      <span className="flex flex-col items-start gap-1.5">
        {canOpenMap ? (
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="cursor-pointer text-left underline decoration-border decoration-1 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            {event.location}
          </button>
        ) : (
          <span>{event.location}</span>
        )}
        <EventTypeBadge isInPerson={event.isInPerson} />
      </span>

      <EventMapDialog
        event={event}
        mapEmbedUrl={mapEmbedUrl}
        open={mapOpen}
        onOpenChange={setMapOpen}
      />
    </>
  )
}

interface EventDetailsCardProps {
  event: TechEvent
  /** Embed for the location dialog; null falls back to the Maps link only. */
  mapEmbedUrl?: string | null
  showDate?: boolean
  showLocation?: boolean
  showOrganizer?: boolean
  className?: string
}

/**
 * Details card for the event page: fecha, horario, lugar (with the map
 * dialog), organiza and fuente as hairline rows.
 */
export function EventDetailsCard({
  event,
  mapEmbedUrl = null,
  showDate = true,
  showLocation = true,
  showOrganizer = true,
  className,
}: EventDetailsCardProps) {
  const schedule = formatEventTimeRange(event.startTime, event.endTime)
  const fromLuma = isLumaImportedEvent(event)
  const hasDetails =
    (showDate && !!event.date) ||
    (showOrganizer && !!event.organizer) ||
    !!schedule ||
    (showLocation && !!event.location) ||
    fromLuma

  if (!hasDetails) return null

  return (
    <Card as="section" className={className ?? 'p-0'}>
      <h2 className="border-b border-border px-4 py-3 font-mono text-xs lowercase text-muted">
        detalles
      </h2>
      <dl className="divide-y divide-border">
        {showDate && event.date && (
          <DetailRow label="fecha" Icon={CalendarDays}>
            <span className="inline-flex flex-wrap items-center gap-2">
              {formatEventDateLong(event.date)}
              <EventTimingBadge event={event} />
            </span>
          </DetailRow>
        )}
        {schedule && (
          <DetailRow label="horario" Icon={Clock}>
            <span>{schedule}</span>
          </DetailRow>
        )}
        {showLocation && event.location && (
          <DetailRow label="lugar" Icon={MapPin}>
            <LocationValue event={event} mapEmbedUrl={mapEmbedUrl} />
          </DetailRow>
        )}
        {showOrganizer && event.organizer && (
          <DetailRow label="organiza" Icon={Users}>
            {event.organizer}
          </DetailRow>
        )}
        {fromLuma && (
          <DetailRow label="fuente" Icon={Link2}>
            <LumaSourceDetail event={event} />
          </DetailRow>
        )}
      </dl>
    </Card>
  )
}

/** Acerca del evento + view analytics for the event detail page. */
export function EventDetailView({ event }: { event: TechEvent }) {
  const viewedSlug = useRef<string | null>(null)
  useEffect(() => {
    if (viewedSlug.current === event.slug) return
    viewedSlug.current = event.slug
    captureEventViewed(event, EVENT_SURFACE.detailPage)
  }, [event])

  const hasDescription = !!(event.descriptionRich || event.description)

  return (
    <section
      aria-labelledby="acerca-del-evento"
      className="rounded-2xl border border-border bg-card p-6 md:p-8"
    >
      <h2
        id="acerca-del-evento"
        className="mb-5 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
      >
        Acerca del evento
      </h2>
      {hasDescription ? (
        event.descriptionRich ? (
          <EventRichDescription data={event.descriptionRich} />
        ) : (
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-secondary">
            {event.description}
          </p>
        )
      ) : (
        <EmptyState
          icon={FileText}
          title="Sin descripción"
          subtitle="Este evento todavía no tiene más detalles publicados."
          className="rounded-2xl border border-border bg-elevated py-12"
        />
      )}
    </section>
  )
}
