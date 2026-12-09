'use client'

import Link from 'next/link'
import { formatCappedCount } from '@/lib/format'
import { captureNavLinkClicked } from '@/lib/analytics'
import type { NavLocation } from '@/lib/analytics-events'
import { cn } from '@/lib/utils'
import type { NavItem } from '@/components/layout/nav'

export const NAV_ROW =
  'flex h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'

/** Short stable key for a nav href: `/` is `inicio`, `/mapa` is `mapa`. */
export function navDestination(href: string): string {
  return href === '/' ? 'inicio' : href.replace(/^\//, '')
}

export function NavRow({
  item,
  active,
  exact,
  count,
  location,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  /** The row is the current page itself, not just a parent section. */
  exact: boolean
  count?: number | null
  /** Where the row is shown; when set, clicks are logged. */
  location?: NavLocation
  onNavigate?: () => void
}) {
  const Icon = item.icon
  return (
    <li>
      <Link
        href={item.href}
        onClick={() => {
          if (location)
            captureNavLinkClicked(location, navDestination(item.href))
          onNavigate?.()
        }}
        aria-current={exact ? 'page' : active ? 'true' : undefined}
        className={cn(
          NAV_ROW,
          active
            ? 'bg-elevated font-medium text-primary'
            : 'text-secondary hover:bg-elevated/60 hover:text-primary',
        )}
      >
        <Icon
          className={cn(
            'size-4 shrink-0',
            active ? 'text-accent' : 'text-muted',
          )}
          aria-hidden="true"
        />
        <span className="min-w-0 truncate">{item.label}</span>
        {count != null && (
          <span className="ml-auto font-mono text-xs tabular-nums text-muted">
            {formatCappedCount(count)}
          </span>
        )}
      </Link>
    </li>
  )
}

export function GroupLabel({ children }: { children: string }) {
  return (
    <p className="mb-1.5 px-3 font-mono text-xs lowercase text-muted">
      {children}
    </p>
  )
}
