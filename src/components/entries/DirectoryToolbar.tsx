'use client'

import { LayoutGrid, MapPin, X } from 'lucide-react'
import Link from 'next/link'
import { ENTRY_TYPE_CONFIG, ENTRY_TYPES } from '@/config'
import { ENTRY_TYPE_ICON_CLASS, ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { SearchField } from '@/components/ui/SearchField'
import { buttonVariants } from '@/components/ui/button-variants'
import { CategoryChip } from './CategoryChip'
import { FilterDropdown } from './FilterDropdown'
import { SectorMultiSelect } from './SectorMultiSelect'
import {
  MAX_QUERY_LENGTH,
  typeToPath,
  type useDirectoryFilters,
} from './useDirectoryFilters'

type Filters = ReturnType<typeof useDirectoryFilters>

export function DirectoryToolbar({
  filters,
  typeCounts,
  totalCount,
  activeType,
  activeCity,
}: {
  filters: Filters
  typeCounts: Record<string, number>
  totalCount: number
  activeType: string
  activeCity: string
}) {
  const {
    query,
    setQuery,
    submitQuery,
    sortedCities,
    selectedSectors,
    setSectors,
    showSectorFilter,
    activeFilterCount,
    activeCityName,
    activeTypeName,
    selectType,
    selectCity,
    clearFilters,
  } = filters

  const searchScope = activeTypeName
    ? activeTypeName.toLowerCase()
    : activeCityName
      ? `${activeCityName}`
      : 'el directorio'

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
      <p className="sr-only">
        Hasta {MAX_QUERY_LENGTH} caracteres. Los resultados se actualizan al
        escribir.
      </p>
    </div>
  )
}
