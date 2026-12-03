'use client'

import { MapPin } from 'lucide-react'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { ClampedText } from '@/components/ui/ClampedText'
import { ListCard } from '@/components/ui/ListCard'
import { getEntryUrl, getCityName, type AtlasEntryType } from '@/config'
import { toPublicMediaUrl } from '@/lib/media-url'
import { captureEntryCardClicked, type EntrySurface } from '@/lib/analytics'
import { LogoTile } from './LogoTile'

export interface EntryStripProps {
  slug: string
  name: string
  entryType: AtlasEntryType
  logo?: { url: string; alt?: string } | null
  tagline?: string | null
  city?: string
  href?: string
  className?: string
  /** Required so a new placement cannot be mounted without attribution. */
  surface: EntrySurface
}

/** The compact (`sm`) ListCard for dense lists: 40px tile, one-line tagline. */
export function EntryStrip({
  slug,
  name,
  entryType,
  logo,
  tagline,
  city,
  href: hrefOverride,
  className,
  surface,
}: EntryStripProps) {
  const href = hrefOverride ?? getEntryUrl(entryType, slug)
  const logoUrl =
    typeof logo === 'object' && logo?.url ? toPublicMediaUrl(logo.url) : null

  return (
    <ListCard
      size="sm"
      href={href}
      onClick={() =>
        captureEntryCardClicked({ slug, name, entryType, city }, surface)
      }
      className={className}
      titleAs="span"
      title={name}
      description={
        tagline ? (
          <ClampedText text={tagline} className="truncate" />
        ) : undefined
      }
      media={
        <LogoTile
          logoUrl={logoUrl}
          name={name}
          alt={logo?.alt}
          className="size-10 rounded-[10px] p-1.5"
        />
      }
      badge={<EntryBadge entryType={entryType} showIcon={false} />}
      meta={
        city ? (
          <>
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{getCityName(city)}</span>
          </>
        ) : undefined
      }
    />
  )
}
