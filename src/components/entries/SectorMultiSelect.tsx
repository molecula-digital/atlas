'use client'

import { Layers } from 'lucide-react'
import { SECTOR_OPTIONS } from '@/config'
import { SECTOR_ICON_MAP } from '@/lib/icons'
import { FilterDropdown, type FilterOption } from './FilterDropdown'

interface SectorMultiSelectProps {
  selected: string[]
  onChange: (sectors: string[]) => void
  className?: string
}

const SECTOR_FILTER_OPTIONS: FilterOption[] = SECTOR_OPTIONS.map((opt) => ({
  value: opt.value,
  label: opt.label,
  icon: SECTOR_ICON_MAP[opt.value],
}))

/**
 * Multi-select dropdown for Payload `sector` values (Fintech, HealthTech, …).
 * Keeps selection local to the trigger; parent owns URL + fetch state.
 */
export function SectorMultiSelect({
  selected,
  onChange,
  className,
}: SectorMultiSelectProps) {
  return (
    <FilterDropdown
      label="Sector"
      valueLabel={
        selected.length === 0
          ? 'Sector'
          : selected.length === 1
            ? selected[0]
            : `${selected.length} sectores`
      }
      icon={Layers}
      options={SECTOR_FILTER_OPTIONS}
      selected={selected}
      onChange={onChange}
      multiple
      className={className}
    />
  )
}
