'use client'

import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { formatEventDateBadge, getEventPath } from '@/lib/events'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  EVENT_SURFACE,
  captureEventCardClicked,
  capturePastEventsExpanded,
} from '@/lib/analytics'
import { cn } from '@/lib/utils'
import EventTypeBadge from './EventTypeBadge'
import { EventSquareThumb } from './EventSquareThumb'

const INITIAL_VISIBLE = 6

function TimelineRow({ event }: { event: TechEvent }) {
  const { day, month } = formatEventDateBadge(event.date)
  const meta = [event.organizer, event.location].filter(Boolean)

  return (
    <li>
      <a
        href={getEventPath(event.slug)}
        onClick={() =>
          captureEventCardClicked(event, EVENT_SURFACE.eventsPagePastTimeline)
        }
        className="group flex items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-card focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-6"
      >
        <span className="w-12 shrink-0 font-mono text-xs lowercase text-muted">
          {day.padStart(2, '0')} {month}
        </span>

        <EventSquareThumb
          event={event}
          className="hidden size-10 rounded-lg sm:block"
        />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium tracking-[-0.01em] text-primary">
            {event.title}
          </span>
          {meta.length > 0 && (
            <span className="mt-0.5 block truncate font-mono text-xs lowercase text-muted">
              {meta.join(' / ')}
            </span>
          )}
        </span>

        <EventTypeBadge
          isInPerson={event.isInPerson}
          className="hidden sm:inline-flex"
        />
        <ArrowRight
          className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden
        />
      </a>
    </li>
  )
}

/** Past events as compact rows, grouped by year, newest first. */
export function PastEventsTimeline({ events }: { events: TechEvent[] }) {
  const [expanded, setExpanded] = useState(false)
  const hasMore = events.length > INITIAL_VISIBLE
  const visible = expanded ? events : events.slice(0, INITIAL_VISIBLE)

  const totals = new Map<string, number>()
  for (const event of events) {
    const year = event.date.slice(0, 4)
    totals.set(year, (totals.get(year) ?? 0) + 1)
  }

  const groups: { year: string; events: TechEvent[] }[] = []
  for (const event of visible) {
    const year = event.date.slice(0, 4)
    const last = groups[groups.length - 1]
    if (last && last.year === year) last.events.push(event)
    else groups.push({ year, events: [event] })
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {groups.map((group, index) => {
          const total = totals.get(group.year) ?? group.events.length
          return (
            <section
              key={group.year}
              aria-label={`Eventos de ${group.year}`}
              className={cn(index > 0 && 'border-t border-border')}
            >
              <h3 className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5 font-mono text-xs lowercase text-muted md:px-6">
                <span className="text-secondary">{group.year}</span>
                <span>
                  {total} evento{total === 1 ? '' : 's'}
                </span>
              </h3>
              <ol className="divide-y divide-border">
                {group.events.map((event) => (
                  <TimelineRow key={event.id} event={event} />
                ))}
              </ol>
            </section>
          )
        })}
      </div>

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (!expanded) capturePastEventsExpanded()
              setExpanded((v) => !v)
            }}
            aria-expanded={expanded}
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            {expanded
              ? 'Mostrar menos'
              : `Mostrar más (${events.length - INITIAL_VISIBLE})`}
            <ChevronDown
              className={cn(
                'size-4 transition-transform',
                expanded && 'rotate-180',
              )}
              aria-hidden
            />
          </button>
        </div>
      )}
    </div>
  )
}
