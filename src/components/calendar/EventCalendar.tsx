'use client'

import { useState } from 'react'
import { useEventsData } from '@/hooks/useEventsData'
import { cn } from '@/lib/utils'
import { CALENDAR_CELL, CalendarDay } from './CalendarDay'
import { CalendarMonthHeader } from './CalendarMonthHeader'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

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

function CalendarSkeleton() {
  return (
    <div className="grid grid-cols-7 gap-px bg-border" aria-hidden>
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={i} className={CALENDAR_CELL}>
          <div className="size-5 animate-pulse rounded-full bg-elevated md:size-6" />
        </div>
      ))}
    </div>
  )
}

/**
 * Month grid on a hairline-ruled panel.
 */
export default function EventCalendar() {
  const { events, eventsByDate, status, refetch } = useEventsData()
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
      <CalendarMonthHeader
        year={year}
        month={month}
        isCurrentMonth={isCurrentMonth}
        loading={status === 'loading'}
        onPrev={prevMonth}
        onNext={nextMonth}
        onToday={jumpToCurrentMonth}
        onRefresh={refetch}
        summary={
          isLoading
            ? 'cargando eventos…'
            : status === 'error'
              ? 'no pudimos cargar los eventos'
              : monthCount === 0
                ? 'sin eventos este mes'
                : `${monthCount} evento${monthCount === 1 ? '' : 's'} este mes`
        }
      />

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
                className={cn(CALENDAR_CELL, 'bg-card')}
                aria-hidden
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              return (
                <CalendarDay
                  key={day}
                  day={day}
                  events={eventsByDate[toDateKey(year, month, day)] ?? []}
                  isToday={day === todayKey}
                />
              )
            })}

            {Array.from({ length: trailing }).map((_, i) => (
              <div
                key={`trail-${i}`}
                className={cn(CALENDAR_CELL, 'bg-card')}
                aria-hidden
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
