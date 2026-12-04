import Link from 'next/link'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SectionHeaderProps {
  title: React.ReactNode
  /** Small lowercase mono label above the title, e.g. "01 / eventos". */
  label?: string
  /** Brand-accent icon shown beside the title. */
  icon?: LucideIcon
  /** Muted line under the title. */
  description?: React.ReactNode
  /** Right-aligned link, e.g. to the full listing. */
  href?: string
  /** Text of the right link. Defaults to "Ver todo". */
  linkLabel?: string
  /** Extra right-side content (buttons, filters); renders after the link. */
  action?: React.ReactNode
  /** Put on the heading, for `aria-labelledby` on the section. */
  id?: string
  as?: 'h2' | 'h3'
  className?: string
}

/**
 * Style of the right-hand "Ver todo →" link. Exported for headers that place
 * their own link through `action` (e.g. one that reports analytics).
 */
export const SECTION_LINK_CLASS =
  'group inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-secondary transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/**
 * Section heading: optional mono label, a tight sans title, an optional muted
 * description, and an optional "Ver todo →" link on the right.
 */
export function SectionHeader({
  title,
  label,
  icon: Icon,
  description,
  href,
  linkLabel = 'Ver todo',
  action,
  id,
  as: Heading = 'h2',
  className,
}: SectionHeaderProps) {
  const hasRight = Boolean(href || action)
  return (
    <div
      className={cn(
        'mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6',
        className,
      )}
    >
      <div className="min-w-0">
        {label && (
          <p className="mb-2 font-mono text-xs lowercase text-muted">{label}</p>
        )}
        <Heading
          id={id}
          className="flex items-center gap-3 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
        >
          {Icon && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent">
              <Icon className="size-4" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0">{title}</span>
        </Heading>
        {description && (
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-secondary">
            {description}
          </p>
        )}
      </div>
      {hasRight && (
        <div className="flex shrink-0 items-center gap-3">
          {href && (
            <Link href={href} className={SECTION_LINK_CLASS}>
              {linkLabel}
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          )}
          {action}
        </div>
      )}
    </div>
  )
}
