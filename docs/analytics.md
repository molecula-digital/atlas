# Analytics (Umami)

The site sends custom events to Umami through one wrapper, `track()` in `src/lib/analytics.ts`.

- **Production only.** In development nothing is sent; events are printed with `console.debug('[analytics]', event, props)`.
- **Flat primitives only.** Strings, numbers and booleans. Empty values and objects are dropped; strings are cut at 200 characters.
- **Event names are at most 50 characters** (Umami limit).
- **Never log what users type or who they are:** no search text, emails, names, ids or full URLs. Search sends only a length bucket (`2-3`, `4-8`, `9+`). Failure events send `status` and `kind`; the API error text only reaches the dev console.

## Where things live

| File | Purpose |
|---|---|
| `src/lib/analytics-events.ts` | Event names, surface constants and types. No `'use client'`, so **server components import constants from here**. |
| `src/lib/analytics.ts` | `'use client'`. The `capture*` helpers and `track()`. Never import constants for a server component from this file: they arrive as `undefined`. |
| `SignupLink`, `DirectoryCtaLink`, `TrackedNavLink`, `EntryExternalLink`, `NewsCardLink`, `NewsSourceLink`, `WhatsAppJoinLink` | Client link wrappers that fire an event, so server pages stay server components. |
| `SignedInTracker` | Fires `signed_in` once per browser session (mounted in the dashboard layout). |

To add an event: add the name to `ANALYTICS_EVENTS`, add a `capture*` helper, call it from the component, then add a row below.

## Events

### Sign-up funnel

`signup_cta_clicked` → `sign_in_started` → `signed_in` → `submit_wizard_started` → `directory_entry_submitted`

| Event | When | Properties |
|---|---|---|
| `signup_cta_clicked` | A "add your profile" call to action is clicked | `surface`: `hero`, `sidebar_card`, `footer`, `faq_cta`, `map_panel` |
| `sign_in_started` | The Google sign-in button is pressed | `variant`, `from` (`dashboard`, `entries_new`, `dashboard_other`, `other`) |
| `signed_in` | Back from Google with a fresh session (once per browser session) | `is_new_user`, `provider` |

### Submissions (key events only)

| Event | When | Properties |
|---|---|---|
| `submit_wizard_started` | The wizard moves past its first step | `entry_type` |
| `directory_entry_submitted` | The server accepted a new entry | `entry_type`, `city`, `has_images` |
| `job_submitted` | The server accepted a new job | `job_type`, `job_modality`, `has_city`, `has_compensation` |
| `job_application_started` | "Apply" on a job is clicked | `job_slug`, `modality` |
| `newsletter_subscribed` | Subscription succeeded | `source` |
| `newsletter_unsubscribed` | Unsubscribed | `method`: `token` or `form` |
| `form_failed` | Any submission or upload failed | `form`: `entry_submit`, `entry_update`, `job_submit`, `job_update`, `profile_update`, `newsletter`, `media_upload`; `status`; `kind` (`response`, `network`, `validation`); plus the form's own context when known (`entry_type`, `has_images`, `source`, `job_*`, and `stage`, `file_type`, `file_size` for uploads) |

### Directory, search and map

| Event | When | Properties |
|---|---|---|
| `directory_filter_applied` | A filter is toggled by the user | `filter` (`entry_type`, `city`, `sector`, `all`), `value`, `action` (`add`, `remove`, `set`) |
| `directory_sort_changed` | Sort changed | `sort` |
| `entry_card_clicked` | An entry card is opened | `entry_slug`, `entry_type`, `city`, `surface` (`home_featured`, `home_latest`, `home_logo_wall`, `directory_list`, `search_dropdown`, `entry_related`) |
| `entry_link_clicked` | An outbound link on an entry page | `link_type` (`website`, `hiring`, `linkedin`, `github`, `x`, `instagram`, `youtube`, `other`), `entry_slug`, `entry_type` |
| `directory_cta_clicked` | "Go to the directory" link | `cta`: `hero`, `featured_header` |
| `search_submitted` | Enter or the search button is pressed | `surface` (`hero`, `sidebar`), `query_length`, `had_hits` |
| `search_result_clicked` | A search result is opened | `surface`, `hit_type`, `position` |
| `search_no_results` | A search found nothing (once per query) | `surface` (`hero`, `sidebar`, `directory`), `query_length` |
| `map_municipality_selected` | A municipality is picked | `municipality`, `surface` (`hero_map`, `map_page`, `municipality_grid`), `entries` |
| `map_panel_cta_clicked` | The map panel button | `cta`: `view_directory`, `add_entry`; `municipality` |

### Events (calendar)

| Event | When | Properties |
|---|---|---|
| `event_card_clicked` | An event card is opened | event summary, `surface` (`home_upcoming_strip`, `events_page_calendar`, `events_page_calendar_sidebar`, `events_page_past_timeline`, `event_detail_related`, `event_detail_page`) |
| `event_viewed` | An event detail page is viewed | event summary, `surface` |
| `event_registration_started` | Register link clicked | event summary, `surface` |
| `event_added_to_calendar` | Added to a calendar | `provider` (`google`, `outlook`, `yahoo`, `apple_ics`), `surface` |
| `event_external_link_clicked` | Website, map or meeting link | `link_type` (`website`, `maps`, `meet`) |
| `calendar_month_changed` | Month arrows | `direction` |
| `calendar_day_selected` | A day cell is clicked (mouse) | `has_events` |
| `past_events_expanded` | Past events list opened | none |

### News, community and site chrome

| Event | When | Properties |
|---|---|---|
| `news_card_clicked` | A news card is opened | `category`, `surface` (`list`, `related`) |
| `news_category_filtered` | A news category chip | `category` |
| `news_source_clicked` | The original source link | `category` |
| `whatsapp_community_join_started` | Any WhatsApp join link | `surface`: `hero`, `community_section`, `community_page`, `entry_detail`, `news_detail`, `directory`, `footer`, `invite_toast` |
| `community_photo_opened` | A community photo is opened | `surface`: `grid`, `mosaic` |
| `content_shared` | Share or copy link | `method`, `content_type`, `content_id` |
| `nav_link_clicked` | A navigation link | `location` (`sidebar`, `topbar`, `drawer`, `footer`), `destination` |
| `faq_item_expanded` | An FAQ item is opened | `question_id` |

## Known gaps

- Defined but not rendered anywhere yet: `sidebar_menu` signup surface, `category_page` entry surface, `topbar` search surface, `home` news surface.
- `calendar_day_selected` only tracks mouse clicks.
- The WhatsApp toast shows on every visit; only the join click is tracked, not that it was shown or dismissed.

## Checking an event locally

Run `pnpm dev`, open the browser console and look for `[analytics]` lines while clicking through the page.
