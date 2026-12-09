'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { SignupLink } from '@/components/auth/SignupLink'
import { EASE } from '@/components/motion/Reveal'
import { typeBreakdown, type CityStat } from '@/lib/city-stats'
import { SIGNUP_SURFACE, captureMapPanelCtaClicked } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import styles from './hero-map.module.css'

interface MunicipalityPanelProps {
  city: CityStat | null
  total: number
  /** Over the map: no hint line, so it covers as little land as possible. */
  compact?: boolean
  /** How many type rows to show; the dedicated page shows all of them. */
  maxRows?: number
  /** Type rows draw a comparison bar; off for a calmer, text-only breakdown. */
  showBars?: boolean
  /** Shows a "see the whole state" action when a municipality is selected. */
  onClear?: () => void
  className?: string
}

/**
 * Detail for the municipality under the cursor (or the whole state when none
 * is active): count, breakdown by entry type and a link to its directory.
 */
export function MunicipalityPanel({
  city,
  total,
  compact = false,
  showBars = true,
  maxRows = 4,
  onClear,
  className,
}: MunicipalityPanelProps) {
  const rows = city ? typeBreakdown(city.byType) : []
  const top = rows[0]?.count ?? 1

  return (
    <div className={cn('z-10 min-w-0 rounded-xl p-3', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={city?.id ?? 'state'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15, ease: EASE }}
        >
          {city ? (
            <>
              <p className="font-mono text-xs lowercase text-muted">
                municipio{city.seat ? ` · ${city.seat}` : ''}
              </p>
              <p className="mt-1 flex items-baseline justify-between gap-3">
                <span className="truncate text-lg font-semibold tracking-[-0.02em] text-primary">
                  {city.name}
                </span>
                <span className="text-2xl font-semibold tabular-nums tracking-[-0.04em] text-accent">
                  {city.total}
                </span>
              </p>
              {rows.length > 0 ? (
                <>
                  <ul className="mt-3 space-y-2">
                    {rows.slice(0, maxRows).map((row, index) => (
                      <li key={row.type} className="text-xs">
                        <span className="flex justify-between gap-2 text-secondary">
                          {row.label}
                          <span className="font-mono tabular-nums text-primary">
                            {row.count}
                          </span>
                        </span>
                        {showBars && (
                          <motion.span
                            className={cn(styles.bar, 'mt-1 block')}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: row.count / top }}
                            transition={{
                              duration: 0.3,
                              ease: EASE,
                              delay: index * 0.03,
                            }}
                          />
                        )}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Link
                      href={`/directorio/${city.id}`}
                      onClick={() =>
                        captureMapPanelCtaClicked('view_directory', city.id)
                      }
                      className="group inline-flex items-center gap-1 text-xs font-medium text-secondary transition-colors hover:text-primary"
                    >
                      Ver su directorio
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                    {onClear && (
                      <button
                        type="button"
                        onClick={onClear}
                        className="cursor-pointer rounded-sm text-xs text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        Ver todo el estado
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-2 text-xs leading-relaxed text-secondary">
                    Todavía nadie lo ha registrado.{' '}
                    <SignupLink
                      surface={SIGNUP_SURFACE.mapPanel}
                      onClick={() =>
                        captureMapPanelCtaClicked('add_entry', city.id)
                      }
                      className="font-medium text-accent hover:underline"
                    >
                      Agrega el primero
                    </SignupLink>
                  </p>
                  {onClear && (
                    <button
                      type="button"
                      onClick={onClear}
                      className="mt-2 cursor-pointer text-xs text-muted transition-colors hover:text-primary"
                    >
                      Ver todo el estado
                    </button>
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-xl font-semibold tabular-nums tracking-[-0.04em] text-primary">
                  {total}
                </span>
                <span className="text-sm text-secondary">registros</span>
              </p>
              {!compact && (
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Elige un municipio para ver su desglose.
                </p>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
