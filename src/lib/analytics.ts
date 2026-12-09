'use client'

import type { TechEvent } from '@/lib/events'
import {
  ANALYTICS_EVENTS,
  type AnalyticsEvent,
  type CalendarProvider,
  type DirectoryCta,
  type DirectoryFilterKind,
  type EntryLinkType,
  type EntrySurface,
  type EventLinkType,
  type EventSurface,
  type MapPanelCta,
  type MapSurface,
  type NavLocation,
  type NewsSurface,
  type SearchSurface,
  type ShareContentType,
  type SignupSurface,
  type UnsubscribeMethod,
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
 * `reason` is the API's own error string. It can echo what the user typed, so
 * it is never sent to Umami: it only reaches the dev console, to read while
 * debugging. `status` and `kind` are the dimensions to build metrics on.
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
  if (reason && process.env.NODE_ENV !== 'production') {
    console.debug('[analytics] failure reason', event, reason)
  }
  track(event, {
    ...properties,
    status: status ?? undefined,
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
) {
  track(ANALYTICS_EVENTS.eventCardClicked, { ...eventData(event), surface })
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
) {
  track(ANALYTICS_EVENTS.eventExternalLinkClicked, {
    ...eventData(event),
    link_type: linkType,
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

export function captureJobApplicationStarted(job: {
  slug: string
  modality?: string | null
}) {
  track(ANALYTICS_EVENTS.jobApplicationStarted, {
    job_slug: job.slug,
    modality: job.modality,
  })
}

/** Length bucket for a search query. The text itself is never sent. */
function queryBucket(query: string): string {
  const length = query.trim().length
  if (length <= 3) return '2-3'
  if (length <= 8) return '4-8'
  return '9+'
}

// ---- Sign-up funnel -------------------------------------------------------

/** Someone clicked a "Agrega tu perfil" style call to action. */
export function captureSignupCtaClicked(surface: SignupSurface) {
  track(ANALYTICS_EVENTS.signupCtaClicked, { surface })
}

/** Someone clicked "continue with Google". `from` is a path key, never a URL. */
export function captureSignInStarted(
  variant: 'page' | 'compact',
  from: string,
) {
  track(ANALYTICS_EVENTS.signInStarted, { variant, from })
}

/** Back from Google with a session. Fired once per browser session. */
export function captureSignedIn(isNewUser: boolean) {
  track(ANALYTICS_EVENTS.signedIn, {
    is_new_user: isNewUser,
    provider: 'google',
  })
}

/** The submit wizard moved past its first step. */
export function captureWizardStarted(entryType: string) {
  track(ANALYTICS_EVENTS.submitWizardStarted, { entry_type: entryType })
}

/** A wizard step was completed; the last step reached shows where people stop. */
export function captureWizardStepCompleted(step: number, entryType: string) {
  track(ANALYTICS_EVENTS.submitWizardStepCompleted, {
    step,
    entry_type: entryType,
  })
}

/** An entry was accepted by the server (it still waits for review). */
export function captureDirectoryEntrySubmitted(props: {
  entryType: string
  city?: string | null
  hasImages: boolean
}) {
  track(ANALYTICS_EVENTS.directoryEntrySubmitted, {
    entry_type: props.entryType,
    city: props.city,
    has_images: props.hasImages,
  })
}

export function captureDirectoryEntryUpdated(entryType: string) {
  track(ANALYTICS_EVENTS.directoryEntryUpdated, { entry_type: entryType })
}

export function captureJobSubmitted(props: TrackData) {
  track(ANALYTICS_EVENTS.jobSubmitted, props)
}

export function captureJobUpdated(props: TrackData) {
  track(ANALYTICS_EVENTS.jobUpdated, props)
}

export function captureProfileUpdated(props: {
  hasAvatar: boolean
  hasBio: boolean
  hasLinks: boolean
}) {
  track(ANALYTICS_EVENTS.profileUpdated, {
    has_avatar: props.hasAvatar,
    has_bio: props.hasBio,
    has_links: props.hasLinks,
  })
}

export function captureNewsletterFormStarted(source: string) {
  track(ANALYTICS_EVENTS.newsletterFormStarted, { source })
}

export function captureNewsletterSubscribed(source: string) {
  track(ANALYTICS_EVENTS.newsletterSubscribed, { source })
}

export function captureNewsletterUnsubscribed(method: UnsubscribeMethod) {
  track(ANALYTICS_EVENTS.newsletterUnsubscribed, { method })
}

// ---- Directory and search -------------------------------------------------

/** A directory filter was toggled. For `sector`, `value` is the enum label. */
export function captureDirectoryFilterApplied(
  filter: DirectoryFilterKind,
  value: string,
  action: 'add' | 'remove' | 'set',
) {
  track(ANALYTICS_EVENTS.directoryFilterApplied, { filter, value, action })
}

export function captureDirectorySortChanged(sort: string) {
  track(ANALYTICS_EVENTS.directorySortChanged, { sort })
}

/** A search was sent to the full directory (Enter or the button). */
export function captureSearchSubmitted(
  surface: SearchSurface,
  query: string,
  hadHits: boolean,
) {
  track(ANALYTICS_EVENTS.searchSubmitted, {
    surface,
    query_length: queryBucket(query),
    had_hits: hadHits,
  })
}

/** A live-search result was opened. `position` starts at 1. */
export function captureSearchResultClicked(
  surface: SearchSurface,
  hitType: string,
  position: number,
) {
  track(ANALYTICS_EVENTS.searchResultClicked, {
    surface,
    hit_type: hitType,
    position,
  })
}

/** A search found nothing. Fire once per query, not per keystroke. */
export function captureSearchNoResults(surface: SearchSurface, query: string) {
  track(ANALYTICS_EVENTS.searchNoResults, {
    surface,
    query_length: queryBucket(query),
  })
}

/** An outbound link on an entry page was followed. */
export function captureEntryLinkClicked(
  linkType: EntryLinkType,
  entry: { slug: string; entryType: string },
) {
  track(ANALYTICS_EVENTS.entryLinkClicked, {
    link_type: linkType,
    entry_slug: entry.slug,
    entry_type: entry.entryType,
  })
}

// ---- Map ------------------------------------------------------------------

export function captureMapMunicipalitySelected(
  municipality: string,
  surface: MapSurface,
  entriesCount: number,
) {
  track(ANALYTICS_EVENTS.mapMunicipalitySelected, {
    municipality,
    surface,
    entries:
      entriesCount > 10
        ? '11+'
        : entriesCount > 3
          ? '4-10'
          : String(entriesCount),
  })
}

export function captureMapPanelCtaClicked(
  cta: MapPanelCta,
  municipality: string,
) {
  track(ANALYTICS_EVENTS.mapPanelCtaClicked, { cta, municipality })
}

// ---- News, calendar, community, chrome ------------------------------------

export function captureNewsCardClicked(
  category: string | null | undefined,
  surface: NewsSurface,
) {
  track(ANALYTICS_EVENTS.newsCardClicked, { category, surface })
}

export function captureNewsCategoryFiltered(category: string) {
  track(ANALYTICS_EVENTS.newsCategoryFiltered, { category })
}

export function captureNewsSourceClicked(category: string | null | undefined) {
  track(ANALYTICS_EVENTS.newsSourceClicked, { category })
}

export function captureCalendarMonthChanged(direction: 'prev' | 'next') {
  track(ANALYTICS_EVENTS.calendarMonthChanged, { direction })
}

export function captureCalendarDaySelected(hasEvents: boolean) {
  track(ANALYTICS_EVENTS.calendarDaySelected, { has_events: hasEvents })
}

export function capturePastEventsExpanded() {
  track(ANALYTICS_EVENTS.pastEventsExpanded)
}

export function captureCommunityPhotoOpened(surface: 'grid' | 'mosaic') {
  track(ANALYTICS_EVENTS.communityPhotoOpened, { surface })
}

/** `destination` is a short stable key (e.g. `directorio`, `social_x`), not a URL. */
export function captureNavLinkClicked(
  location: NavLocation,
  destination: string,
) {
  track(ANALYTICS_EVENTS.navLinkClicked, { location, destination })
}

/** `questionId` must be a stable key, never the question text. */
export function captureFaqItemExpanded(questionId: string) {
  track(ANALYTICS_EVENTS.faqItemExpanded, { question_id: questionId })
}

// Re-exported so components have a single analytics import.
export {
  ANALYTICS_EVENTS,
  DIRECTORY_CTA,
  ENTRY_SURFACE,
  EVENT_SURFACE,
  MAP_SURFACE,
  SEARCH_SURFACE,
  SIGNUP_SURFACE,
  WHATSAPP_SURFACE,
} from '@/lib/analytics-events'
export type {
  AnalyticsEvent,
  CalendarProvider,
  DirectoryCta,
  DirectoryFilterKind,
  EntryLinkType,
  EntrySurface,
  EventLinkType,
  EventSurface,
  MapPanelCta,
  MapSurface,
  NavLocation,
  NewsSurface,
  SearchSurface,
  ShareContentType,
  SignupSurface,
  UnsubscribeMethod,
  WhatsAppSurface,
} from '@/lib/analytics-events'
