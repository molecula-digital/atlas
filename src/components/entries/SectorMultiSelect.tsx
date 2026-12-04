'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Layers, type LucideIcon } from 'lucide-react'
import { SECTOR_OPTIONS } from '@/config'
import { SECTOR_ICON_MAP } from '@/lib/sector-icons'
import { cn } from '@/lib/utils'

export interface FilterOption {
  value: string
  label: string
  /** Mono count on the right of the option. */
  count?: number
  icon?: LucideIcon
}

interface FilterDropdownProps {
  /** Name of the filter, shown on the trigger when nothing is selected. */
  label: string
  /** Trigger text when something is selected; defaults to the option labels. */
  valueLabel?: string
  icon: LucideIcon
  options: FilterOption[]
  selected: string[]
  onChange: (values: string[]) => void
  /** Multi-select keeps the menu open and toggles; single closes on pick. */
  multiple?: boolean
  /** Tint the trigger as an applied filter. Default: something is selected. */
  active?: boolean
  /** Which trigger edge the menu lines up with on sm and up. */
  align?: 'start' | 'end'
  className?: string
}

/**
 * Pill trigger with a listbox menu, used by the directory filter bar.
 *
 * Below sm the root is not positioned, so the menu spans the nearest
 * positioned ancestor (the filter row) instead of running off the screen
 * from wherever the pill wrapped to.
 */
export function FilterDropdown({
  label,
  valueLabel,
  icon: Icon,
  options,
  selected,
  onChange,
  multiple = false,
  active,
  align = 'start',
  className,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const isActive = active ?? selected.length > 0

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const pick = (value: string) => {
    if (multiple) {
      onChange(
        selected.includes(value)
          ? selected.filter((s) => s !== value)
          : [...selected, value],
      )
      return
    }
    setOpen(false)
    onChange([value])
  }

  const triggerText =
    valueLabel ??
    (selected.length === 0
      ? label
      : selected.length === 1
        ? (options.find((o) => o.value === selected[0])?.label ?? label)
        : `${label} · ${selected.length}`)

  return (
    <div ref={rootRef} className={cn('max-w-full sm:relative', className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${selected.length > 0 ? triggerText : 'todos'}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          isActive
            ? 'border-transparent bg-elevated text-primary'
            : 'border-border bg-card text-secondary hover:bg-elevated hover:text-primary',
        )}
      >
        <Icon
          className={cn('size-3.5 shrink-0', isActive && 'text-accent')}
          aria-hidden="true"
        />
        <span className="min-w-0 truncate">{triggerText}</span>
        <ChevronDown
          className={cn(
            'size-3.5 shrink-0 text-muted transition-transform',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          aria-multiselectable={multiple || undefined}
          className={cn(
            'absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl shadow-black/20 sm:inset-x-auto sm:w-64',
            align === 'end' ? 'sm:right-0' : 'sm:left-0',
          )}
        >
          {options.map((opt) => {
            const OptIcon = opt.icon
            const isSelected = selected.includes(opt.value)
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => pick(opt.value)}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-elevated',
                    isSelected ? 'text-primary' : 'text-secondary',
                  )}
                >
                  {OptIcon && (
                    <OptIcon
                      className={cn(
                        'size-4 shrink-0',
                        isSelected ? 'text-accent' : 'text-muted',
                      )}
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                  {typeof opt.count === 'number' && (
                    <span className="font-mono text-xs tabular-nums text-muted">
                      {opt.count}
                    </span>
                  )}
                  <Check
                    className={cn(
                      'size-3.5 shrink-0 text-accent',
                      !isSelected && 'invisible',
                    )}
                    aria-hidden="true"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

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
