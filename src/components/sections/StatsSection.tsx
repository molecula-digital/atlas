import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ENTRY_TYPES, ENTRY_TYPE_CONFIG } from '@/config'
import { CountUp } from '@/components/motion/CountUp'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import type { EntryCounts } from '@/lib/entry-counts'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'

/**
 * Entries per type in a hairline-ruled grid (uplink style): each cell is a
 * category link with a big count, a lowercase mono label and the category
 * icon as a large, semi-opaque watermark.
 */
export function StatsSection({ counts }: { counts: EntryCounts }) {
  const stats = ENTRY_TYPES.map((type) => {
    const config = ENTRY_TYPE_CONFIG[type]
    return {
      type,
      label: config.labelPlural,
      description: config.description,
      slug: config.slug,
      Icon: ENTRY_TYPE_ICON_MAP[config.icon],
      count: counts.byType[type] || 0,
    }
  })

  return (
    <section aria-labelledby="stats-title" className="mt-14 md:mt-20">
      <h2 id="stats-title" className="sr-only">
        Registros por categoría
      </h2>
      <Stagger
        as="ul"
        className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3 xl:grid-cols-6"
      >
        {stats.map(({ type, label, description, slug, Icon, count }) => (
          <StaggerItem as="li" key={type} className="min-w-0 bg-card">
            <Link
              href={`/${slug}`}
              title={description}
              className="group relative flex h-full flex-col justify-end overflow-hidden px-3 py-2.5 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-3.5 md:py-3"
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="pointer-events-none absolute -right-3 -bottom-3 size-16 text-primary/[0.08] transition-colors duration-300 group-hover:text-accent/[0.16]"
                />
              )}
              <ArrowUpRight
                className="absolute top-2 right-2 size-3.5 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              />
              <span className="relative z-10 min-w-0">
                <CountUp
                  value={count}
                  className="block text-3xl font-semibold leading-none tabular-nums tracking-[-0.04em] text-primary"
                />
                <span className="mt-1 block font-mono text-xs leading-snug lowercase text-muted transition-colors group-hover:text-secondary">
                  {label}
                </span>
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
