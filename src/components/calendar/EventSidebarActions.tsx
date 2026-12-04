'use client'

import { ExternalLink, Map, Video } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { getEventPath } from '@/lib/events'
import { SITE_URL } from '@/config'
import { EVENT_SURFACE } from '@/lib/analytics-events'
import { Card } from '@/components/ui/Card'
import ShareButton from '@/components/ui/ShareButton'
import { cn } from '@/lib/utils'
import { AddToCalendar } from './AddToCalendar'
import { EventExternalLink } from './EventExternalLink'

/**
 * One hairline row per action. Overrides the pill chrome that AddToCalendar
 * and ShareButton bring (both merge `className` through twMerge).
 */
const actionRowClass = cn(
  'flex h-auto w-full cursor-pointer items-center justify-start gap-2.5 rounded-none border-0 bg-transparent px-4 py-3',
  'font-sans text-sm font-normal text-secondary shadow-none transition-colors',
  'hover:bg-elevated hover:text-primary focus-visible:outline-offset-[-2px]',
  '[&_svg]:size-4',
)

/**
 * Secondary actions for the event page aside: add to calendar, share, and
 * the outbound links the event has. Register lives under the cover.
 */
export function EventSidebarActions({
  event,
  showMapsLink = true,
}: {
  event: TechEvent
  /** When false, Maps lives on the location dialog instead. */
  showMapsLink?: boolean
}) {
  const surface = EVENT_SURFACE.detailPage

  return (
    <Card as="section" className="overflow-hidden p-0">
      <h2 className="border-b border-border px-4 py-3 font-mono text-xs lowercase text-muted">
        acciones
      </h2>
      <div className="flex flex-col divide-y divide-border">
        <AddToCalendar
          event={event}
          size="md"
          surface={surface}
          className={actionRowClass}
        />

        <ShareButton
          title={`${event.title} | Tech Atlas`}
          url={`${SITE_URL}${getEventPath(event.slug)}`}
          size="md"
          className={actionRowClass}
          contentType="event"
          contentId={event.slug}
        />

        <EventExternalLink
          event={event}
          linkType="website"
          surface={surface}
          className={actionRowClass}
        >
          <ExternalLink className="shrink-0" />
          Sitio web
        </EventExternalLink>

        {showMapsLink && (
          <EventExternalLink
            event={event}
            linkType="maps"
            surface={surface}
            className={actionRowClass}
          >
            <Map className="shrink-0" />
            Google Maps
          </EventExternalLink>
        )}

        <EventExternalLink
          event={event}
          linkType="meet"
          surface={surface}
          className={actionRowClass}
        >
          <Video className="shrink-0" />
          Meet/Zoom
        </EventExternalLink>
      </div>
    </Card>
  )
}
