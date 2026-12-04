'use client'

import {
  ArrowUpDown,
  FolderOpen,
  LayoutGrid,
  MapPin,
  SearchX,
  X,
  type LucideIcon,
} from 'lucide-react'
import { ENTRY_TYPE_CONFIG, ENTRY_TYPES, type AtlasEntryType } from '@/config'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { ENTRY_TYPE_ICON_CLASS } from '@/lib/entry-type-style'
import { PageHeader } from '@/components/ui/PageHeader'
import { SearchField } from '@/components/ui/SearchField'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  PaginatedView,
  type PaginatedSummary,
} from '@/components/ui/PaginatedView'
import { buttonVariants } from '@/components/ui/button-variants'
import { EntryCardSkeleton } from './EntryCardSkeleton'
import type { Entry, Media } from '@/payload-types'
import { EntryCard } from './EntryCard'
import {
  useDirectoryFilters,
  typeToPath,
  SORT_OPTIONS,
  MAX_QUERY_LENGTH,
  type CityInfo,
  type SortOption,
} from './useDirectoryFilters'
import { FilterDropdown, SectorMultiSelect } from './SectorMultiSelect'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { formatCappedCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

interface Props {
  cities: CityInfo[]
  typeCounts?: Record<string, number>
  totalCount?: number
  initialType?: string
  initialCity?: string
  pageSize?: number
}

/**
 * Calls `onChange` whenever the query string changes. It lives in its own
 * Suspense boundary because `useSearchParams` opts its component out of static
 * rendering; the listing itself stays in the server HTML.
 */
function DirectoryUrlWatcher({ onChange }: { onChange: () => void }) {
  const key = useSearchParams().toString()
  useEffect(() => {
    onChange()
  }, [key, onChange])
  return null
}

/**
 * `hideTypeBadge` is set when the listing is already filtered to a single type —
 * on /personas or /empresas the badge only repeats the page heading.
 */
function renderEntryItem(
  entry: Entry & { kind?: string; href?: string; userId?: string },
  hideTypeBadge: boolean,
) {
  const logo =
    typeof entry.logo === 'object' && entry.logo !== null
      ? (entry.logo as Media)
      : null
  const cover =
    typeof entry.coverImage === 'object' && entry.coverImage !== null
      ? (entry.coverImage as Media)
      : null
  const isUserProfile = entry.kind === 'user-profile'

  return (
    <div className="entry-item animate-in h-full">
      <EntryCard
        slug={entry.slug}
        name={entry.name}
        tagline={entry.tagline ?? undefined}
        entryType={entry.entryType}
        logo={
          logo && logo.url
            ? { url: logo.url, alt: logo.alt ?? undefined }
            : null
        }
        coverImage={
          cover && cover.url
            ? { url: cover.url, alt: cover.alt ?? undefined }
            : null
        }
        city={entry.city}
        href={isUserProfile ? entry.href : undefined}
        hideCity={isUserProfile}
        hideTypeBadge={hideTypeBadge}
      />
    </div>
  )
}

/** One category pill: icon in the type's color, label, mono count. */
function CategoryChip({
  href,
  label,
  count,
  icon: Icon,
  iconClassName,
  active,
  onSelect,
}: {
  href: string
  label: string
  count: number
  icon: LucideIcon
  iconClassName?: string
  active: boolean
  onSelect: () => void
}) {
  return (
    <li className="max-w-full">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault()
          onSelect()
        }}
        className={cn(
          'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          active
            ? 'border-transparent bg-primary text-background'
            : 'border-border bg-card text-secondary hover:bg-elevated hover:text-primary',
        )}
      >
        <Icon
          className={cn(
            'size-3.5 shrink-0',
            active ? 'text-background' : (iconClassName ?? 'text-muted'),
          )}
          aria-hidden="true"
        />
        <span className="min-w-0 truncate">{label}</span>
        <span
          className={cn(
            'shrink-0 font-mono text-[11px] tabular-nums',
            active ? 'text-background/70' : 'text-muted',
          )}
        >
          {formatCappedCount(count)}
        </span>
      </Link>
    </li>
  )
}

const SORT_FILTER_OPTIONS = SORT_OPTIONS.map((o) => ({
  value: o.value,
  label: o.label,
}))

export default function DirectoryFilter({
  cities,
  typeCounts = {},
  totalCount = 0,
  initialType = '',
  initialCity = '',
  pageSize = 18,
}: Props) {
  const activeType = initialType
  const activeCity = initialCity

  const {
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
    sortedCities,
    apiParams,
    activeCityName,
    activeTypeName,
    selectType,
    selectCity,
    clearFilters,
  } = useDirectoryFilters({ cities, activeType, activeCity })

  /* ── Page header ── */
  const typeConfig = activeType
    ? ENTRY_TYPE_CONFIG[activeType as AtlasEntryType]
    : undefined
  const cityCount = cities.find((c) => c.id === activeCity)?.count

  let headerIcon: LucideIcon = FolderOpen
  let title = 'Ecosistema tech de Sinaloa'
  let description =
    'Startups, empresas, consultoras, comunidades y talento que construyen tecnología desde Sinaloa.'
  let headerCount = totalCount
  if (typeConfig) {
    headerIcon = ENTRY_TYPE_ICON_MAP[typeConfig.icon] ?? FolderOpen
    title = typeConfig.labelPlural
    description = `${typeConfig.description}.`
    headerCount = typeCounts[activeType] ?? 0
  } else if (activeCityName) {
    headerIcon = MapPin
    title = activeCityName
    description = `Empresas, startups, comunidades y talento tech en ${activeCityName}, Sinaloa.`
    headerCount = cityCount ?? 0
  }

  const searchScope = activeTypeName
    ? activeTypeName.toLowerCase()
    : activeCityName
      ? `${activeCityName}`
      : 'el directorio'

  /* ── Results ── */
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

  const cityOptions = [
    ...(activeCity
      ? [{ value: '', label: 'Todos los municipios', icon: LayoutGrid }]
      : []),
    ...sortedCities.map((c) => ({
      value: c.id,
      label: c.name,
      count: c.count,
    })),
  ]

  return (
    <div id="directory-top">
      <Suspense fallback={null}>
        <DirectoryUrlWatcher onChange={syncFromURL} />
      </Suspense>
      <PageHeader
        breadcrumb={
          activeCityName || activeTypeName
            ? [
                { label: 'Inicio', href: '/' },
                { label: 'Directorio', href: '/directorio' },
                { label: activeCityName || activeTypeName || '' },
              ]
            : [{ label: 'Inicio', href: '/' }, { label: 'Directorio' }]
        }
        icon={headerIcon}
        label={`(${headerCount}) ${headerCount === 1 ? 'perfil' : 'perfiles'}`}
        title={title}
        description={description}
        className="pb-8 md:pb-10"
      />

      <div className="rounded-2xl border border-border bg-card">
        <SearchField
          value={query}
          onChange={setQuery}
          onSubmit={submitQuery}
          label={`Buscar en ${searchScope}`}
          maxLength={MAX_QUERY_LENGTH}
          placeholder={
            activeTypeName
              ? `Buscar en ${activeTypeName.toLowerCase()}…`
              : 'Buscar por nombre o eslogan…'
          }
          inputClassName="h-12 rounded-t-2xl rounded-b-none border-0 bg-transparent focus:border-transparent focus-visible:ring-0 md:text-base"
        />
        <div className="flex flex-col gap-2 border-t border-border px-2 py-2">
          <nav aria-label="Categorías">
            <ul className="flex flex-wrap gap-x-1.5 gap-y-2">
              <CategoryChip
                href="/directorio"
                label="Todos"
                count={totalCount}
                icon={LayoutGrid}
                active={!activeType && !activeCity}
                onSelect={clearFilters}
              />
              {ENTRY_TYPES.map((type) => {
                const config = ENTRY_TYPE_CONFIG[type]
                return (
                  <CategoryChip
                    key={type}
                    href={typeToPath(type)}
                    label={config.labelPlural}
                    count={typeCounts[type] ?? 0}
                    icon={ENTRY_TYPE_ICON_MAP[config.icon] ?? LayoutGrid}
                    iconClassName={ENTRY_TYPE_ICON_CLASS[type]}
                    active={activeType === type}
                    onSelect={() => selectType(type)}
                  />
                )
              })}
            </ul>
          </nav>
          <div className="relative flex flex-wrap items-center gap-x-1.5 gap-y-2">
            <FilterDropdown
              label="Municipio"
              icon={MapPin}
              options={cityOptions}
              selected={activeCity ? [activeCity] : []}
              onChange={([value]) => {
                if (value) selectCity(value)
                else if (activeCity) selectCity(activeCity)
              }}
              className="max-w-full"
            />
            {showSectorFilter && (
              <SectorMultiSelect
                selected={selectedSectors}
                onChange={setSectors}
                className="max-w-full"
              />
            )}
            {activeFilterCount > 0 && (
              <Link
                href="/directorio"
                onClick={(e) => {
                  e.preventDefault()
                  clearFilters()
                }}
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'sm',
                  className: 'shrink-0 text-muted',
                })}
              >
                <X className="size-3.5" aria-hidden="true" />
                Limpiar
              </Link>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only">
        Hasta {MAX_QUERY_LENGTH} caracteres. Los resultados se actualizan al
        escribir.
      </p>

      <div id="directory-results" className="mt-8 scroll-mt-20">
        <h2 className="sr-only">Resultados</h2>
        <PaginatedView<Entry>
          endpoint="/api/directory/entries"
          params={apiParams}
          enabled={ready}
          renderItem={(entry) => renderEntryItem(entry, Boolean(activeType))}
          renderSkeleton={() => <EntryCardSkeleton />}
          renderSummary={renderSummary}
          emptyState={emptyState}
          layout="grid"
          gridCols="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
          pageSize={pageSize}
          scrollTargetId="directory-results"
        />
      </div>

      <WhatsAppCta
        className="mt-14 md:mt-20"
        surface={WHATSAPP_SURFACE.directory}
        titleId="whatsapp-cta-title"
      />
    </div>
  )
}
