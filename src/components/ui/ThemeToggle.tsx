'use client'

import { useState, useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { Sun, Moon, Contrast, Check } from 'lucide-react'
import { useDisclosure } from '@/hooks/useDisclosure'
import { cn } from '@/lib/utils'

// `Contrast` — a half-filled disc — stands in for "follow the system", which
// reads as light/dark duality rather than a device.
const OPTIONS = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Contrast },
] as const

const subscribe = () => () => {}

function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}

/**
 * Theme picker. `segmented` (sidebar) shows the three options as a pill of
 * icon buttons; `menu` (default) is a round icon button with a dropdown.
 */
export default function ThemeToggle({
  className = '',
  variant = 'menu',
}: {
  className?: string
  variant?: 'menu' | 'segmented'
}) {
  if (variant === 'segmented') return <SegmentedToggle className={className} />
  return <MenuToggle className={className} />
}

function SegmentedToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()

  return (
    <div
      role="group"
      aria-label="Tema"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5',
        className,
      )}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mounted && theme === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            className={cn(
              'flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
              active
                ? 'bg-elevated text-primary'
                : 'text-muted hover:text-primary',
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}

function MenuToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const { open, setOpen, ref, toggle } = useDisclosure()
  const mounted = useMounted()
  // Bumped on every pick; remounting the icon under a new key replays the
  // CSS animation. Starts at 0 so the first paint stays still.
  const [swapCount, setSwapCount] = useState(0)

  const ActiveIcon = mounted
    ? (OPTIONS.find((o) => o.value === theme)?.Icon ?? Contrast)
    : Contrast

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
        aria-label="Cambiar tema"
        aria-haspopup="true"
        aria-expanded={open}
        className="flex size-9 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <ActiveIcon
          key={swapCount}
          className={cn('size-4', swapCount && 'animate-theme-icon')}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-40 rounded-xl border border-border bg-card p-1 shadow-xl">
          {OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setTheme(value)
                setOpen(false)
                setSwapCount((n) => n + 1)
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-elevated hover:text-primary"
            >
              <Icon className="size-4" />
              {label}
              {theme === value && (
                <Check className="ml-auto size-3.5 text-accent" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
