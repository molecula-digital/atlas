'use client'

import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { formatCappedCount } from '@/lib/format'
import { cn } from '@/lib/utils'

/** One category pill: icon in the type's color, label, mono count. */
export function CategoryChip({
  href,
  label,
  count,
  icon: Icon,
  iconClassName,
  active,
  onSelect,
}: {
  href: string
  label: string
  count: number
  icon: LucideIcon
  iconClassName?: string
  active: boolean
  onSelect: () => void
}) {
  return (
    <li className="max-w-full">
      <Link
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault()
          onSelect()
        }}
        className={cn(
          'inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          active
            ? 'border-transparent bg-primary text-background'
            : 'border-border bg-card text-secondary hover:bg-elevated hover:text-primary',
        )}
      >
        <Icon
          className={cn(
            'size-3.5 shrink-0',
            active ? 'text-background' : (iconClassName ?? 'text-muted'),
          )}
          aria-hidden="true"
        />
        <span className="min-w-0 truncate">{label}</span>
        <span
          className={cn(
            'shrink-0 font-mono text-[11px] tabular-nums',
            active ? 'text-background/70' : 'text-muted',
          )}
        >
          {formatCappedCount(count)}
        </span>
      </Link>
    </li>
  )
}
