'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Menu, Plus, Search, X } from 'lucide-react'
import { AtlasLogo } from '@/components/layout/AtlasLogo'
import { SidebarNav } from '@/components/layout/SidebarNav'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { MatrixBackground } from '@/components/layout/MatrixBackground'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  DIRECTORY_SEARCH_EVENT,
  MAX_QUERY_LENGTH,
  normalizeQuery,
} from '@/components/entries/useDirectoryFilters'

/**
 * The app shell: a fixed left sidebar on lg+, a slim top bar in the content
 * column (transparent and scrolling with the page on lg; sticky below lg so
 * the menu button stays reachable), and a drawer with the same sidebar below
 * lg. The page (main + footer) renders as `children` inside the content
 * column.
 *
 * The sidebar's per-type counts come from the same `getEntryCounts()` data
 * the home page and directory use, through its API route; until they load
 * (or if they fail) the rows render without counts.

 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  // The drawer remembers the route it was opened on and counts as closed on
  // any other route, so back/forward and link clicks close it without an
  // effect that sets state.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const drawerOpen = openedAt === pathname
  const setDrawerOpen = (next: boolean) => setOpenedAt(next ? pathname : null)
  const typeCounts = useTypeCounts()

  // The drawer only exists below lg; close it if the viewport grows past.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 64rem)')
    const onChange = () => {
      if (mq.matches) setOpenedAt(null)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
      <div className="relative min-h-screen w-full font-sans text-secondary selection:bg-accent selection:text-accent-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground"
        >
          Ir al contenido
        </a>

        <aside
          aria-label="Barra lateral"
          className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-background lg:block"
        >
          <SidebarNav typeCounts={typeCounts} />
        </aside>

        <div className="relative flex min-h-screen min-w-0 flex-col overflow-x-clip lg:pl-64">
          <MatrixBackground />
          <TopBar />
          {children}
        </div>

        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="dialog-overlay fixed inset-0 z-50 bg-black/60 lg:hidden" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="drawer-content fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-background outline-none lg:hidden"
          >
            <DialogPrimitive.Title className="sr-only">
              Menú de navegación
            </DialogPrimitive.Title>
            <div className="flex h-14 shrink-0 items-center justify-between pr-3 pl-6">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tech Atlas — inicio"
                className="flex items-center"
              >
                <AtlasLogo className="h-5 w-auto" />
              </Link>
              <DialogPrimitive.Close
                className={buttonVariants({
                  variant: 'ghost',
                  size: 'icon-md',
                })}
                aria-label="Cerrar menú"
              >
                <X className="size-5" />
              </DialogPrimitive.Close>
            </div>
            <div className="min-h-0 flex-1">
              <SidebarNav
                typeCounts={typeCounts}
                showLogo={false}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </div>
    </DialogPrimitive.Root>
  )
}

/** Published entries per type, fetched once per page load. */
function useTypeCounts(): Record<string, number> | null {
  const [counts, setCounts] = useState<Record<string, number> | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/directory/entries/counts', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { byType?: Record<string, number> } | null) => {
        if (data?.byType) setCounts(data.byType)
      })
      .catch(() => {
        // Counts are decoration; the sidebar works without them.
      })
    return () => controller.abort()
  }, [])

  return counts
}

function TopBar() {
  return (
    <header className="sticky top-0 z-30 h-14 shrink-0 border-b border-border bg-background/80 backdrop-blur-xl lg:relative lg:border-b-0 lg:bg-transparent lg:backdrop-blur-none">
      <SiteFrame
        outerClassName="h-full"
        className="flex h-full items-center justify-between gap-3"
      >
        <div className="flex min-w-0 items-center gap-2">
          <DialogPrimitive.Trigger asChild>
            <button
              type="button"
              className={buttonVariants({
                variant: 'ghost',
                size: 'icon-md',
                className: '-ml-2 lg:hidden',
              })}
              aria-label="Abrir menú"
            >
              <Menu className="size-5" />
            </button>
          </DialogPrimitive.Trigger>
          <Link
            href="/"
            className="flex shrink-0 items-center lg:hidden"
            aria-label="Tech Atlas — inicio"
          >
            <AtlasLogo className="h-5 w-auto" priority />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <TopBarSearch />
          <Link
            href="/dashboard"
            className={buttonVariants({
              variant: 'accent',
              size: 'md',
              className: 'hidden sm:inline-flex',
            })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agrega tu perfil
          </Link>
        </div>
      </SiteFrame>
    </header>
  )
}

/**
 * Top-bar search: on md and up an inline field that opens the directory
 * filtered by `?q=`; below md a round button to the directory, whose own
 * search field takes over. Without JavaScript the form is a plain GET to
 * /directorio.
 */
function TopBarSearch() {
  const router = useRouter()
  const [value, setValue] = useState('')

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = normalizeQuery(value)
    // A mounted listing (/directorio, /[category], /directorio/[city]) takes
    // the query in place and cancels the event, keeping its category or
    // municipio scope. Only when nobody handles it do we navigate.
    const unhandled = window.dispatchEvent(
      new CustomEvent<string>(DIRECTORY_SEARCH_EVENT, {
        detail: q,
        cancelable: true,
      }),
    )
    if (unhandled) {
      router.push(q ? `/directorio?q=${encodeURIComponent(q)}` : '/directorio')
    }
    setValue('')
  }

  return (
    <>
      <Link
        href="/directorio"
        aria-label="Buscar en el directorio"
        className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
      >
        <Search className="size-4" aria-hidden="true" />
      </Link>
      <form
        role="search"
        action="/directorio"
        method="get"
        onSubmit={onSubmit}
        className="relative hidden md:block"
      >
        <label htmlFor="topbar-search" className="sr-only">
          Buscar en el directorio
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          id="topbar-search"
          type="search"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={MAX_QUERY_LENGTH}
          autoComplete="off"
          placeholder="Buscar en el directorio"
          className="h-9 w-60 appearance-none rounded-full border border-border bg-card pr-3.5 pl-9 text-sm text-primary transition-colors placeholder:text-muted hover:bg-elevated focus:border-accent focus:bg-card focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-search-cancel-button]:appearance-none"
        />
      </form>
    </>
  )
}
