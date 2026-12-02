import {
  ENTRY_TYPES,
  ENTRY_TYPE_CONFIG,
  SINALOA_CITIES,
  emptyTypeCounts,
  type AtlasEntryType,
} from '@/config'
import type { EntryCounts } from '@/lib/entry-counts'

/**
 * Where the municipality's seat goes by a different name than the
 * municipality itself — people say "Los Mochis", not "Ahome".
 */
const SEAT_NAMES: Record<string, string> = {
  ahome: 'Los Mochis',
  'salvador-alvarado': 'Guamúchil',
}

export interface CityStat {
  id: string
  name: string
  seat?: string
  total: number
  byType: Record<AtlasEntryType, number>
}

/** Every municipality, busiest first, then alphabetical. */
export function buildCityStats(counts: EntryCounts): CityStat[] {
  return SINALOA_CITIES.map((city) => ({
    id: city.id,
    name: city.name,
    seat: SEAT_NAMES[city.id],
    total: counts.byCity[city.id] ?? 0,
    byType: counts.byCityAndType[city.id] ?? emptyTypeCounts(),
  })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'es'))
}

/** Non-zero types for a municipality, largest first, with display labels. */
export function typeBreakdown(byType: Record<AtlasEntryType, number>) {
  return ENTRY_TYPES.map((type) => ({
    type,
    count: byType[type] ?? 0,
    label:
      (byType[type] ?? 0) === 1
        ? ENTRY_TYPE_CONFIG[type].label
        : ENTRY_TYPE_CONFIG[type].labelPlural,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
}

export function pluralize(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}
