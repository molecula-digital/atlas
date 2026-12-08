'use client'

import type { TechEvent } from '@/lib/events'
import {
  ANALYTICS_EVENTS,
  type AnalyticsEvent,
  type CalendarProvider,
  type DirectoryCta,
  type EntrySurface,
  type EventLinkType,
  type EventSurface,
  type ShareContentType,
  type WhatsAppSurface,
} from '@/lib/analytics-events'

type TrackData = Record<string, unknown>

declare global {
  interface Window {
    /** Umami's tracker, loaded in production by the frontend layout. */
    umami?: {
      track: (
        event: string,
        data?: Record<string, string | number | boolean>,
      ) => void
    }
  }
}

/**
 * Sends one custom event to Umami. In development the script is not loaded,
 * so events are logged to the console instead. Only strings, numbers and
 * booleans are sent (empty ones and anything else, such as a File, are
 * dropped), and long strings are cut so one odd value cannot bloat Umami.
 */
function track(event: AnalyticsEvent, data: TrackData = {}) {
  if (typeof window === 'undefined') return
  const clean: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      if (value) clean[key] = value.slice(0, 200)
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      clean[key] = value
    }
  }
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[analytics]', event, clean)
    return
  }
  try {
    window.umami?.track(event, clean)
  } catch {
    // Analytics must never break the page.
  }
}

/** Only the fields worth breaking down by; titles and dates stay out. */
function eventData(event: TechEvent) {
  return { event_slug: event.slug, modality: event.modality }
}

/**
 * Why an action did not complete. These need different responses, so they must
 * not collapse into one "it failed":
 *   - `response`  the server answered and rejected us
 *   - `network`   the request never arrived (offline, DNS, blocked)
 *   - `validation` we rejected it ourselves, before any request
 */
export type FailureKind = 'response' | 'network' | 'validation'

/**
 * An action the user asked for did not complete.
 *
 * `reason` is the API's own error string. It is the server's wording rather
 * than a value from this file, so treat it as a diagnostic to read, not a
 * dimension to build a metric on — the wording can change without warning.
 */
export function captureRequestFailed(
  event: AnalyticsEvent,
  {
    status,
    reason,
    kind,
  }: {
    /** HTTP status, or null when no response was received. */
    status: number | null
    reason?: string | null
    /** Defaults from `status`; pass it for failures that skipped the request. */
    kind?: FailureKind
  },
  properties?: TrackData,
) {
  track(event, {
    ...properties,
    status: status ?? undefined,
    reason,
    kind: kind ?? (status === null ? 'network' : 'response'),
  })
}

/**
 * Reads the error message out of a failed response without disturbing the
 * caller's own parsing — every call site here has already read, or is about to
 * read, the same body.
 */
export async function readErrorReason(
  response: Response,
): Promise<string | null> {
  try {
    const body = (await response.clone().json()) as { error?: unknown }
    return typeof body.error === 'string' ? body.error : null
  } catch {
    return null
  }
}

/**
 * A user picked an event out of a listing. Fires on the *listing* surface, so
 * comparing `surface` answers which discovery path people actually use.
 */
export function captureEventCardClicked(
  event: TechEvent,
  surface: EventSurface,
  destination: 'page' | 'modal',
) {
  track(ANALYTICS_EVENTS.eventCardClicked, {
    ...eventData(event),
    surface,
    destination,
  })
}

/**
 * Event details were actually shown on the detail page.
 */
export function captureEventViewed(event: TechEvent, surface: EventSurface) {
  track(ANALYTICS_EVENTS.eventViewed, { ...eventData(event), surface })
}

/** The user left for the external registration page. */
export function captureEventRegistrationStarted(
  event: TechEvent,
  surface: EventSurface,
) {
  track(ANALYTICS_EVENTS.eventRegistrationStarted, {
    ...eventData(event),
    surface,
  })
}

export function captureEventAddedToCalendar(
  event: TechEvent,
  provider: CalendarProvider,
  surface: EventSurface,
) {
  track(ANALYTICS_EVENTS.eventAddedToCalendar, {
    ...eventData(event),
    provider,
    surface,
  })
}

/**
 * A link off the event page was followed. Worth separating by `link_type`:
 * a maps click on an in-person event is attendance intent, and a meet link
 * click is about as close to attendance as we can observe.
 */
export function captureEventLinkClicked(
  event: TechEvent,
  linkType: EventLinkType,
  surface: EventSurface,
) {
  track(ANALYTICS_EVENTS.eventExternalLinkClicked, {
    ...eventData(event),
    link_type: linkType,
    surface,
  })
}

export function captureContentShared(
  method: 'shared' | 'copied',
  contentType: ShareContentType | undefined,
  contentId: string | undefined,
) {
  track(ANALYTICS_EVENTS.contentShared, {
    method,
    content_type: contentType,
    content_id: contentId,
  })
}

/**
 * A directory entry was picked out of a listing on the home page.
 *
 * Fires on the *listing*, so `surface` answers whether the curated Destacados
 * tiles or the raw Últimos registros strip actually earns its place — and,
 * against `directory_cta_clicked`, whether either beats just sending people to
 * the directory.
 */
export function captureEntryCardClicked(
  entry: {
    slug: string
    name: string
    entryType: string
    city?: string | null
  },
  surface: EntrySurface,
) {
  track(ANALYTICS_EVENTS.entryCardClicked, {
    entry_slug: entry.slug,
    entry_type: entry.entryType,
    city: entry.city,
    surface,
  })
}

/** Someone chose to browse the whole directory instead of a specific entry. */
export function captureDirectoryCtaClicked(cta: DirectoryCta) {
  track(ANALYTICS_EVENTS.directoryCtaClicked, { cta })
}

/** A WhatsApp join link was followed, from one of several placements. */
export function captureWhatsAppJoinStarted(surface: WhatsAppSurface) {
  track(ANALYTICS_EVENTS.whatsappCommunityJoinStarted, { surface })
}

/**
 * The WhatsApp invite toast appeared. Read against
 * `whatsapp_community_join_started` with `surface: invite_toast` for its
 * conversion, and against `whatsapp_invite_dismissed` for how often it is
 * waved away.
 */
export function captureWhatsAppInviteShown() {
  track(ANALYTICS_EVENTS.whatsappInviteShown)
}

/** The WhatsApp invite toast was closed without joining. */
export function captureWhatsAppInviteDismissed() {
  track(ANALYTICS_EVENTS.whatsappInviteDismissed)
}

export function captureJobApplicationStarted(job: {
  slug: string
  title: string
  company?: string | null
  modality?: string | null
}) {
  track(ANALYTICS_EVENTS.jobApplicationStarted, {
    job_slug: job.slug,
    company: job.company,
    modality: job.modality,
  })
}

// Re-exported so components have a single analytics import.
export {
  ANALYTICS_EVENTS,
  DIRECTORY_CTA,
  ENTRY_SURFACE,
  EVENT_SURFACE,
  WHATSAPP_SURFACE,
} from '@/lib/analytics-events'
export type {
  AnalyticsEvent,
  CalendarProvider,
  DirectoryCta,
  EntrySurface,
  EventLinkType,
  EventSurface,
  ShareContentType,
  WhatsAppSurface,
} from '@/lib/analytics-events'
