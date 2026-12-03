import { AppShell } from '@/components/layout/AppShell'
import { Footer } from '@/components/layout/Footer'

/**
 * Server half of the app shell: the client shell (sidebar, top bar, drawer)
 * with the page and the footer in the content column. The sidebar loads its
 * per-type counts itself from `/api/directory/entries/counts`, so no route's
 * render depends on the database through the layout.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      {children}
      <Footer />
    </AppShell>
  )
}
