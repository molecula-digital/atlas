import { CalendarDays } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { EventLinkCard } from './EventLinkCard'

/** Related upcoming events for event detail pages (mirrors entry “Mira más”). */
export function OtherEventsSection({ events }: { events: TechEvent[] }) {
  if (events.length === 0) return null

  return (
    <section aria-labelledby="otros-eventos" className="mt-14 md:mt-20">
      <SectionHeader
        id="otros-eventos"
        icon={CalendarDays}
        title="Otros eventos"
        href="/eventos"
        linkLabel="Ver todos"
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventLinkCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}
