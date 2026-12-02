'use client'

import Link from 'next/link'
import Image from 'next/image'
import { MapPin } from 'lucide-react'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { ClampedText } from '@/components/ui/ClampedText'
import { getEntryUrl, getCityName, type AtlasEntryType } from '@/config'
import { toPublicMediaUrl } from '@/lib/media-url'
import { captureEntryCardClicked, type EntrySurface } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { LogoTile } from './LogoTile'
import styles from './logo-tile.module.css'

export interface FeaturedEntryTileProps {
  slug: string
  name: string
  tagline?: string | null
  entryType: AtlasEntryType
  logo?: { url: string; alt?: string } | null
  coverImage?: { url: string; alt?: string } | null
  city: string
  /** Required so a new placement cannot be mounted without attribution. */
  surface: EntrySurface
}

export function FeaturedEntryTile({
  slug,
  name,
  tagline,
  entryType,
  logo,
  coverImage,
  city,
  surface,
}: FeaturedEntryTileProps) {
  const href = getEntryUrl(entryType, slug)
  const coverUrl =
    typeof coverImage === 'object' && coverImage?.url
      ? toPublicMediaUrl(coverImage.url)
      : null
  const logoUrl =
    typeof logo === 'object' && logo?.url ? toPublicMediaUrl(logo.url) : null

  return (
    <Link
      href={href}
      onClick={() =>
        captureEntryCardClicked({ slug, name, entryType, city }, surface)
      }
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-accent/40"
    >
      <div
        className={cn(
          styles.banner,
          'relative flex h-24 shrink-0 items-center justify-center overflow-hidden border-b border-border',
        )}
      >
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <LogoTile
            logoUrl={logoUrl}
            name={name}
            className="size-16 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        )}
        {coverUrl && logoUrl && (
          <LogoTile
            logoUrl={logoUrl}
            name={name}
            className="absolute right-1.5 bottom-1.5 size-8 rounded-md p-1"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-primary transition-colors group-hover:text-accent">
          {name}
        </h3>
        {tagline && (
          <ClampedText
            text={tagline}
            className="line-clamp-2 text-xs text-secondary"
          />
        )}
        <div className="mt-auto flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <p className="flex min-w-0 items-center gap-1 text-2xs font-mono text-muted">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{getCityName(city)}</span>
          </p>
          <EntryBadge entryType={entryType} className="w-fit shrink-0" />
        </div>
      </div>
    </Link>
  )
}
