import type { Entry, Media } from '@/payload-types'
import { ENTRY_SURFACE } from '@/lib/analytics-events'
import { EntryCard } from './EntryCard'

type DirectoryEntry = Entry & { kind?: string; href?: string; userId?: string }

function mediaPreview(value: Media | number | null | undefined) {
  if (typeof value !== 'object' || value === null || !value.url) return null
  return { url: value.url, alt: value.alt ?? undefined }
}

/**
 * `hideTypeBadge` is set when the listing is already filtered to a single type —
 * on /personas or /empresas the badge only repeats the page heading.
 */
export function DirectoryEntryItem({
  entry,
  hideTypeBadge,
}: {
  entry: DirectoryEntry
  hideTypeBadge: boolean
}) {
  const isUserProfile = entry.kind === 'user-profile'

  return (
    <div className="entry-item animate-in h-full">
      <EntryCard
        slug={entry.slug ?? ''}
        name={entry.name}
        tagline={entry.tagline ?? undefined}
        entryType={entry.entryType}
        logo={mediaPreview(entry.logo)}
        coverImage={mediaPreview(entry.coverImage)}
        city={entry.city ?? ''}
        href={isUserProfile ? entry.href : undefined}
        hideCity={isUserProfile}
        hideTypeBadge={hideTypeBadge}
        surface={ENTRY_SURFACE.directoryList}
      />
    </div>
  )
}
