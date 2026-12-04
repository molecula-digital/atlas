import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A form section: title and description on the left, fields on the right
 * once the form is wide enough (container query), stacked otherwise.
 * Put the sections inside a `@container` element.
 */
export function FormSection({
  title,
  description,
  label,
  icon: Icon,
  children,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  /** Small mono label above the title, e.g. "01 / imágenes". */
  label?: string
  icon?: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'mb-5 grid gap-5 rounded-2xl border border-border bg-card p-5 last:mb-0 md:p-8 @3xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] @3xl:gap-10',
        className,
      )}
    >
      <div className="min-w-0">
        {label && (
          <p className="mb-2 font-mono text-xs lowercase text-muted">{label}</p>
        )}
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-primary">
          {Icon && <Icon className="size-4 text-muted" aria-hidden="true" />}
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  )
}

/** Bottom row of a form: secondary action on the left, primary on the right. */
export function FormActions({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6',
        className,
      )}
    >
      {children}
    </div>
  )
}
