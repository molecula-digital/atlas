import { Clock } from 'lucide-react'
import { EntryStrip } from '@/components/entries/EntryStrip'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { ENTRY_SURFACE } from '@/lib/analytics-events'
import type { HomeEntry } from './FeaturedSection'

/**
 * The latest entries as a ruled list: compact list cards with their own
 * chrome removed, so the rows read as one table with hairlines between them.
 */
export function LatestSection({ entries }: { entries: HomeEntry[] }) {
  const displayLatest = entries.slice(0, 5)
  if (displayLatest.length === 0) return null

  return (
    <section aria-labelledby="nuevos-title" className="mt-14 md:mt-20">
      <SectionHeader
        id="nuevos-title"
        icon={Clock}
        title="Lo más nuevo"
        description="Los últimos registros que se sumaron al directorio."
      />
      <Stagger
        as="ul"
        className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
      >
        {displayLatest.map((entry) => (
          <StaggerItem as="li" key={entry.slug} className="min-w-0">
            <EntryStrip
              slug={entry.slug}
              name={entry.name}
              entryType={entry.entryType}
              logo={entry.logo}
              tagline={entry.tagline}
              city={entry.city}
              surface={ENTRY_SURFACE.homeLatest}
              className="rounded-none border-0 bg-transparent px-4 py-3.5 focus-visible:-outline-offset-2 sm:px-5"
            />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
