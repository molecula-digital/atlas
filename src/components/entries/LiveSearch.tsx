'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import {
  getEntryUrl,
  ENTRY_TYPE_CONFIG,
  ENTRY_TYPE_LABELS,
  type AtlasEntryType,
} from '@/config'
import { EntryBadge } from '@/components/entries/EntryBadge'
import {
  DIRECTORY_SEARCH_EVENT,
  MAX_QUERY_LENGTH,
  normalizeQuery,
} from '@/components/entries/useDirectoryFilters'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { toPublicMediaUrl } from '@/lib/media-url'
import { cn } from '@/lib/utils'

interface SearchHit {
  name?: string
  tagline?: string | null
  slug?: string
  entryType?: string
  href?: string
  logo?: { url?: string | null } | number | null
}

function hitLogoUrl(logo: SearchHit['logo']): string | null {
  if (!logo || typeof logo !== 'object' || !logo.url) return null
  return toPublicMediaUrl(logo.url)
}

function hitHref(hit: SearchHit): string | null {
  if (typeof hit.href === 'string' && hit.href.startsWith('/')) return hit.href
  if (hit.slug && hit.entryType && hit.entryType in ENTRY_TYPE_LABELS) {
    return getEntryUrl(hit.entryType as AtlasEntryType, hit.slug)
  }
  return null
}

/**
 * Search field that lists directory matches as you type. Enter still opens
 * the full directory. On a listing page the same keystrokes also update that
 * listing, so the category or city stays in place.
 */
export function LiveSearch({
  placeholder,
  label = 'Buscar en el directorio',
  className,
  inputClassName,
  variant = 'field',
}: {
  placeholder?: string
  label?: string
  className?: string
  inputClassName?: string
  variant?: 'field' | 'topbar'
}) {
  const router = useRouter()
  const pathname = usePathname()
  const reactId = useId()
  const inputId = `search-${reactId}`
  const listId = `search-list-${reactId}`
  const rootRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState('')
  const [hits, setHits] = useState<SearchHit[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState(-1)

  const query = normalizeQuery(value)
  const listing =
    pathname === '/directorio' ||
    pathname.startsWith('/directorio/') ||
    /^\/(startups|empresas|consultoras|comunidades|centros-de-investigacion|personas)(\/|$)/.test(
      pathname,
    )
  // Null until this field has driven the listing. A short query is sent only
  // after that, so mounting empty does not wipe a `q` already in the URL,
  // and deleting back to one character or nothing does clear it.
  const sentQuery = useRef<string | null>(null)

  useEffect(() => {
    if (!listing) return
    const shortening = sentQuery.current !== null && sentQuery.current !== query
    if (query.length < 2 && !shortening) return
    const timer = setTimeout(() => {
      sentQuery.current = query
      window.dispatchEvent(
        new CustomEvent<string>(DIRECTORY_SEARCH_EVENT, {
          detail: query,
          cancelable: true,
        }),
      )
    }, 150)
    return () => clearTimeout(timer)
  }, [query, listing])

  useEffect(() => {
    if (query.length < 2) {
      setHits([])
      setLoading(false)
      setOpen(false)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setOpen(true)
      try {
        const response = await fetch(
          `/api/directory/entries?q=${encodeURIComponent(query)}&limit=6&sort=relevance`,
          { signal: controller.signal },
        )
        if (!response.ok) throw new Error('search failed')
        const body = (await response.json()) as { docs?: SearchHit[] }
        if (controller.signal.aborted) return
        setHits(Array.isArray(body.docs) ? body.docs : [])
        setActive(-1)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!controller.signal.aborted) setHits([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 150)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])

  const goToDirectory = () => {
    setOpen(false)
    const unhandled = window.dispatchEvent(
      new CustomEvent<string>(DIRECTORY_SEARCH_EVENT, {
        detail: query,
        cancelable: true,
      }),
    )
    if (unhandled) {
      router.push(
        query ? `/directorio?q=${encodeURIComponent(query)}` : '/directorio',
      )
    }
  }

  const goToHit = (hit: SearchHit) => {
    const href = hitHref(hit)
    if (!href) return
    setOpen(false)
    setValue('')
    router.push(href)
  }

  const visible = open && query.length >= 2
  const isTopbar = variant === 'topbar'

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <form
        role="search"
        action="/directorio"
        method="get"
        className="relative"
        onSubmit={(event) => {
          event.preventDefault()
          if (active >= 0 && hits[active]) goToHit(hits[active])
          else goToDirectory()
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        {isTopbar && (
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          type="search"
          name="q"
          value={value}
          maxLength={MAX_QUERY_LENGTH}
          autoComplete="off"
          role="combobox"
          aria-expanded={visible}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            active >= 0 ? `${listId}-${active}` : undefined
          }
          placeholder={placeholder ?? label}
          onChange={(event) => {
            setValue(event.target.value.slice(0, MAX_QUERY_LENGTH))
            setOpen(true)
          }}
          onFocus={() => {
            if (query.length >= 2) setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setOpen(false)
              return
            }
            if (!visible || hits.length === 0) return
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActive((index) => (index + 1) % hits.length)
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActive((index) => (index <= 0 ? hits.length - 1 : index - 1))
            }
          }}
          className={cn(
            isTopbar
              ? 'h-9 w-60 appearance-none rounded-full border border-border bg-card pr-3.5 pl-9 text-sm text-primary transition-colors placeholder:text-muted hover:bg-elevated focus:border-accent focus:bg-card focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-search-cancel-button]:appearance-none'
              : 'h-12 w-full appearance-none rounded-xl border border-border bg-card pr-12 pl-4 text-[15px] text-primary transition-colors placeholder:text-muted focus:border-accent focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-search-cancel-button]:appearance-none',
            inputClassName,
          )}
        />
        {!isTopbar && (
          <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
            <button
              type="submit"
              aria-label={label}
              className="pointer-events-auto flex size-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-primary"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </form>

      {visible && (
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
                    onMouseEnter={() => setActive(index)}
                    onClick={(event) => {
                      event.preventDefault()
                      goToHit(hit)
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
      )}
    </div>
  )
}
