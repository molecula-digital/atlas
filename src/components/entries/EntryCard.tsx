'use client'

import Link from 'next/link'
import Image from 'next/image'
import { MapPin } from 'lucide-react'
import { EntryBadge } from './EntryBadge'
import { getEntryUrl, getCityName, type AtlasEntryType } from '@/config'
import { captureEntryCardClicked, type EntrySurface } from '@/lib/analytics'
import { toPublicMediaUrl } from '@/lib/media-url'

interface EntryCardProps {
  slug: string
  name: string
  tagline?: string
  entryType: AtlasEntryType
  logo?: { url: string; alt?: string } | null
  coverImage?: { url: string; alt?: string } | null
  city: string
  /** Override default directory URL (e.g. user public profiles). */
  href?: string
  /** Hide city row when not applicable. */
  hideCity?: boolean
  /** Hide the type badge where the listing is already filtered to one type. */
  hideTypeBadge?: boolean
  /** Where the card is listed; clicks are reported only when it is set. */
  surface?: EntrySurface
}

/**
 * An entry as a card: a banner (the cover image, or the logo's own colors
 * washed behind it when there is no cover), then name, tagline, city and type.
 */
export function EntryCard({
  slug,
  name,
  tagline,
  entryType,
  logo,
  coverImage,
  city,
  href: hrefOverride,
  hideCity = false,
  hideTypeBadge = false,
  surface,
}: EntryCardProps) {
  const href = hrefOverride ?? getEntryUrl(entryType, slug)
  const coverUrl =
    typeof coverImage === 'object' && coverImage?.url
      ? toPublicMediaUrl(coverImage.url)
      : null
  const logoUrl =
    typeof logo === 'object' && logo?.url ? toPublicMediaUrl(logo.url) : null

  return (
    <Link
      href={href}
      onClick={
        surface
          ? () =>
              captureEntryCardClicked({ slug, name, entryType, city }, surface)
          : undefined
      }
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <div className="relative h-24 overflow-hidden bg-elevated">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : logoUrl ? (
          /* No cover: wash the banner with the logo's own colors. */
          <div className="relative flex h-full items-center justify-center overflow-hidden p-6">
            <Image
              src={logoUrl}
              alt=""
              aria-hidden="true"
              width={80}
              height={80}
              className="absolute inset-0 h-full w-full scale-150 object-cover opacity-70 blur-2xl saturate-150"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-card/20 via-transparent to-card/60" />
            <Image
              src={logoUrl}
              alt=""
              width={80}
              height={80}
              className="relative max-h-20 max-w-[80%] object-contain drop-shadow-md"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full items-center justify-center bg-gradient-to-br from-accent/25 via-elevated to-card font-mono text-5xl font-bold text-accent"
          >
            {name.charAt(0)}
          </div>
        )}
        {coverUrl && logoUrl && (
          <div className="absolute right-2 bottom-2 rounded-lg border border-border bg-card p-0.5">
            <Image
              src={logoUrl}
              alt=""
              width={40}
              height={40}
              className="size-10 object-contain"
            />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <h3 className="truncate text-base font-semibold tracking-[-0.01em] text-primary">
          {name}
        </h3>
        {tagline && (
          <p className="line-clamp-2 text-sm leading-5 text-secondary">
            {tagline}
          </p>
        )}
        {(!hideCity || !hideTypeBadge) && (
          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            {!hideCity ? (
              <p className="flex min-w-0 items-center gap-1 font-mono text-xs lowercase text-muted">
                <MapPin className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{getCityName(city)}</span>
              </p>
            ) : (
              <span />
            )}
            {!hideTypeBadge && (
              <EntryBadge entryType={entryType} className="shrink-0" />
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
