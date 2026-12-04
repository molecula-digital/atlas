'use client'

import Image from 'next/image'
import {
  ENTRY_TYPE_CONFIG,
  ENTRY_TYPE_LABELS,
  type AtlasEntryType,
} from '@/config'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { toPublicMediaUrl } from '@/lib/media-url'
import { cn } from '@/lib/utils'
import { hitHref, type SearchHit } from './search-hit'

function hitLogoUrl(logo: SearchHit['logo']): string | null {
  if (!logo || typeof logo !== 'object' || !logo.url) return null
  return toPublicMediaUrl(logo.url)
}

export function LiveSearchResults({
  listId,
  query,
  hits,
  loading,
  active,
  isTopbar,
  onHover,
  onSelect,
}: {
  listId: string
  query: string
  hits: SearchHit[]
  loading: boolean
  active: number
  isTopbar: boolean
  onHover: (index: number) => void
  onSelect: (hit: SearchHit) => void
}) {
  return (
    <ul
      id={listId}
      role="listbox"
      aria-label="Resultados"
      className={cn(
        'absolute z-40 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-lg',
        isTopbar ? 'right-0 w-96' : 'inset-x-0',
      )}
    >
      {hits.length === 0 ? (
        <li className="px-4 py-3 text-sm text-muted">
          {loading ? 'Buscando…' : `Sin resultados para “${query}”`}
        </li>
      ) : (
        hits.map((hit, index) => {
          const href = hitHref(hit)
          const entryType =
            hit.entryType && hit.entryType in ENTRY_TYPE_LABELS
              ? (hit.entryType as AtlasEntryType)
              : null
          const Icon = entryType
            ? ENTRY_TYPE_ICON_MAP[ENTRY_TYPE_CONFIG[entryType].icon]
            : null
          const logoUrl = hitLogoUrl(hit.logo)
          return (
            <li key={`${href ?? hit.name}-${index}`} role="presentation">
              <a
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                href={href ?? '/directorio'}
                onMouseEnter={() => onHover(index)}
                onClick={(event) => {
                  event.preventDefault()
                  onSelect(hit)
                }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent',
                  index === active ? 'bg-elevated' : 'hover:bg-elevated',
                )}
              >
                <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent/12 text-accent">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt=""
                      width={36}
                      height={36}
                      className="size-full object-cover"
                    />
                  ) : (
                    Icon && <Icon className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-primary">
                    {hit.name}
                  </span>
                  {hit.tagline && (
                    <span className="block truncate text-xs text-muted">
                      {hit.tagline}
                    </span>
                  )}
                </span>
                {entryType && (
                  <EntryBadge
                    entryType={entryType}
                    showIcon={false}
                    className="shrink-0"
                  />
                )}
              </a>
            </li>
          )
        })
      )}
    </ul>
  )
}
