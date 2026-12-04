'use client'

import type { CityStat } from '@/lib/city-stats'
import { cn } from '@/lib/utils'

export function MunicipalityGrid({
  cities,
  selected,
  detailId,
  onSelect,
  onHover,
}: {
  cities: CityStat[]
  selected: string | null
  detailId: string | null
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
}) {
  return (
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
              onClick={() => onSelect(city.id)}
              onMouseEnter={() => onHover(city.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(city.id)}
              onBlur={() => onHover(null)}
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
                    isSelected || city.total > 0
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
  )
}
