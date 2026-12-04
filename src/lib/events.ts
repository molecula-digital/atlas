import type { Event } from '@/payload-types'
import { EVENT_TIMEZONE } from '@/config'
import { toExternalHref } from '@/lib/external-url'
import { extractImageUrl } from '@/lib/format'
import { slugify } from '@/lib/slug'

/**
 * Wall-clock times on events: "6:30 PM", "18:30", or an ISO timestamp.
 * Returns null when the value is absent or unrecognised.
 */
export function parseClockTime(
  time: string | undefined,
): { hour: number; minute: number } | null {
  if (!time) return null
  const value = time.trim()

  const isoTime = value.match(/T(\d{2}):(\d{2})/)
  if (isoTime) {
    return clock(Number(isoTime[1]), Number(isoTime[2]))
  }

  const twelveHour = value.match(
    /^(\d{1,2})(?::(\d{2}))?\s*([AaPp])\.?[Mm]\.?$/,
  )
  if (twelveHour) {
    const hour =
      (Number(twelveHour[1]) % 12) +
      (twelveHour[3].toLowerCase() === 'p' ? 12 : 0)
    return clock(hour, Number(twelveHour[2] ?? 0))
  }

  const twentyFourHour = value.match(/^(\d{1,2}):(\d{2})/)
  if (twentyFourHour) {
    return clock(Number(twentyFourHour[1]), Number(twentyFourHour[2]))
  }

  return null
}

function clock(
  hour: number,
  minute: number,
): { hour: number; minute: number } | null {
  if (hour > 23 || minute > 59) return null
  return { hour, minute }
}

export interface TechEvent {
  id: string
  slug: string
  title: string
  organizer: string
  date: string
  startTime: string
  endTime: string
  /** Plain-text description for meta tags, JSON-LD, and compact previews. */
  description: string
  /** Lexical rich text for the Acerca de section (headings, lists, links). */
  descriptionRich?: Event['description']
  url: string
  location: string
  mapsUrl: string
  modality: string
  isInPerson: boolean
  meetLink: string
  image?: string | null
  registerUrl: string
  /** Set when the event was imported from a Luma calendar. */
  externalSource?: 'luma' | null
  externalCalendarId?: string | null
  externalCalendarName?: string | null
}

export function isLumaImportedEvent(
  event: Pick<TechEvent, 'externalSource'>,
): boolean {
  return event.externalSource === 'luma'
}

/** Current calendar date in the timezone where events take place. */
export function getEventDateToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: EVENT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  )

  return `${values.year}-${values.month}-${values.day}`
}

/**
 * Registration closes on the calendar day after an event.
 * Comparing date keys keeps registration open for the event's entire local day.
 */
export function isPastEventDate(
  eventDate: string,
  today = getEventDateToday(),
): boolean {
  return eventDate.split('T')[0] < today
}

export function getEventPath(slug: string): string {
  return `/eventos/${slug}`
}

function getImageUrl(doc: Event): string | null {
  const uploaded = extractImageUrl(doc.image)
  if (uploaded) return uploaded
  if (typeof doc.externalImageUrl === 'string' && doc.externalImageUrl.trim()) {
    return doc.externalImageUrl.trim()
  }
  return null
}

function lexicalToPlainText(data: Event['description']): string {
  if (!data?.root?.children) return ''
  function extractText(node: { text?: string; children?: unknown[] }): string {
    if (typeof node.text === 'string') return node.text
    if (Array.isArray(node.children)) {
      return node.children
        .map((child) =>
          extractText(child as { text?: string; children?: unknown[] }),
        )
        .join('')
    }
    return ''
  }
  return data.root.children
    .map((child) =>
      extractText(child as { text?: string; children?: unknown[] }),
    )
    .join('\n')
    .trim()
}

/**
 * Wall-clock time in the site timezone (Sinaloa), not the viewer's browser.
 * Plain strings pass through; ISO timestamps are formatted in that timezone.
 */
export function payloadTimeAsStored(value: string | null | undefined): string {
  if (!value) return ''
  if (!value.includes('T')) return value

  return new Intl.DateTimeFormat('en-US', {
    timeZone: EVENT_TIMEZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(value))
}

export function eventDocToTechEvent(doc: Event): TechEvent {
  const date = (doc.date || '').split('T')[0]
  const titleSlug = doc.title ? slugify(doc.title) : ''
  const fallbackSlug = titleSlug
    ? `${titleSlug}${date ? `-${date}` : ''}`
    : String(doc.id)
  const description = lexicalToPlainText(doc.description)

  return {
    id: String(doc.id),
    slug: (doc as Event & { slug?: string }).slug || fallbackSlug,
    title: doc.title,
    organizer: doc.organizer || '',
    date: (doc.date || '').split('T')[0],
    startTime: payloadTimeAsStored(doc.startTime),
    endTime: payloadTimeAsStored(doc.endTime),
    description,
    descriptionRich: description ? (doc.description ?? undefined) : undefined,
    url: toExternalHref(doc.url) || '',
    location: doc.location || '',
    mapsUrl: toExternalHref(doc.mapsUrl) || '',
    modality: doc.modality || 'in-person',
    isInPerson: doc.modality === 'in-person',
    meetLink: toExternalHref(doc.meetLink) || '',
    image: getImageUrl(doc),
    registerUrl: toExternalHref(doc.registerUrl) || '',
    externalSource: doc.externalSource ?? null,
    externalCalendarId: doc.externalCalendarId ?? null,
    externalCalendarName: doc.externalCalendarName ?? null,
  }
}

// Fixed table instead of toLocaleDateString — ICU output differs between Node and
// browsers ("sept" vs "sep"), which shows up as a hydration mismatch.
const MONTH_ABBR = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]

export function formatEventDateBadge(dateStr: string): {
  day: string
  month: string
} {
  const [, m, d] = dateStr.split('-').map(Number)
  return {
    day: String(d),
    month: MONTH_ABBR[(m - 1) % 12] ?? '',
  }
}

/** Capitalized 3-letter month for the calendar tile (e.g. "Ago"). */
export function formatEventMonthShort(dateStr: string): string {
  const { month } = formatEventDateBadge(dateStr)
  return month ? month.charAt(0).toUpperCase() + month.slice(1) : ''
}

/** Full weekday + date in Spanish (e.g. "Sábado, 29 de agosto"). */
export function formatEventDateLong(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const formatted = date.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

/** Time range with spaced dash (e.g. "8:00 AM - 7:30 PM"). */
export function formatEventTimeRange(
  startTime: string,
  endTime: string,
): string {
  if (startTime && endTime) return `${startTime} - ${endTime}`
  return startTime || endTime
}

function localDateKey(now: Date): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export type EventTimingLabel = 'hoy' | 'en_curso'

/**
 * "En curso" while the event window is active on the event's calendar day,
 * otherwise "Hoy" when that day is today. Day comparison uses the site
 * timezone (Sinaloa); the live window uses the viewer's local clock.
 */
export function getEventTimingLabel(
  event: Pick<TechEvent, 'date' | 'startTime' | 'endTime'>,
  now = new Date(),
): EventTimingLabel | null {
  const eventDate = event.date.split('T')[0]
  // Event dates are Mazatlan calendar days — match against that, not UTC/local
  // midnight drift from toISOString().
  if (eventDate !== getEventDateToday(now)) return null

  const start = parseClockTime(event.startTime)
  if (start) {
    // Build the window on the viewer's local calendar day that corresponds to
    // "today" in the event timezone when possible; fall back to local today.
    const todayLocal = localDateKey(now)
    const [y, m, d] = (todayLocal === eventDate ? todayLocal : eventDate)
      .split('-')
      .map(Number)
    const startAt = new Date(y, m - 1, d, start.hour, start.minute, 0, 0)
    const end = parseClockTime(event.endTime)
    const endAt = end
      ? new Date(y, m - 1, d, end.hour, end.minute, 0, 0)
      : new Date(startAt.getTime() + 60 * 60 * 1000)

    if (now >= startAt && now <= endAt) return 'en_curso'
  }

  return 'hoy'
}

/** Events from `today` onward, soonest first. Pass the day explicitly so it stays pure. */
export function selectUpcomingEvents(
  events: TechEvent[],
  today: string,
): TechEvent[] {
  return events
    .filter((ev) => ev.date >= today)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
    )
}

/** Events before `today`, most recent first. Pass the day explicitly so it stays pure. */
export function selectPastEvents(
  events: TechEvent[],
  today: string,
): TechEvent[] {
  return events
    .filter((ev) => ev.date < today)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime),
    )
}

/**
 * Other upcoming events for a detail page.
 * Excludes the current event by id (and slug as a safety net). Never includes past events.
 */
export function selectOtherEvents(
  events: TechEvent[],
  options: {
    excludeId: string
    excludeSlug?: string
    today: string
    limit?: number
  },
): TechEvent[] {
  const { excludeId, excludeSlug, today, limit = 3 } = options
  const others = events.filter(
    (ev) => ev.id !== excludeId && (!excludeSlug || ev.slug !== excludeSlug),
  )
  return selectUpcomingEvents(others, today).slice(0, limit)
}

export function groupEventsByDate(
  events: TechEvent[],
): Record<string, TechEvent[]> {
  const map: Record<string, TechEvent[]> = {}
  for (const ev of events) {
    const dateKey = ev.date?.split('T')[0]
    if (!dateKey) continue
    if (!map[dateKey]) map[dateKey] = []
    map[dateKey].push(ev)
  }
  return map
}
