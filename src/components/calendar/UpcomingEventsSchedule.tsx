'use client'

import { CalendarDays, Mail } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import type { EventSurface } from '@/lib/analytics'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'
import { ScheduleRow } from './ScheduleRow'

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]
function groupByMonth(events: TechEvent[]) {
  const groups: { key: string; label: string; events: TechEvent[] }[] = []
  for (const event of events) {
    const key = event.date.slice(0, 7)
    let group = groups[groups.length - 1]
    if (!group || group.key !== key) {
      const [y, m] = key.split('-').map(Number)
      group = { key, label: `${MONTHS[m - 1] ?? ''} ${y}`, events: [] }
      groups.push(group)
    }
    group.events.push(event)
  }
  return groups
}

/**
 * Upcoming events as schedule rows (mono date · big title · place and type),
 * grouped by month inside one hairline-ruled panel.
 */
export function UpcomingEventsSchedule({
  events,
  surface,
  className,
}: {
  /** Upcoming events, soonest first. */
  events: TechEvent[]
  /** Discovery-path attribution for row and register clicks. */
  surface: EventSurface
  className?: string
}) {
  if (events.length === 0) {
    return (
      <div
        className={cn(
          'flex flex-col items-start gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center md:p-8',
          className,
        )}
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-muted">
          <CalendarDays className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-primary">
            Sin eventos próximos por ahora
          </p>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-secondary">
            ¿Conoces algún evento tech en Sinaloa? Ayúdanos a mantener el
            calendario actualizado.
          </p>
        </div>
        <a
          href="mailto:alfonso@molecula.digital?subject=Sugerencia de evento para Tech Atlas"
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          <Mail className="size-4" />
          Sugerir un evento
        </a>
      </div>
    )
  }

  const groups = groupByMonth(events)

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card',
        className,
      )}
    >
      {groups.map((group, index) => (
        <section
          key={group.key}
          aria-label={group.label}
          className={cn(index > 0 && 'border-t border-border')}
        >
          <h3 className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5 font-mono text-xs lowercase text-muted md:px-6">
            <span className="text-secondary">{group.label}</span>
            <span>
              {group.events.length} evento
              {group.events.length === 1 ? '' : 's'}
            </span>
          </h3>
          <ol className="divide-y divide-border">
            {group.events.map((event) => (
              <ScheduleRow key={event.id} event={event} surface={surface} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
