import type {
  LumaCalendarItemsResponse,
  LumaEventDetailResponse,
  LumaListPeriod,
} from './types'

const LUMA_API_BASE = 'https://api.lu.ma'

// Luma's edge answers 429 to every request carrying Node's default
// `User-Agent: node`, even the first one, so a browser-like agent is required.
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
const MAX_ATTEMPTS = 3

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export class LumaApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: string,
  ) {
    super(message)
    this.name = 'LumaApiError'
  }
}

async function lumaFetch<T>(
  path: string,
  params: Record<string, string | undefined>,
): Promise<T> {
  const url = new URL(path, LUMA_API_BASE)
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') url.searchParams.set(key, value)
  }

  let res: Response
  for (let attempt = 1; ; attempt++) {
    res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
      // Calendar feeds change; never serve a stale Next fetch cache.
      cache: 'no-store',
    })
    if (res.status !== 429 || attempt >= MAX_ATTEMPTS) break
    // Real rate limiting: wait as told (capped), or back off 2s, 4s.
    const retryAfter = Number(res.headers.get('retry-after'))
    await sleep(
      Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter, 30) * 1000
        : 2000 * attempt,
    )
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new LumaApiError(
      `Luma API ${res.status} for ${url.pathname}`,
      res.status,
      body.slice(0, 500),
    )
  }

  return (await res.json()) as T
}

export async function listCalendarItems(options: {
  calendarId: string
  period: LumaListPeriod
  paginationLimit?: number
  paginationCursor?: string
}): Promise<LumaCalendarItemsResponse> {
  const { calendarId, period, paginationLimit = 50, paginationCursor } = options

  return lumaFetch<LumaCalendarItemsResponse>('/calendar/get-items', {
    calendar_api_id: calendarId,
    period,
    pagination_limit: String(paginationLimit),
    pagination_cursor: paginationCursor,
  })
}

/**
 * Walk every page for a period. Luma returns at most ~50 items per page;
 * past calendars can grow without bound so the caller should set a sane cap.
 */
export async function listAllCalendarItems(options: {
  calendarId: string
  period: LumaListPeriod
  maxPages?: number
  paginationLimit?: number
}): Promise<LumaCalendarItemsResponse['entries']> {
  const { calendarId, period, maxPages = 20, paginationLimit = 50 } = options
  const entries: LumaCalendarItemsResponse['entries'] = []
  let cursor: string | undefined
  let pages = 0

  while (pages < maxPages) {
    const page = await listCalendarItems({
      calendarId,
      period,
      paginationLimit,
      paginationCursor: cursor,
    })
    entries.push(...(page.entries ?? []))
    pages += 1
    if (!page.has_more || !page.next_cursor) break
    cursor = page.next_cursor
  }

  return entries
}

export async function getEventDetail(
  eventId: string,
): Promise<LumaEventDetailResponse> {
  return lumaFetch<LumaEventDetailResponse>('/event/get', {
    event_api_id: eventId,
  })
}

const CALENDAR_ID_PATTERN = /^cal-[A-Za-z0-9]+$/

type LumaUrlResponse = {
  kind?: string
  forward_to?: string
  data?: { calendar?: { api_id?: string; name?: string } }
}

/**
 * Turn what an editor pastes (a `cal-…` id, `luma.com/some-slug`, a full
 * calendar URL) into the calendar's `cal-…` id. Vanity slugs go through Luma's
 * URL resolver, which can answer with a redirect to a renamed slug. Returns
 * null when the input is not a Luma calendar.
 */
export async function resolveCalendarId(
  input: string,
): Promise<{ calendarId: string; name?: string } | null> {
  const trimmed = input.trim()
  if (CALENDAR_ID_PATTERN.test(trimmed)) return { calendarId: trimmed }

  let path = trimmed
    .replace(/^https?:\/\//i, '')
    .replace(/^(www\.)?(lu\.ma|luma\.com)\/?/i, '')
    .replace(/[?#].*$/, '')
    .replace(/^\/+|\/+$/g, '')

  const direct = path.match(/^calendar\/(cal-[A-Za-z0-9]+)$/)
  if (direct) return { calendarId: direct[1] }
  if (!path || path.includes(' ')) return null

  for (let hops = 0; hops < 3; hops++) {
    let res: LumaUrlResponse
    try {
      res = await lumaFetch<LumaUrlResponse>('/url', { url: path })
    } catch (err) {
      if (err instanceof LumaApiError && err.status === 404) return null
      throw err
    }
    if (res.kind === 'calendar' && res.data?.calendar?.api_id) {
      return {
        calendarId: res.data.calendar.api_id,
        name: res.data.calendar.name,
      }
    }
    if (res.kind !== 'redirect' || !res.forward_to) return null
    path = res.forward_to.replace(/^\/+/, '')
  }
  return null
}
