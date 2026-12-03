import Link from 'next/link'
import { Fragment } from 'react'
import { cn } from '@/lib/utils'

export interface BreadcrumbItem {
  label: string
  href?: string
  /**
   * Renders the crumb as a button instead of a link — for in-page actions such
   * as clearing directory filters, where there is no URL to navigate to.
   * Ignored when `href` is set.
   */
  onClick?: () => void
}

const CRUMB_INTERACTIVE =
  'rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** Small lowercase mono trail: `inicio / directorio / startups`. */
export function Breadcrumb({
  items,
  className,
}: {
  items: BreadcrumbItem[]
  className?: string
}) {
  return (
    <nav
      aria-label="Ruta de navegación"
      className={cn('mb-6 font-mono text-xs lowercase text-muted', className)}
    >
      <ol className="flex flex-wrap items-center gap-y-1">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && (
                <li aria-hidden="true" className="mx-2 text-muted/60">
                  /
                </li>
              )}
              <li className="min-w-0">
                {item.href ? (
                  <Link href={item.href} className={CRUMB_INTERACTIVE}>
                    {item.label}
                  </Link>
                ) : item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={cn(
                      CRUMB_INTERACTIVE,
                      'cursor-pointer lowercase',
                    )}
                  >
                    {item.label}
                  </button>
                ) : (
                  <span
                    className="text-secondary"
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
