'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import {
  CATEGORY_URL_MAP,
  ENTRY_TYPE_LABELS,
  SECTOR_OPTIONS,
  isStartupLike,
  type AtlasEntryType,
} from '@/config'
import {
  captureDirectoryFilterApplied,
  captureDirectorySortChanged,
} from '@/lib/analytics'

export interface CityInfo {
  id: string
  name: string
  count: number
}

export type SortOption =
  'relevance' | 'name-asc' | 'name-desc' | 'date-desc' | 'date-asc'

export const DEFAULT_SORT: SortOption = 'relevance'

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevancia' },
  { value: 'date-desc', label: 'Más recientes' },
  { value: 'date-asc', label: 'Más antiguos' },
  { value: 'name-asc', label: 'Nombre A–Z' },
  { value: 'name-desc', label: 'Nombre Z–A' },
]

/** Longest text query the directory sends; the API caps it the same way. */
export const MAX_QUERY_LENGTH = 80

/** Delay between the last keystroke and the search request. */
const QUERY_DEBOUNCE_MS = 150

/**
 * Window event the top-bar search fires while the directory is already on
 * screen, so the listing picks the query up without a page load. The event
 * is cancelable: a listing that handles it calls `preventDefault()`, so the
 * sender only navigates to /directorio when nobody did (this keeps the
 * category / municipio scope on /[category] and /directorio/[city]).
 */
export const DIRECTORY_SEARCH_EVENT = 'atlas:directory-search'

const VALID_SECTORS = new Set(SECTOR_OPTIONS.map((o) => o.value))

export function typeToPath(type: string): string {
  const slug = CATEGORY_URL_MAP[type as AtlasEntryType]
  return slug ? `/${slug}` : '/directorio'
}

/** Trim, collapse inner whitespace and cap the length of a search query. */
export function normalizeQuery(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH)
}

function getSortFromURL(): SortOption {
  if (typeof window === 'undefined') return DEFAULT_SORT
  const s = new URLSearchParams(window.location.search).get('sort')
  return SORT_OPTIONS.some((o) => o.value === s)
    ? (s as SortOption)
    : DEFAULT_SORT
}

/** Comma-separated `sector` query; values validated against SECTOR_OPTIONS. */
function getSectorsFromURL(): string[] {
  if (typeof window === 'undefined') return []
  const raw = new URLSearchParams(window.location.search).get('sector')
  if (!raw) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => VALID_SECTORS.has(s))
}

function getQueryFromURL(): string {
  if (typeof window === 'undefined') return ''
  return normalizeQuery(
    new URLSearchParams(window.location.search).get('q') ?? '',
  )
}

function writeSectorsToURL(sectors: string[]) {
  const url = new URL(window.location.href)
  url.searchParams.delete('page')
  if (sectors.length === 0) url.searchParams.delete('sector')
  else url.searchParams.set('sector', sectors.join(','))
  window.history.pushState({}, '', url.pathname + url.search)
}

/**
 * Typing replaces the history entry instead of stacking one per pause, so the
 * back button leaves the search rather than stepping through each prefix.
 */
function writeQueryToURL(query: string) {
  const url = new URL(window.location.href)
  if ((url.searchParams.get('q') ?? '') === query) return
  url.searchParams.delete('page')
  if (query) url.searchParams.set('q', query)
  else url.searchParams.delete('q')
  window.history.replaceState(
    window.history.state,
    '',
    url.pathname + url.search,
  )
}

/**
 * Filter selection, text search and sort for the directory listing.
 * Category/city live in the path; sort, sector and `q` live in the query
 * string.
 */
export function useDirectoryFilters({
  cities,
  activeType,
  activeCity,
}: {
  cities: CityInfo[]
  activeType: string
  activeCity: string
}) {
  const [currentSort, setCurrentSort] = useState<SortOption>(DEFAULT_SORT)
  const [selectedSectors, setSelectedSectors] = useState<string[]>([])
  /** What the search field shows, updated on every keystroke. */
  const [query, setQueryState] = useState('')
  /** The settled query the listing is fetched with. */
  const [appliedQuery, setAppliedQuery] = useState('')
  /** False until the URL state has been read; the listing waits for it. */
  const [ready, setReady] = useState(false)

  // Read after mount: the server render has no window, and seeding from it
  // directly would make the first client render disagree with the HTML.
  useEffect(() => {
    const syncFromURL = () => {
      const q = getQueryFromURL()
      setCurrentSort(getSortFromURL())
      setSelectedSectors(getSectorsFromURL())
      setQueryState(q)
      setAppliedQuery(q)
      setReady(true)
    }
    queueMicrotask(syncFromURL)
    window.addEventListener('popstate', syncFromURL)
    return () => window.removeEventListener('popstate', syncFromURL)
  }, [])

  // What the state currently holds, so the URL sync below can tell its own
  // writes (state first, URL second: equal) from an outside navigation.
  const latest = useRef({
    ready: false,
    appliedQuery: '',
    currentSort: DEFAULT_SORT as SortOption,
    sectorsKey: '',
  })
  useEffect(() => {
    latest.current = {
      ready,
      appliedQuery,
      currentSort,
      sectorsKey: selectedSectors.join(','),
    }
  })

  /**
   * Re-read q / sort / sector from the URL when something other than this hook
   * changed it (sidebar "Directorio", the mobile search icon, footer links):
   * Next keeps this component mounted when only the query string changes, so
   * without this the results and the search box would keep the old filters.
   * Rendered through `DirectoryUrlWatcher` (needs `useSearchParams`).
   */
  const syncFromURL = useCallback(() => {
    const now = latest.current
    if (!now.ready) return
    const q = getQueryFromURL()
    const sort = getSortFromURL()
    const sectors = getSectorsFromURL()
    if (q !== now.appliedQuery) {
      setQueryState(q)
      setAppliedQuery(q)
    }
    if (sort !== now.currentSort) setCurrentSort(sort)
    if (sectors.join(',') !== now.sectorsKey) setSelectedSectors(sectors)
  }, [])

  const applyQuery = useCallback((raw: string) => {
    const next = normalizeQuery(raw)
    setAppliedQuery(next)
    writeQueryToURL(next)
  }, [])

  // Debounce typing into the applied query.
  useEffect(() => {
    if (!ready) return
    if (normalizeQuery(query) === appliedQuery) return
    const timer = setTimeout(() => applyQuery(query), QUERY_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query, appliedQuery, ready, applyQuery])

  // The top-bar search, submitted while the directory is open.
  useEffect(() => {
    const onSearch = (event: Event) => {
      event.preventDefault()
      const detail = (event as CustomEvent<string>).detail
      const next = normalizeQuery(typeof detail === 'string' ? detail : '')
      setQueryState(next)
      applyQuery(next)
    }
    window.addEventListener(DIRECTORY_SEARCH_EVENT, onSearch)
    return () => window.removeEventListener(DIRECTORY_SEARCH_EVENT, onSearch)
  }, [applyQuery])

  const setQuery = useCallback((value: string) => {
    setQueryState(value.slice(0, MAX_QUERY_LENGTH))
  }, [])

  /** Enter in the search field: skip the debounce. */
  const submitQuery = useCallback(
    (value: string) => {
      setQueryState(value.slice(0, MAX_QUERY_LENGTH))
      applyQuery(value)
    },
    [applyQuery],
  )

  const clearQuery = useCallback(() => {
    setQueryState('')
    applyQuery('')
  }, [applyQuery])

  const showSectorFilter = !activeType || isStartupLike(activeType)

  const navigate = useCallback(
    (
      type: string,
      city: string,
      sectors: string[] = selectedSectors,
      { keepSearch = true }: { keepSearch?: boolean } = {},
    ) => {
      const base = type
        ? typeToPath(type)
        : city
          ? `/directorio/${city}`
          : '/directorio'
      const params = new URLSearchParams()
      if (sectors.length > 0) params.set('sector', sectors.join(','))
      // Search and sort follow the visitor across categories and municipios.
      if (keepSearch && appliedQuery) params.set('q', appliedQuery)
      if (keepSearch && currentSort !== DEFAULT_SORT) {
        params.set('sort', currentSort)
      }
      const qs = params.toString()
      window.location.href = qs ? `${base}?${qs}` : base
    },
    [selectedSectors, appliedQuery, currentSort],
  )

  const selectType = useCallback(
    (type: string) => {
      const next = type === activeType ? '' : type
      captureDirectoryFilterApplied(
        'entry_type',
        next || type,
        next ? 'set' : 'remove',
      )
      // Sector only applies to startup-like types — drop it when leaving them.
      const keepSectors = !next || isStartupLike(next) ? selectedSectors : []
      navigate(next, '', keepSectors)
    },
    [navigate, activeType, selectedSectors],
  )

  const selectCity = useCallback(
    (id: string) => {
      const next = id === activeCity ? '' : id
      captureDirectoryFilterApplied('city', next || id, next ? 'set' : 'remove')
      navigate('', next)
    },
    [navigate, activeCity],
  )

  const setSectors = useCallback(
    (sectors: string[]) => {
      for (const sector of sectors) {
        if (!selectedSectors.includes(sector)) {
          captureDirectoryFilterApplied('sector', sector, 'add')
        }
      }
      for (const sector of selectedSectors) {
        if (!sectors.includes(sector)) {
          captureDirectoryFilterApplied('sector', sector, 'remove')
        }
      }
      setSelectedSectors(sectors)
      writeSectorsToURL(sectors)
    },
    [selectedSectors],
  )

  const clearFilters = useCallback(() => {
    captureDirectoryFilterApplied('all', 'all', 'remove')
    navigate('', '', [], { keepSearch: false })
  }, [navigate])

  const setSort = useCallback((sort: SortOption) => {
    captureDirectorySortChanged(sort)
    setCurrentSort(sort)
    const url = new URL(window.location.href)
    url.searchParams.delete('page')
    if (sort === DEFAULT_SORT) url.searchParams.delete('sort')
    else url.searchParams.set('sort', sort)
    window.history.pushState({}, '', url.pathname + url.search)
  }, [])

  const activeCityName = cities.find((m) => m.id === activeCity)?.name
  const activeTypeName = activeType ? ENTRY_TYPE_LABELS[activeType] : undefined

  const apiParams: Record<string, string> = { sort: currentSort }
  if (activeType) apiParams.entryType = activeType
  if (activeCity) apiParams.city = activeCity
  if (showSectorFilter && selectedSectors.length > 0) {
    apiParams.sector = selectedSectors.join(',')
  }
  if (appliedQuery) apiParams.q = appliedQuery

  const activeFilterCount =
    (activeType || activeCity ? 1 : 0) +
    (showSectorFilter && selectedSectors.length > 0 ? 1 : 0) +
    (appliedQuery ? 1 : 0)

  return {
    ready,
    syncFromURL,
    query,
    appliedQuery,
    setQuery,
    submitQuery,
    clearQuery,
    currentSort,
    setSort,
    selectedSectors,
    setSectors,
    showSectorFilter,
    activeFilterCount,
    sortedCities: cities
      .filter((m) => m.count > 0)
      .sort((a, b) => b.count - a.count),
    apiParams,
    activeCityName,
    activeTypeName,
    selectType,
    selectCity,
    clearFilters,
  }
}
