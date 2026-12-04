'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Plus } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { AtlasLogo } from '@/components/layout/AtlasLogo'
import { LiveSearch } from '@/components/entries/LiveSearch'
import { buttonVariants } from '@/components/ui/button-variants'
import { useSession } from '@/lib/auth-client'
import { formatCappedCount } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  CATEGORY_NAV,
  EXPLORE_NAV,
  isNavActive,
  isNavExact,
  type NavItem,
} from '@/components/layout/nav'

const ROW =
  'flex h-9 items-center gap-3 rounded-xl px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent'

function NavRow({
  item,
  active,
  exact,
  count,
  iconClassName,
  accentActive = false,
  onNavigate,
}: {
  item: NavItem
  active: boolean
  /** The row is the current page itself, not just a parent section. */
  exact: boolean
  count?: number | null
  iconClassName?: string
  /** Paint the active row green (sections, not categories). */
  accentActive?: boolean
  onNavigate?: () => void
}) {
  const Icon = item.icon
  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={exact ? 'page' : active ? 'true' : undefined}
        className={cn(
          ROW,
          active
            ? accentActive
              ? 'bg-accent/12 font-medium text-accent'
              : 'bg-elevated font-medium text-primary'
            : 'text-secondary hover:bg-elevated/60 hover:text-primary',
        )}
      >
        <Icon
          className={cn(
            'size-4 shrink-0',
            active
              ? accentActive
                ? 'text-accent'
                : 'text-primary'
              : (iconClassName ?? 'text-muted'),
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

function GroupLabel({ children }: { children: string }) {
  return (
    <p className="mb-1.5 px-3 font-mono text-xs lowercase text-muted">
      {children}
    </p>
  )
}

/**
 * Everything in the app sidebar: logo, the Explorar and Categorías groups,
 * the theme toggle and the account control. Shared by the fixed desktop
 * sidebar and the mobile drawer.
 */
export function SidebarNav({
  typeCounts,
  onNavigate,
  showLogo = true,
}: {
  /** Published entries per type; null hides the counts. */
  typeCounts: Record<string, number> | null
  /** Called on any link click (the drawer closes itself). */
  onNavigate?: () => void
  showLogo?: boolean
}) {
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  // The session is unknown during SSR, so the skeleton must be the first
  // render on both sides. Rendering the link on the server and the skeleton on
  // the client hydrated two different trees. `useSyncExternalStore` returns
  // false on the server and during hydration, true once mounted.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  return (
    <div className="flex h-full min-h-0 flex-col">
      {showLogo && (
        <div className="flex h-14 shrink-0 items-center px-6">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            aria-label="Tech Atlas — inicio"
          >
            <AtlasLogo className="h-5 w-auto" priority />
          </Link>
        </div>
      )}

      {showLogo && (
        <div className="px-3 pb-2">
          <LiveSearch
            label="Buscar en el directorio"
            placeholder="Buscar"
            inputClassName="h-9 rounded-lg border-transparent bg-elevated pl-3 text-sm focus:bg-card"
          />
        </div>
      )}

      <nav
        aria-label="Navegación principal"
        className="min-h-0 flex-1 overflow-y-auto px-3 pt-4 pb-6"
      >
        <GroupLabel>explorar</GroupLabel>
        <ul className="space-y-0.5">
          {EXPLORE_NAV.map((item) => (
            <NavRow
              key={item.href}
              item={item}
              active={isNavActive(item.href, pathname)}
              exact={isNavExact(item.href, pathname)}
              accentActive
              onNavigate={onNavigate}
            />
          ))}
        </ul>

        <div className="mt-7">
          <GroupLabel>categorías</GroupLabel>
          <ul className="space-y-0.5">
            {CATEGORY_NAV.map((item) => (
              <NavRow
                key={item.type}
                item={item}
                active={isNavActive(item.href, pathname)}
                exact={isNavExact(item.href, pathname)}
                iconClassName={item.iconClassName}
                count={typeCounts ? (typeCounts[item.type] ?? 0) : null}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      </nav>

      <div className="shrink-0 space-y-3 border-t border-border p-3">
        <div className="flex items-center justify-between px-3">
          <span className="font-mono text-xs lowercase text-muted">tema</span>
          <ThemeToggle />
        </div>
        {!mounted || isPending ? (
          <div
            aria-hidden="true"
            className="h-12 animate-pulse rounded-xl bg-elevated"
          />
        ) : session ? (
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className={cn(
              ROW,
              'h-auto py-2 text-secondary hover:bg-elevated hover:text-primary',
            )}
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-elevated text-sm font-semibold uppercase text-primary"
            >
              {(session.user.name || session.user.email || '?').charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-primary">
                {session.user.name || session.user.email}
              </span>
              <span className="flex items-center gap-1 font-mono text-xs lowercase text-muted">
                <LayoutDashboard className="size-3" aria-hidden="true" />
                Dashboard
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className={buttonVariants({
              variant: 'secondary',
              size: 'md',
              className: 'w-full',
            })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agrega tu perfil
          </Link>
        )}
      </div>
    </div>
  )
}
