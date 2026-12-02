import type { TechEvent } from '@/lib/events'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { EventLinkCard } from './EventLinkCard'

/** Related-events grid for event detail pages (mirrors entry “Mira más”). */
export function OtherEventsSection({ events }: { events: TechEvent[] }) {
  if (events.length === 0) return null

  return (
    <section className="mt-12">
      <SectionTitle eyebrow="agenda" className="mb-6">
        Otros eventos
      </SectionTitle>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((event) => (
          <EventLinkCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}
