'use client'

import { MapPin } from 'lucide-react'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { ClampedText } from '@/components/ui/ClampedText'
import { ListCard } from '@/components/ui/ListCard'
import { getEntryUrl, getCityName, type AtlasEntryType } from '@/config'
import { toPublicMediaUrl } from '@/lib/media-url'
import { captureEntryCardClicked, type EntrySurface } from '@/lib/analytics'
import { LogoTile } from './LogoTile'

export interface FeaturedEntryTileProps {
  slug: string
  name: string
  tagline?: string | null
  entryType: AtlasEntryType
  logo?: { url: string; alt?: string } | null
  /** Accepted for compatibility; the list card shows the logo only. */
  coverImage?: { url: string; alt?: string } | null
  city: string
  /** Required so a new placement cannot be mounted without attribution. */
  surface: EntrySurface
}

/** A featured entry as a ListCard, with click attribution. */
export function FeaturedEntryTile({
  slug,
  name,
  tagline,
  entryType,
  logo,
  city,
  surface,
}: FeaturedEntryTileProps) {
  const href = getEntryUrl(entryType, slug)
  const logoUrl =
    typeof logo === 'object' && logo?.url ? toPublicMediaUrl(logo.url) : null

  return (
    <ListCard
      href={href}
      onClick={() =>
        captureEntryCardClicked({ slug, name, entryType, city }, surface)
      }
      title={name}
      description={
        tagline ? (
          <ClampedText text={tagline} className="line-clamp-2" />
        ) : undefined
      }
      media={<LogoTile logoUrl={logoUrl} name={name} alt={logo?.alt} />}
      badge={<EntryBadge entryType={entryType} />}
      meta={
        <>
          <MapPin className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{getCityName(city)}</span>
        </>
      }
    />
  )
}
