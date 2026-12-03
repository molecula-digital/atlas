import type { LucideIcon } from 'lucide-react'
import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  title: React.ReactNode
  /** Muted line (or paragraph) under the title. */
  description?: React.ReactNode
  breadcrumb?: BreadcrumbItem[]
  /** Icon shown in a tile above the title. */
  icon?: LucideIcon
  /** Color classes for the icon (e.g. an entry type's icon color). */
  iconClassName?: string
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
  iconClassName,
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
        {Icon && (
          <span className="mb-5 flex size-14 items-center justify-center rounded-xl border border-border bg-elevated">
            <Icon
              className={cn('size-6 text-accent', iconClassName)}
              aria-hidden="true"
            />
          </span>
        )}
        {label && (
          <p className="mb-3 font-mono text-xs lowercase text-muted">{label}</p>
        )}
        <h1 className="max-w-3xl font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-5xl">
          {title}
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
