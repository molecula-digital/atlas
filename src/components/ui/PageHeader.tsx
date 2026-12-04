import type { LucideIcon } from 'lucide-react'
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  title: React.ReactNode
  /** Muted line (or paragraph) under the title. */
  description?: React.ReactNode
  breadcrumb?: BreadcrumbItem[]
  /** Brand-accent icon shown beside the title. */
  icon?: LucideIcon
  /** Small lowercase mono label above the title, e.g. "(02) agenda". */
  label?: string
  /** Buttons row under the description. */
  actions?: React.ReactNode
  className?: string
}

/**
 * Top of every listing and detail page: mono breadcrumb, optional icon tile,
 * a big tight h1, a muted description, and an optional actions row.
 * Bottom padding only — top spacing comes from the layout.
 */
export function PageHeader({
  title,
  description,
  breadcrumb,
  icon: Icon,
  label,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('pb-8 md:pb-10', className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <Breadcrumb items={breadcrumb} className="mb-6" />
      )}
      <div className="rounded-2xl border border-border bg-card p-5 md:p-8">
        {label && (
          <p className="mb-3 font-mono text-xs lowercase text-muted">{label}</p>
        )}
        <h1 className="flex max-w-3xl items-center gap-4 font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-5xl">
          {Icon && (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent md:size-14">
              <Icon className="size-6" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0">{title}</span>
        </h1>
        {description && (
          <div className="mt-4 max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
            {description}
          </div>
        )}
        {actions && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {actions}
          </div>
        )}
      </div>
    </header>
  )
}
