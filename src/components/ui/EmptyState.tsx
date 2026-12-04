import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  subtitle?: ReactNode
  action?: ReactNode
  className?: string
}

/**
 * The one "nothing here" state: an icon tile over a short title and an
 * optional subtitle and action. Listings use it bare; the dashboard adds a
 * subtitle and an action.
 */
export function EmptyState({
  icon: Icon,
  title,
  subtitle,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center px-4 py-16 text-center',
        className,
      )}
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-elevated text-muted">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <p className="text-base font-medium text-primary">{title}</p>
      {subtitle && (
        <div className="mt-1.5 max-w-sm text-sm text-muted">{subtitle}</div>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
