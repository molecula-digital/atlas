/**
 * Stable names for the custom events sent to Umami (see `track` in analytics.ts).
 * Umami caps event names at 50 characters.
 */
export const ANALYTICS_EVENTS = {
  // Sign-up funnel: CTA click -> sign_in_started -> signed_in -> wizard ->
  // submitted. One sign-in event with `is_new_user`, because Google is the
  // only provider and the sign-in page doubles as sign-up.
  signupCtaClicked: 'signup_cta_clicked',
  signInStarted: 'sign_in_started',
  signedIn: 'signed_in',

  // Event discovery and engagement.
  eventCardClicked: 'event_card_clicked',
  eventViewed: 'event_viewed',
  eventRegistrationStarted: 'event_registration_started',
  eventAddedToCalendar: 'event_added_to_calendar',
  eventExternalLinkClicked: 'event_external_link_clicked',

  // Directory browsing.
  // `directory_filter_applied.filter` is `entry_type` | `city` | `sector` | `all`.
  // For `sector`, `value` is the toggled sector label (Payload enum string).
  directoryFilterApplied: 'directory_filter_applied',
  directorySortChanged: 'directory_sort_changed',
  entryCardClicked: 'entry_card_clicked',
  entryLinkClicked: 'entry_link_clicked',
  directoryCtaClicked: 'directory_cta_clicked',

  // Search. Never the query text, only its length bucket.
  searchSubmitted: 'search_submitted',
  searchResultClicked: 'search_result_clicked',
  searchNoResults: 'search_no_results',

  // Map.
  mapMunicipalitySelected: 'map_municipality_selected',
  mapPanelCtaClicked: 'map_panel_cta_clicked',

  // News, calendar, community and site chrome.
  newsCardClicked: 'news_card_clicked',
  newsCategoryFiltered: 'news_category_filtered',
  newsSourceClicked: 'news_source_clicked',
  calendarMonthChanged: 'calendar_month_changed',
  calendarDaySelected: 'calendar_day_selected',
  pastEventsExpanded: 'past_events_expanded',
  communityPhotoOpened: 'community_photo_opened',
  navLinkClicked: 'nav_link_clicked',
  faqItemExpanded: 'faq_item_expanded',
  newsletterFormStarted: 'newsletter_form_started',

  // Directory submissions.
  submitWizardStarted: 'submit_wizard_started',
  submitWizardStepCompleted: 'submit_wizard_step_completed',
  directoryEntrySubmitted: 'directory_entry_submitted',
  directoryEntrySubmitFailed: 'directory_entry_submit_failed',
  directoryEntryUpdated: 'directory_entry_updated',
  directoryEntryUpdateFailed: 'directory_entry_update_failed',

  // Jobs.
  jobApplicationStarted: 'job_application_started',
  jobSubmitted: 'job_submitted',
  jobSubmitFailed: 'job_submit_failed',
  jobUpdated: 'job_updated',
  jobUpdateFailed: 'job_update_failed',

  // Account and community.
  profileUpdated: 'profile_updated',
  profileUpdateFailed: 'profile_update_failed',
  newsletterSubscribed: 'newsletter_subscribed',
  newsletterSubscriptionFailed: 'newsletter_subscription_failed',
  newsletterUnsubscribed: 'newsletter_unsubscribed',
  contentShared: 'content_shared',
  whatsappCommunityJoinStarted: 'whatsapp_community_join_started',

  // Shared by every form that uploads an image, captured in one place because
  // a failed upload aborts the submission that contained it.
  mediaUploadFailed: 'media_upload_failed',
} as const

export type AnalyticsEvent =
  (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]

/**
 * Where an interaction happened. Fully qualified because some components are
 * mounted in more than one place: the strip on the home page, the calendar and
 * sidebar on `/eventos`.
 */
export const EVENT_SURFACE = {
  homeStrip: 'home_upcoming_strip',
  eventsPageCalendar: 'events_page_calendar',
  eventsPageCalendarSidebar: 'events_page_calendar_sidebar',
  eventsPagePastTimeline: 'events_page_past_timeline',
  detailRelated: 'event_detail_related',
  detailPage: 'event_detail_page',
} as const

export type EventSurface = (typeof EVENT_SURFACE)[keyof typeof EVENT_SURFACE]

/**
 * Where a directory entry was clicked. Kept apart from EVENT_SURFACE because
 * the two never mix in a breakdown — an entry is never shown on a calendar.
 */
export const ENTRY_SURFACE = {
  homeFeatured: 'home_featured',
  homeLatest: 'home_latest',
  homeLogoWall: 'home_logo_wall',
  directoryList: 'directory_list',
  searchDropdown: 'search_dropdown',
  categoryPage: 'category_page',
  related: 'entry_related',
} as const

export type EntrySurface = (typeof ENTRY_SURFACE)[keyof typeof ENTRY_SURFACE]

/**
 * Which WhatsApp join link was followed. The community lives on WhatsApp, so
 * these links are scattered across the site and every one of them looks the
 * same in aggregate — the surface is the only way to tell which placement
 * actually recruits people rather than just being present.
 *
 * `footer` appears on every page, so read it against `$current_url` to see
 * where those clicks came from.
 */
export const WHATSAPP_SURFACE = {
  hero: 'hero',
  communitySection: 'community_section',
  communityPage: 'community_page',
  entryDetail: 'entry_detail',
  newsDetail: 'news_detail',
  directory: 'directory',
  footer: 'footer',
  inviteToast: 'invite_toast',
} as const

export type WhatsAppSurface =
  (typeof WHATSAPP_SURFACE)[keyof typeof WHATSAPP_SURFACE]

/**
 * Which "go to the directory" link was taken. These compete with the entry
 * cards for the same intent, so they share a vocabulary with them: the point
 * is comparing a browse-everything click against picking a specific entry.
 */
export const DIRECTORY_CTA = {
  hero: 'hero',
  featuredHeader: 'featured_header',
} as const

export type DirectoryCta = (typeof DIRECTORY_CTA)[keyof typeof DIRECTORY_CTA]

/** Stable provider keys — decoupled from the labels shown in the dialog. */
export type CalendarProvider = 'google' | 'outlook' | 'yahoo' | 'apple_ics'

/** Which link off an event page was followed. */
export type EventLinkType = 'website' | 'maps' | 'meet'

/**
 * What kind of thing was shared — set by each ShareButton call site. Only the
 * surfaces that actually render a share button are listed; add a value when a
 * button appears rather than in anticipation of one, so an empty breakdown
 * always means "nobody shared it" and never "nobody passed the prop".
 */
export type ShareContentType = 'event' | 'entry' | 'news'

/** Where a "Agrega tu perfil" style call to action sits. */
export const SIGNUP_SURFACE = {
  hero: 'hero',
  sidebarCard: 'sidebar_card',
  sidebarMenu: 'sidebar_menu',
  footer: 'footer',
  faqCta: 'faq_cta',
  mapPanel: 'map_panel',
} as const

export type SignupSurface = (typeof SIGNUP_SURFACE)[keyof typeof SIGNUP_SURFACE]

/** Which search box was used. */
export const SEARCH_SURFACE = {
  hero: 'hero',
  sidebar: 'sidebar',
  topbar: 'topbar',
  directory: 'directory',
} as const

export type SearchSurface = (typeof SEARCH_SURFACE)[keyof typeof SEARCH_SURFACE]

/** Which map a municipality was picked on. */
export const MAP_SURFACE = {
  heroMap: 'hero_map',
  mapPage: 'map_page',
  municipalityGrid: 'municipality_grid',
} as const

export type MapSurface = (typeof MAP_SURFACE)[keyof typeof MAP_SURFACE]

/** What the map panel's call to action did. */
export type MapPanelCta = 'view_directory' | 'add_entry'

/** Which outbound link on an entry page was followed. */
export type EntryLinkType =
  | 'website'
  | 'hiring'
  | 'linkedin'
  | 'github'
  | 'x'
  | 'instagram'
  | 'youtube'
  | 'other'

/** Which directory filter changed. */
export type DirectoryFilterKind = 'entry_type' | 'city' | 'sector' | 'all'

/** Where a navigation link sits. */
export type NavLocation = 'sidebar' | 'topbar' | 'drawer' | 'footer'

/** How someone left the newsletter list. */
export type UnsubscribeMethod = 'token' | 'form'

/** Where a news card was clicked. */
export type NewsSurface = 'home' | 'list' | 'related'
