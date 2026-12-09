import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { SocialLinkIcon } from '@/components/icons/SocialIcons'
import { EntryExternalLink } from '@/components/entries/EntryExternalLink'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

/*
 * Building blocks shared by the entry detail page and the public profile
 * detail (both live under /[category]/[slug]). Server components.
 */

export type DetailRow = {
  label: string
  value: ReactNode
  icon: LucideIcon
  /** Color for the value's own icon (e.g. the entry type color). */
  ValueIcon?: LucideIcon
  valueIconClassName?: string
}

/** Which entry the links belong to, for click tracking. */
export type DetailEntry = { slug: string; entryType: string }

function detailLinkType(link: DetailLink) {
  return link.label === 'Sitio web' ? ('website' as const) : undefined
}

export type DetailLink = {
  label: string
  url: string
  /** Key understood by `SocialLinkIcon` (globe, x, linkedin, mail…). */
  icon: string
}

/** Small lowercase mono heading used inside the aside cards and main column. */
export function DetailLabel({
  children,
  as: Tag = 'h2',
  id,
  className,
}: {
  children: ReactNode
  as?: 'h2' | 'h3' | 'p'
  id?: string
  className?: string
}) {
  return (
    <Tag
      id={id}
      className={cn('font-mono text-xs lowercase text-muted', className)}
    >
      {children}
    </Tag>
  )
}

/** Hairline-ruled key/value list in a card: `ubicación ........ culiacán`. */
export function DetailsCard({
  rows,
  title = 'detalles',
}: {
  rows: DetailRow[]
  title?: string
}) {
  if (rows.length === 0) return null
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <DetailLabel className="px-5 pt-4 pb-3">{title}</DetailLabel>
      <dl>
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 border-t border-border px-5 py-3"
          >
            <dt className="flex shrink-0 items-center gap-2 text-sm text-muted">
              <row.icon className="size-3.5 shrink-0" aria-hidden="true" />
              {row.label}
            </dt>
            <dd className="flex min-w-0 items-center justify-end gap-1.5 text-right text-sm font-medium break-words text-primary">
              {row.ValueIcon && (
                <row.ValueIcon
                  className={cn(
                    'size-3.5 shrink-0 text-accent',
                    row.valueIconClassName,
                  )}
                  aria-hidden="true"
                />
              )}
              <span className="min-w-0">{row.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Every outbound link of the entry as hairline rows with an external arrow. */
export function LinksCard({
  links,
  entry,
  title = 'enlaces',
}: {
  links: DetailLink[]
  entry: DetailEntry
  title?: string
}) {
  if (links.length === 0) return null
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <DetailLabel className="px-5 pt-4 pb-3">{title}</DetailLabel>
      <ul>
        {links.map((link) => (
          <li key={link.label} className="border-t border-border">
            <EntryExternalLink
              href={link.url}
              entry={entry}
              linkType={detailLinkType(link)}
              className="group flex items-center gap-3 px-5 py-3 text-sm text-secondary transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            >
              <SocialLinkIcon
                icon={link.icon}
                className="size-4 shrink-0 text-muted transition-colors group-hover:text-primary"
              />
              <span className="min-w-0 flex-1 truncate">{link.label}</span>
              <ArrowUpRight
                className="size-3.5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </EntryExternalLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Round icon-only pills for social profiles in the header actions row. */
export function SocialIconLinks({
  links,
  entry,
}: {
  links: DetailLink[]
  entry: DetailEntry
}) {
  if (links.length === 0) return null
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Redes">
      {links.map((link) => (
        <li key={link.label}>
          <EntryExternalLink
            href={link.url}
            entry={entry}
            linkType={detailLinkType(link)}
            aria-label={link.label}
            title={link.label}
            className={buttonVariants({ variant: 'outline', size: 'icon-lg' })}
          >
            <SocialLinkIcon icon={link.icon} className="size-4" />
          </EntryExternalLink>
        </li>
      ))}
    </ul>
  )
}
