'use client'

import { useState } from 'react'
import { Map, MapPin } from 'lucide-react'
import { ENTRY_TYPES } from '@/config'
import type { CityStat } from '@/lib/city-stats'
import { cn } from '@/lib/utils'
import { ChoroplethMap } from './ChoroplethMap'
import { MunicipalityPanel } from './MunicipalityPanel'
import styles from './hero-map.module.css'

interface MapExplorerProps {
  cities: CityStat[]
  total: number
  /** Entries without a municipality (global) are outside the map buckets. */
  unlocated: number
}

/**
 * Dedicated map page: the whole state shaded by volume, a detail panel for the
 * selected municipality and a compact grid of municipalities. The grid is the
 * keyboard and screen-reader control; the SVG is the visual complement.
 */
export function MapExplorer({ cities, total, unlocated }: MapExplorerProps) {
  const [selected, setSelected] = useState<string | null>(
    () => cities.find((city) => city.total > 0)?.id ?? null,
  )
  const [hovered, setHovered] = useState<string | null>(null)

  const detailId = hovered ?? selected
  const detailCity = cities.find((city) => city.id === detailId) ?? null
  const liveCount = cities.filter((city) => city.total > 0).length

  function selectCity(id: string) {
    const next = selected === id ? null : id
    setSelected(next)
    if (!next) return
    if (typeof window === 'undefined') return
    // On small screens the panel sits below the map. Bring it into view so
    // choosing a municipality has a visible response.
    if (!window.matchMedia('(max-width: 63.999rem)').matches) return
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    window.requestAnimationFrame(() => {
      document.getElementById('mapa-detalle')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="mapa-mapa"
        className="overflow-hidden rounded-2xl border border-border bg-card"
      >
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2
              id="mapa-mapa"
              className="flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em] text-primary"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent/12 text-accent">
                <Map className="size-3.5" aria-hidden="true" />
              </span>
              Registros por municipio
            </h2>
          </div>
          <div
            aria-hidden="true"
            className="flex items-center gap-1.5 font-mono text-[10px] lowercase text-muted"
          >
            <span>menos</span>
            <span className="flex gap-0.5">
              {[
                'bg-accent/15',
                'bg-accent/25',
                'bg-accent/35',
                'bg-accent/45',
              ].map((tone) => (
                <span
                  key={tone}
                  className={cn('block size-2.5 rounded-[2px]', tone)}
                />
              ))}
            </span>
            <span>más</span>
          </div>
        </header>

        <div className="grid gap-6 p-4 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:items-center">
          <div
            className={cn(styles.plate, 'relative rounded-xl p-3')}
            onMouseLeave={() => setHovered(null)}
          >
            <ChoroplethMap
              cities={cities}
              active={detailId}
              onActive={setHovered}
              onSelect={selectCity}
              labelsFrom="never"
              className="mx-auto w-full max-w-[17rem]"
            />
            <p className="sr-only">
              Mapa de Sinaloa: {total - unlocated} registros en {liveCount}{' '}
              {liveCount === 1 ? 'municipio' : 'municipios'}
              {unlocated > 0 ? `, y ${unlocated} sin municipio específico` : ''}
              . La cuadrícula de municipios permite seleccionar cada uno con el
              teclado.
            </p>
          </div>

          <div id="mapa-detalle" className="scroll-mt-24">
            <MunicipalityPanel
              city={detailCity}
              total={total}
              maxRows={ENTRY_TYPES.length}
              showBars={false}
              onClear={selected ? () => setSelected(null) : undefined}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="mapa-lista"
        className="overflow-hidden rounded-2xl border border-border bg-card"
      >
        <header className="flex items-baseline justify-between gap-3 border-b border-border px-4 py-3">
          <div>
            <h2
              id="mapa-lista"
              className="flex items-center gap-2.5 text-base font-semibold tracking-[-0.01em] text-primary"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent/12 text-accent">
                <MapPin className="size-3.5" aria-hidden="true" />
              </span>
              Municipios de Sinaloa
            </h2>
          </div>
          <p className="shrink-0 font-mono text-xs lowercase text-muted">
            {liveCount} con registros
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">
          {cities.map((city) => {
            const isSelected = selected === city.id
            const isActive = detailId === city.id
            return (
              <li key={city.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${city.name}${city.seat ? `, cabecera ${city.seat}` : ''}: ${city.total} ${
                    city.total === 1 ? 'registro' : 'registros'
                  }`}
                  onClick={() => selectCity(city.id)}
                  onMouseEnter={() => setHovered(city.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(city.id)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    'group flex h-full min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    isSelected
                      ? 'border-accent bg-elevated'
                      : isActive
                        ? 'border-border bg-elevated/60'
                        : 'border-border hover:bg-elevated/60',
                  )}
                >
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block truncate text-sm font-medium transition-colors',
                        isSelected
                          ? 'text-primary'
                          : city.total > 0
                            ? 'text-primary'
                            : 'text-muted group-hover:text-primary',
                      )}
                    >
                      {city.name}
                    </span>
                    {city.seat && (
                      <span className="block truncate text-[11px] text-muted">
                        {city.seat}
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 font-mono text-xs tabular-nums',
                      isSelected
                        ? 'text-accent'
                        : city.total > 0
                          ? 'text-primary'
                          : 'text-muted',
                    )}
                  >
                    {city.total}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {unlocated > 0 && (
          <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted">
            Además, {unlocated}{' '}
            {unlocated === 1 ? 'registro no tiene' : 'registros no tienen'}{' '}
            municipio específico y no aparece
            {unlocated === 1 ? '' : 'n'} en el mapa.
          </p>
        )}
      </section>
    </div>
  )
}
