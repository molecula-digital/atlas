'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { useEventsData } from '@/hooks/useEventsData'
import { cn } from '@/lib/utils'
import { calendarSurface, type CalendarPlacement } from '@/lib/analytics'
import { EventCardLink } from './EventCardLink'
import { buttonVariants } from '@/components/ui/button-variants'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const MAX_PILLS = 2

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()

  let startWeekday = firstDay.getDay() - 1
  if (startWeekday < 0) startWeekday = 6

  return { daysInMonth, startWeekday }
}

const CELL = 'min-h-14 bg-background p-1.5 md:min-h-24 md:p-2'

function CalendarSkeleton() {
  return (
    <div className="grid grid-cols-7 gap-px bg-border" aria-hidden>
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={i} className={CELL}>
          <div className="size-5 animate-pulse rounded-full bg-elevated md:size-6" />
        </div>
      ))}
    </div>
  )
}

/**
 * Month grid on a hairline-ruled panel. `placement` attributes analytics for
 * which page the calendar is mounted on.
 */
export default function EventCalendar({
  placement = 'events_page',
}: {
  placement?: CalendarPlacement
}) {
  const { events, eventsByDate, status, refetch } = useEventsData()
  const gridSurface = calendarSurface(placement)

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const { daysInMonth, startWeekday } = getMonthDays(year, month)
  const trailing = (7 - ((startWeekday + daysInMonth) % 7)) % 7

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth()
  const todayKey = isCurrentMonth ? now.getDate() : -1

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  const monthCount = Object.entries(eventsByDate).reduce(
    (sum, [key, list]) =>
      key.startsWith(monthPrefix) ? sum + list.length : sum,
    0,
  )

  function prevMonth() {
    if (month === 0) {
      setMonth(11)
      setYear(year - 1)
    } else {
      setMonth(month - 1)
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0)
      setYear(year + 1)
    } else {
      setMonth(month + 1)
    }
  }

  function jumpToCurrentMonth() {
    const n = new Date()
    setYear(n.getFullYear())
    setMonth(n.getMonth())
  }

  const isLoading =
    (status === 'loading' || status === 'idle') && events.length === 0

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-5">
        <div className="min-w-0">
          <h3 className="font-sans text-xl font-semibold leading-tight tracking-[-0.03em] text-primary md:text-2xl">
            {MONTH_NAMES[month]}{' '}
            <span className="font-mono text-sm font-normal tracking-normal text-muted">
              {year}
            </span>
          </h3>
          <p className="mt-1 font-mono text-xs lowercase text-muted">
            {isLoading
              ? 'cargando eventos…'
              : status === 'error'
                ? 'no pudimos cargar los eventos'
                : monthCount === 0
                  ? 'sin eventos este mes'
                  : `${monthCount} evento${monthCount === 1 ? '' : 's'} este mes`}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={jumpToCurrentMonth}
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              aria-label="Saltar a mes actual"
            >
              Hoy
            </button>
          )}
          <button
            type="button"
            onClick={refetch}
            disabled={status === 'loading'}
            className={buttonVariants({
              variant: 'ghost',
              size: 'icon-sm',
              className: 'text-muted',
            })}
            aria-label="Actualizar eventos"
            title="Actualizar eventos"
          >
            <RefreshCw
              className={cn('size-3.5', status === 'loading' && 'animate-spin')}
            />
          </button>
          <button
            type="button"
            onClick={prevMonth}
            className={buttonVariants({ variant: 'outline', size: 'icon-sm' })}
            aria-label="Mes anterior"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className={buttonVariants({ variant: 'outline', size: 'icon-sm' })}
            aria-label="Mes siguiente"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-t border-border">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-1.5 py-2 font-mono text-xs lowercase text-muted md:px-2"
          >
            <span className="md:hidden">{day.charAt(0)}</span>
            <span className="hidden md:inline">{day}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        {isLoading ? (
          <CalendarSkeleton />
        ) : (
          <div className="grid grid-cols-7 gap-px bg-border">
            {Array.from({ length: startWeekday }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className={cn(CELL, 'bg-card')}
                aria-hidden
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const key = toDateKey(year, month, day)
              const dayEvents = eventsByDate[key] ?? []
              const isToday = day === todayKey
              const overflow =
                dayEvents.length > MAX_PILLS ? dayEvents.length - MAX_PILLS : 0
              const hasEvents = dayEvents.length > 0

              return (
                <div
                  key={day}
                  className={cn(
                    CELL,
                    'flex flex-col transition-colors',
                    hasEvents && 'hover:bg-card',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex size-5 items-center justify-center self-start rounded-full font-mono text-[11px] md:size-6 md:text-xs',
                      isToday
                        ? 'bg-accent font-semibold text-accent-foreground'
                        : hasEvents
                          ? 'font-medium text-primary'
                          : 'text-muted',
                    )}
                  >
                    {day}
                  </span>

                  <div className="mt-1 min-h-0 flex-1 space-y-1">
                    {dayEvents.slice(0, MAX_PILLS).map((ev) => (
                      <EventCardLink
                        key={ev.id}
                        event={ev}
                        surface={gridSurface}
                        className="block h-1.5 w-full rounded-full bg-accent transition-colors hover:bg-accent/80 md:h-auto md:truncate md:rounded-md md:bg-accent/12 md:px-1.5 md:py-0.5 md:text-left md:text-[11px] md:font-medium md:leading-4 md:text-accent md:hover:bg-accent/20"
                        title={ev.title}
                        aria-label={ev.title}
                      >
                        <span className="sr-only md:not-sr-only">
                          {ev.title}
                        </span>
                      </EventCardLink>
                    ))}
                    {overflow > 0 && (
                      <span className="block font-mono text-[10px] text-muted md:px-1.5 md:text-[11px]">
                        +{overflow}
                        <span className="hidden md:inline"> más</span>
                      </span>
                    )}
                  </div>
                </div>
              )
            })}

            {Array.from({ length: trailing }).map((_, i) => (
              <div
                key={`trail-${i}`}
                className={cn(CELL, 'bg-card')}
                aria-hidden
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
