import { XCircle } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Building blocks for the dashboard lists (Mis registros, Mis empleos):
 * a hairline stats grid, a hairline-ruled list of rows in one rounded panel,
 * and a matching loading skeleton.
 */

export function StatGrid({
  items,
}: {
  items: { label: string; value: number; highlight?: boolean }[]
}) {
  return (
    <dl
      className="grid divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex min-w-0 flex-col-reverse px-4 py-3.5 md:px-5"
        >
          <dt className="mt-1.5 truncate font-mono text-xs lowercase text-muted">
            {item.label}
          </dt>
          <dd
            className={cn(
              'text-2xl font-semibold leading-none tracking-[-0.035em] tabular-nums',
              item.highlight ? 'text-accent' : 'text-primary',
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function ResourceList({
  label,
  children,
}: {
  /** Accessible name of the list. */
  label: string
  children: ReactNode
}) {
  return (
    <ul
      aria-label={label}
      className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
    >
      {children}
    </ul>
  )
}

/**
 * One row: icon tile, title with badges, mono meta, an optional moderation
 * note, and pill actions (right on desktop, under the text on mobile).
 */
export function ResourceRow({
  media,
  title,
  badges,
  meta,
  note,
  actions,
  href,
  linkLabel,
  dimmed = false,
}: {
  media: ReactNode
  title: ReactNode
  badges?: ReactNode
  meta?: ReactNode
  note?: ReactNode
  actions?: ReactNode
  /** Makes the whole row a link. Action controls stay above it. */
  href?: string
  linkLabel?: string
  dimmed?: boolean
}) {
  return (
    <li
      className={cn(
        'relative flex flex-col gap-3 p-4 transition-colors hover:bg-elevated/50 sm:flex-row sm:items-start sm:gap-4',
      )}
    >
      {href && (
        <Link
          href={href}
          aria-label={linkLabel}
          className="absolute inset-0 z-0 rounded-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        />
      )}
      <div
        className={cn(
          'flex min-w-0 flex-1 items-start gap-4',
          dimmed && 'opacity-60',
        )}
      >
        {media}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="min-w-0 truncate text-base font-semibold leading-6 tracking-[-0.01em] text-primary">
              {title}
            </h3>
            {badges}
          </div>
          {meta && (
            <p className="mt-1 font-mono text-xs lowercase text-muted">
              {meta}
            </p>
          )}
          {note}
        </div>
      </div>
      {actions && (
        <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-2 pl-16 sm:pl-0">
          {actions}
        </div>
      )}
    </li>
  )
}

/** Icon tile for a row (48px, rounded-xl). */
export function RowIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated">
      {children}
    </span>
  )
}

export function ModerationNote({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/8 px-3 py-2 text-[13px] leading-5 text-red-700 dark:text-red-300">
      <XCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <p className="min-w-0">
        <span className="font-medium">Nota de moderación: </span>
        {children}
      </p>
    </div>
  )
}

export function ResourceListSkeleton({ stats = 3 }: { stats?: number }) {
  return (
    <div className="animate-pulse space-y-4" aria-hidden="true">
      <div
        className="grid divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card"
        style={{ gridTemplateColumns: `repeat(${stats}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: stats }, (_, i) => (
          <div key={i} className="space-y-2 px-4 py-4 md:px-5">
            <div className="h-3 w-16 rounded-full bg-elevated" />
            <div className="h-7 w-10 rounded-md bg-elevated" />
          </div>
        ))}
      </div>
      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-start gap-4 p-4">
            <div className="size-12 shrink-0 rounded-xl bg-elevated" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-48 max-w-full rounded-full bg-elevated" />
              <div className="h-3 w-32 rounded-full bg-elevated" />
            </div>
            <div className="hidden h-8 w-20 rounded-full bg-elevated sm:block" />
          </div>
        ))}
      </div>
    </div>
  )
}
