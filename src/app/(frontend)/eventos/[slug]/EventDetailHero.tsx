'use client'

import { useState } from 'react'
import type { TechEvent } from '@/lib/events'
import { EVENT_SURFACE } from '@/lib/analytics-events'
import { Lightbox } from '@/components/ui/Lightbox'
import { EventCoverImage } from '@/components/calendar/EventCoverImage'
import { RegisterEventButton } from '@/components/calendar/RegisterEventButton'
import { EventDateDisplay } from '@/components/calendar/EventDateDisplay'
import { EventTimingBadge } from '@/components/calendar/EventTimingBadge'
import { LumaSourceBadge } from '@/components/calendar/LumaSourceBadge'
import EventTypeBadge from '@/components/calendar/EventTypeBadge'

/** Square cover + lightbox for the event page aside. */
export function EventDetailCover({ event }: { event: TechEvent }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  if (!event.image) return null

  return (
    <>
      <EventCoverImage
        event={event}
        onExpand={() => setLightboxIndex(0)}
        className="w-full"
      />
      <Lightbox
        images={[{ src: event.image, alt: event.title }]}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </>
  )
}

/** Register ticket under the cover. */
export function EventDetailOrganizer({ event }: { event: TechEvent }) {
  if (!event.registerUrl) return null

  return (
    <RegisterEventButton event={event} surface={EVENT_SURFACE.detailPage} />
  )
}

/** Big date block, the title, and the event's badges. */
export function EventDetailIntro({ event }: { event: TechEvent }) {
  const meta = [event.organizer, event.location].filter(Boolean)

  return (
    <header className="rounded-2xl border border-border bg-card p-6 md:p-8">
      <EventDateDisplay
        event={event}
        badge={<EventTimingBadge event={event} />}
      />

      <h1 className="mt-8 max-w-3xl font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.035em] break-words text-balance text-primary md:text-5xl">
        {event.title}
      </h1>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <EventTypeBadge isInPerson={event.isInPerson} />
        <LumaSourceBadge event={event} />
        {meta.length > 0 && (
          <p className="min-w-0 font-mono text-xs lowercase text-muted">
            {meta.join(' / ')}
          </p>
        )}
      </div>
    </header>
  )
}
