'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AtlasLogo } from '@/components/layout/AtlasLogo'
import { LiveSearch } from '@/components/entries/LiveSearch'
import { SEARCH_SURFACE } from '@/lib/analytics'
import { useSession } from '@/lib/auth-client'
import {
  CATEGORY_NAV,
  EXPLORE_NAV,
  isNavActive,
  isNavExact,
} from '@/components/layout/nav'
import { captureNavLinkClicked } from '@/lib/analytics'
import { GroupLabel, NavRow } from './NavRow'
import { SidebarAccount } from './SidebarAccount'

/**
 * Everything in the app sidebar: logo, the Explorar and Categorías groups,
 * the theme toggle and the account control. Shared by the fixed desktop
 * sidebar and the mobile drawer.
 */
export function SidebarNav({
  typeCounts,
  onNavigate,
  showLogo = true,
  location = 'sidebar',
}: {
  /** Published entries per type; null hides the counts. */
  typeCounts: Record<string, number> | null
  /** Called on any link click (the drawer closes itself). */
  onNavigate?: () => void
  showLogo?: boolean
  /** Which chrome this instance is, for analytics. */
  location?: 'sidebar' | 'drawer'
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
            onClick={() => {
              captureNavLinkClicked(location, 'inicio')
              onNavigate?.()
            }}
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
            surface={SEARCH_SURFACE.sidebar}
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
              location={location}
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
                count={typeCounts ? (typeCounts[item.type] ?? 0) : null}
                location={location}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      </nav>

      <SidebarAccount
        mounted={mounted}
        isPending={isPending}
        signedIn={Boolean(session)}
        name={session?.user.name}
        email={session?.user.email}
        image={session?.user.image}
        onNavigate={onNavigate}
      />
    </div>
  )
}
