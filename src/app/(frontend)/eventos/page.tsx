import type { Metadata } from 'next'
import { CalendarDays, CalendarRange, History } from 'lucide-react'
import EventCalendar from '@/components/calendar/EventCalendar'
import { PastEventsTimeline } from '@/components/calendar/PastEventsTimeline'
import { UpcomingEventsSchedule } from '@/components/calendar/UpcomingEventsSchedule'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { buttonVariants } from '@/components/ui/button-variants'
import { EVENT_SURFACE } from '@/lib/analytics-events'
import {
  eventDocToTechEvent,
  getEventDateToday,
  selectPastEvents,
  selectUpcomingEvents,
} from '@/lib/events'
import {
  countEventsInYear,
  getPastEventDocs,
  getUpcomingEventDocs,
} from '@/lib/payload'
import { SITE_URL } from '@/config'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Eventos Tech en Sinaloa',
  description:
    'Meetups, talleres, hackatones y conferencias tech en Sinaloa, México.',
  alternates: { canonical: `${SITE_URL}/eventos` },
  openGraph: {
    title: 'Eventos Tech en Sinaloa',
    description:
      'Meetups, talleres, hackatones y conferencias tech en Sinaloa, México.',
    url: `${SITE_URL}/eventos`,
  },
  twitter: { card: 'summary_large_image' },
}

const CALENDAR_ANCHOR = 'calendario'
/** Deep link to the past-events archive (`/eventos#historial`). */
const PAST_EVENTS_ANCHOR = 'historial'

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col-reverse px-4 py-3.5 md:px-5">
      <dt className="mt-1.5 font-mono text-xs lowercase text-muted">{label}</dt>
      <dd className="font-sans text-2xl font-semibold leading-none tracking-[-0.035em] text-primary">
        {value}
      </dd>
    </div>
  )
}

export default async function EventosPage() {
  // Two date-bounded queries (not one capped list of everything), so a long
  // archive of past events can never push the upcoming ones out.
  const today = getEventDateToday()
  const year = today.slice(0, 4)
  const [upcomingResult, pastResult, thisYear] = await Promise.all([
    getUpcomingEventDocs(today),
    getPastEventDocs(today),
    countEventsInYear(year),
  ])
  const upcoming = selectUpcomingEvents(
    upcomingResult.docs.map(eventDocToTechEvent),
    today,
  )
  const past = selectPastEvents(pastResult.docs.map(eventDocToTechEvent), today)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Eventos Tech en Sinaloa',
            description:
              'Meetups, talleres, hackatones y conferencias tech en Sinaloa, México.',
            url: `${SITE_URL}/eventos`,
          }),
        }}
      />

      <div className="flex flex-col gap-8 pb-12 md:pb-14">
        <PageHeader
          className="pb-0 md:pb-0"
          breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Eventos' }]}
          icon={CalendarDays}
          title="Eventos tech en Sinaloa"
          description="Meetups, talleres, hackatones y conferencias. Revisa lo que viene, explora el mes o repasa lo que ya pasó."
          actions={
            <>
              <a
                href={`#${CALENDAR_ANCHOR}`}
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                Ver calendario
                <ArrowChip />
              </a>
              {past.length > 0 && (
                <a
                  href={`#${PAST_EVENTS_ANCHOR}`}
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'md',
                  })}
                >
                  Lo que ya pasó
                </a>
              )}
            </>
          }
        />

        <dl className="grid w-full max-w-md grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card">
          <Stat value={upcomingResult.totalDocs} label="próximos" />
          <Stat value={thisYear} label={`en ${year}`} />
          <Stat value={pastResult.totalDocs} label="realizados" />
        </dl>
      </div>

      <section aria-labelledby="proximos-eventos">
        <SectionHeader
          id="proximos-eventos"
          icon={CalendarDays}
          title="Próximos eventos"
        />
        <UpcomingEventsSchedule
          events={upcoming}
          surface={EVENT_SURFACE.eventsPageCalendarSidebar}
        />
      </section>

      <section
        id={CALENDAR_ANCHOR}
        aria-labelledby="calendario-eventos"
        className="mt-14 scroll-mt-20 md:mt-20"
      >
        <SectionHeader
          id="calendario-eventos"
          icon={CalendarRange}
          title="Calendario"
          description="Explora el mes y salta a cualquier evento."
        />
        <EventCalendar />
      </section>

      {past.length > 0 && (
        <section
          id={PAST_EVENTS_ANCHOR}
          aria-labelledby="eventos-pasados"
          className="mt-14 scroll-mt-20 md:mt-20"
        >
          <SectionHeader
            id="eventos-pasados"
            icon={History}
            title="Lo que ya pasó"
            description="Meetups, talleres y conferencias que ya dejaron huella."
          />
          <PastEventsTimeline events={past} />
        </section>
      )}
    </>
  )
}
