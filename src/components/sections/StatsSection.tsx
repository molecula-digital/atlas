import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ENTRY_TYPES, ENTRY_TYPE_CONFIG } from '@/config'
import { CountUp } from '@/components/motion/CountUp'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import type { EntryCounts } from '@/lib/entry-counts'
import { ENTRY_TYPE_ICON_CLASS } from '@/lib/entry-type-style'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { cn } from '@/lib/utils'

/**
 * Entries per type in a hairline-ruled grid (uplink style): each cell is a
 * category link with a big count and a lowercase mono label. The 1px rules
 * are the container's background showing through a 1px gap.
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
              className="group flex h-full flex-col gap-6 p-4 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:p-5"
            >
              <span className="flex items-center justify-between">
                {Icon ? (
                  <Icon
                    className={cn('size-4', ENTRY_TYPE_ICON_CLASS[type])}
                    aria-hidden="true"
                  />
                ) : (
                  <span />
                )}
                <ArrowUpRight
                  className="size-4 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-auto min-w-0">
                <CountUp
                  value={count}
                  className="block text-4xl font-semibold leading-none tabular-nums tracking-[-0.04em] text-primary md:text-5xl"
                />
                <span className="mt-2 block font-mono text-xs leading-snug lowercase text-muted transition-colors group-hover:text-secondary">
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
