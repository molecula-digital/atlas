'use client'

import { useEffect, useRef } from 'react'
import { FileText } from 'lucide-react'
import { EVENT_SURFACE, captureEventViewed } from '@/lib/analytics'
import type { TechEvent } from '@/lib/events'
import { EmptyState } from '@/components/ui/EmptyState'
import { EventRichDescription } from './EventRichDescription'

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
      className="rounded-2xl border border-border bg-card p-5 md:p-8"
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
          className="py-8"
        />
      )}
    </section>
  )
}
