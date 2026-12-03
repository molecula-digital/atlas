import Link from 'next/link'
import { cn } from '@/lib/utils'

export interface ListCardProps {
  href: string
  title: React.ReactNode
  /** Two lines at most (one in the `sm` size). */
  description?: React.ReactNode
  /** Small lowercase mono line under the description (city, date, source). */
  meta?: React.ReactNode
  /** Top-right slot, usually an `<EntryBadge>` or `<Badge>`. */
  badge?: React.ReactNode
  /** Left slot, usually a `<LogoTile>` or an icon tile. */
  media?: React.ReactNode
  /** Analytics hook; only from client components. */
  onClick?: () => void
  /** Open in a new tab with an `<a>` instead of a client-side `<Link>`. */
  external?: boolean
  size?: 'md' | 'sm'
  titleAs?: 'h2' | 'h3' | 'h4' | 'span'
  className?: string
}

/**
 * The compact directory card used for entries everywhere: logo tile on the
 * left, name, a two-line description, mono metadata and a small badge in the
 * top-right corner. The whole card is the link.
 */
export function ListCard({
  href,
  title,
  description,
  meta,
  badge,
  media,
  onClick,
  external = false,
  size = 'md',
  titleAs: Title = 'h3',
  className,
}: ListCardProps) {
  const sm = size === 'sm'
  const classes = cn(
    'group flex h-full min-w-0 items-start rounded-2xl border border-border bg-card text-left transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    sm ? 'gap-3 p-3' : 'gap-4 p-4',
    className,
  )

  const body = (
    <>
      {media}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Title
            className={cn(
              'min-w-0 truncate font-semibold tracking-[-0.01em] text-primary',
              sm ? 'text-sm leading-5' : 'text-base leading-6',
            )}
          >
            {title}
          </Title>
          {badge && <span className="mt-0.5 shrink-0">{badge}</span>}
        </div>
        {description && (
          <div
            className={cn(
              'mt-1 text-secondary',
              sm
                ? 'line-clamp-1 text-[13px] leading-5'
                : 'line-clamp-2 text-sm leading-5',
            )}
          >
            {description}
          </div>
        )}
        {meta && (
          <div
            className={cn(
              'flex min-w-0 items-center gap-1.5 font-mono text-xs lowercase text-muted',
              sm ? 'mt-1' : 'mt-2',
            )}
          >
            {meta}
          </div>
        )}
      </div>
    </>
  )

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={classes}
      >
        {body}
      </a>
    )
  }

  return (
    <Link href={href} onClick={onClick} className={classes}>
      {body}
    </Link>
  )
}
