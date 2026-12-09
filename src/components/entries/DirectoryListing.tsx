'use client'

import { useEffect, useRef } from 'react'
import { ArrowUpDown, SearchX } from 'lucide-react'
import Link from 'next/link'
import type { Entry } from '@/payload-types'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  PaginatedView,
  type PaginatedSummary,
} from '@/components/ui/PaginatedView'
import { buttonVariants } from '@/components/ui/button-variants'
import { SEARCH_SURFACE, captureSearchNoResults } from '@/lib/analytics'
import { DirectoryEntryItem } from './DirectoryEntryItem'
import { EntryCardSkeleton } from './EntryCardSkeleton'
import { FilterDropdown } from './FilterDropdown'
import {
  SORT_OPTIONS,
  type SortOption,
  type useDirectoryFilters,
} from './useDirectoryFilters'

type Filters = ReturnType<typeof useDirectoryFilters>

const SORT_FILTER_OPTIONS = SORT_OPTIONS.map((o) => ({
  value: o.value,
  label: o.label,
}))

/**
 * Reports an empty search once per query. The ref outlives the effect's
 * development double-run, and it is the only place a listing page reports:
 * the search box skips it there so one search is not counted twice.
 */
function NoResultsReport({ query }: { query: string }) {
  const reported = useRef<string | null>(null)
  useEffect(() => {
    if (reported.current === query) return
    reported.current = query
    captureSearchNoResults(SEARCH_SURFACE.directory, query)
  }, [query])
  return null
}

export function DirectoryListing({
  filters,
  activeType,
  pageSize,
}: {
  filters: Filters
  activeType: string
  pageSize: number
}) {
  const {
    ready,
    appliedQuery,
    currentSort,
    setSort,
    apiParams,
    activeFilterCount,
    clearQuery,
    clearFilters,
  } = filters

  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === currentSort)?.label ?? 'Relevancia'

  const renderSummary = ({ totalDocs, error }: PaginatedSummary) => (
    <div className="relative mb-4 flex items-center justify-between gap-3">
      <p
        className="min-w-0 truncate font-mono text-xs lowercase text-muted"
        aria-live="polite"
      >
        {totalDocs === null
          ? error
            ? 'sin conexión con el directorio'
            : 'cargando…'
          : `${totalDocs} ${totalDocs === 1 ? 'resultado' : 'resultados'}`}
        {appliedQuery && (
          <>
            {' para '}
            <span className="normal-case text-primary">“{appliedQuery}”</span>
          </>
        )}
      </p>
      <FilterDropdown
        label="Orden"
        valueLabel={sortLabel}
        icon={ArrowUpDown}
        options={SORT_FILTER_OPTIONS}
        selected={[currentSort]}
        onChange={([value]) => value && setSort(value as SortOption)}
        active={false}
        align="end"
        className="shrink-0"
      />
    </div>
  )

  const emptyState = appliedQuery ? (
    <>
      <NoResultsReport query={appliedQuery} />
      <EmptyState
        icon={SearchX}
        title={`Sin resultados para “${appliedQuery}”`}
        subtitle="Prueba con otra palabra o quita algún filtro."
        action={
          <button
            type="button"
            onClick={clearQuery}
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            Limpiar búsqueda
          </button>
        }
      />
    </>
  ) : (
    <EmptyState
      icon={SearchX}
      title="No hay perfiles con estos filtros"
      subtitle="Quita algún filtro o explora el directorio completo."
      action={
        activeFilterCount > 0 ? (
          <Link
            href="/directorio"
            onClick={(e) => {
              e.preventDefault()
              clearFilters()
            }}
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            Ver todo el directorio
          </Link>
        ) : undefined
      }
    />
  )

  return (
    <div id="directory-results" className="mt-8 scroll-mt-20">
      <h2 className="sr-only">Resultados</h2>
      <PaginatedView<Entry>
        endpoint="/api/directory/entries"
        params={apiParams}
        enabled={ready}
        renderItem={(entry) => (
          <DirectoryEntryItem
            entry={entry}
            hideTypeBadge={Boolean(activeType)}
          />
        )}
        renderSkeleton={() => <EntryCardSkeleton />}
        renderSummary={renderSummary}
        emptyState={emptyState}
        layout="grid"
        gridCols="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
        pageSize={pageSize}
        scrollTargetId="directory-results"
      />
    </div>
  )
}
