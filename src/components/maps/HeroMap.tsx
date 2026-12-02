'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { EASE, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { pluralize, typeBreakdown, type CityStat } from '@/lib/city-stats'
import { cn } from '@/lib/utils'
import { MAP_HEIGHT, MAP_WIDTH, MUNICIPALITY_SHAPES } from './sinaloa-shapes'
import styles from './hero-map.module.css'

/** Labels beyond this many would start colliding around Culiacán. */
const MAX_LABELS = 5

interface HeroMapProps {
  cities: CityStat[]
  total: number
}

/**
 * The home's one map: Sinaloa shaded by entries per municipality. Hovering or
 * focusing a municipality, on the map or in the chips below it, shows its
 * breakdown in the info card. Clicking opens that municipality's directory.
 */
export function HeroMap({ cities, total }: HeroMapProps) {
  const [active, setActive] = useState<string | null>(null)
  const activeCity = cities.find((city) => city.id === active) ?? null
  const live = cities.filter((city) => city.total > 0)

  return (
    <div id="map" className="min-w-0 scroll-mt-20">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: EASE }}
        className={cn(
          styles.plate,
          'grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border p-4 sm:p-5 lg:block lg:h-[34rem] lg:p-0',
        )}
        onMouseLeave={() => setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setActive(null)
        }}
      >
        <ChoroplethMap
          cities={cities}
          active={active}
          onActive={setActive}
          className="w-full lg:absolute lg:inset-y-6 lg:left-1/2 lg:w-auto lg:-translate-x-[40%]"
        />
        <InfoCard city={activeCity} total={total} />
      </motion.div>

      {live.length > 0 && (
        <Stagger
          as="ul"
          delay={0.15}
          className="mt-3 flex flex-wrap gap-2"
          aria-label="Municipios con registros"
        >
          {live.map((city) => (
            <StaggerItem as="li" key={city.id}>
              <Link
                href={`/directorio/${city.id}`}
                onMouseEnter={() => setActive(city.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(city.id)}
                onBlur={() => setActive(null)}
                className={cn(
                  'inline-flex items-baseline gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                  active === city.id
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border bg-card text-primary hover:border-accent/60',
                )}
              >
                {city.seat ?? city.name}
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {city.total}
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  )
}

function ChoroplethMap({
  cities,
  active,
  onActive,
  className,
}: {
  cities: CityStat[]
  active: string | null
  onActive: (id: string | null) => void
  className?: string
}) {
  const byId = new Map(cities.map((city) => [city.id, city]))
  const max = Math.max(1, ...cities.map((city) => city.total))
  const shapes = MUNICIPALITY_SHAPES.filter((shape) => byId.has(shape.id))
  const activeShape = shapes.find((shape) => shape.id === active)
  const liveShapes = shapes.filter((shape) => byId.get(shape.id)!.total > 0)
  const router = useRouter()
  // Entrance order: north to south, following the state's shape.
  const order = new Map(
    [...shapes]
      .sort((a, b) => a.cy - b.cy)
      .map((shape, index) => [shape.id, index]),
  )
  const labelled = new Set(
    cities
      .filter((city) => city.total > 0)
      .slice(0, MAX_LABELS)
      .map((city) => city.id),
  )

  return (
    <div
      className={cn('relative', className)}
      style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}
    >
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className={cn(styles.svg, 'h-full w-full')}
        role="group"
        aria-label="Mapa de Sinaloa: registros por municipio"
      >
        <g>
          {shapes.map((shape) => {
            const city = byId.get(shape.id)!
            const live = city.total > 0
            // sqrt keeps a 12-entry municipality visible next to a 49-entry one.
            const heat = Math.round(15 + 40 * Math.sqrt(city.total / max))
            return (
              <motion.g
                key={shape.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.3,
                  ease: EASE,
                  delay: 0.05 + (order.get(shape.id) ?? 0) * 0.025,
                }}
              >
                <a
                  href={`/directorio/${shape.id}`}
                  onClick={(event) => {
                    // An SVG <a> is not a next/link: navigate client-side,
                    // but leave modified clicks (new tab, etc.) to the browser.
                    if (
                      event.button !== 0 ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    )
                      return
                    event.preventDefault()
                    router.push(`/directorio/${shape.id}`)
                  }}
                  aria-label={`${city.name}: ${pluralize(city.total, 'registro', 'registros')}`}
                  // Only municipalities with entries take focus, so tabbing does
                  // not walk 18 shapes to reach the rest of the page.
                  tabIndex={live ? 0 : -1}
                  className={cn(
                    styles.muni,
                    live && styles.muniLive,
                    active === shape.id && styles.muniOn,
                  )}
                  style={{ '--heat': `${heat}%` } as CSSProperties}
                  onMouseEnter={() => onActive(shape.id)}
                  onFocus={() => onActive(shape.id)}
                >
                  <path d={shape.d} />
                </a>
              </motion.g>
            )
          })}
        </g>

        {/* Redraw the highlighted border on top so neighbours never cover it. */}
        {activeShape && (
          <path
            d={activeShape.d}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={1.4}
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}

        {liveShapes.map((shape) => (
          <motion.circle
            key={`pin-${shape.id}`}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: EASE, delay: 0.55 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            className={styles.pin}
            cx={shape.cx}
            cy={shape.cy}
            r={3.2}
          />
        ))}
      </svg>

      {/* HTML labels stay crisp at any scale; too crowded on the small map. */}
      <div aria-hidden="true" className="hidden lg:block">
        {shapes
          .filter((shape) => labelled.has(shape.id))
          .map((shape) => {
            const city = byId.get(shape.id)!
            return (
              <span
                key={`label-${shape.id}`}
                className={cn(
                  styles.label,
                  'absolute flex items-baseline gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm',
                  active === shape.id
                    ? 'border-primary bg-primary text-background'
                    : 'border-border bg-card text-primary',
                )}
                style={{
                  left: `${(shape.cx / MAP_WIDTH) * 100}%`,
                  top: `${(shape.cy / MAP_HEIGHT) * 100}%`,
                }}
              >
                {city.seat ?? city.name}
                <span className="font-mono text-[11px] tabular-nums opacity-75">
                  {city.total}
                </span>
              </span>
            )
          })}
      </div>
    </div>
  )
}

function InfoCard({ city, total }: { city: CityStat | null; total: number }) {
  const rows = city ? typeBreakdown(city.byType) : []
  const top = rows[0]?.count ?? 1

  return (
    <div className="relative z-10 min-w-0 rounded-xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur-sm sm:p-4 lg:absolute lg:bottom-5 lg:left-5 lg:w-[15rem]">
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
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                Municipio{city.seat ? ` · ${city.seat}` : ''}
              </p>
              <p className="mt-1 flex items-baseline justify-between gap-3">
                <span className="truncate font-display text-lg font-bold text-primary sm:text-xl">
                  {city.name}
                </span>
                <span className="font-display text-2xl font-bold tabular-nums tracking-tight text-accent sm:text-3xl">
                  {city.total}
                </span>
              </p>
              {rows.length > 0 ? (
                <>
                  <ul className="mt-3 space-y-2">
                    {rows.slice(0, 4).map((row, index) => (
                      <li key={row.type} className="text-xs">
                        <span className="flex justify-between gap-2 text-secondary">
                          {row.label}
                          <span className="font-mono tabular-nums text-primary">
                            {row.count}
                          </span>
                        </span>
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
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/directorio/${city.id}`}
                    className="mt-3 inline-flex items-center gap-1 font-mono text-xs font-semibold text-accent hover:underline"
                  >
                    Ver su directorio
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-secondary">
                  Todavía nadie lo ha registrado.{' '}
                  <Link
                    href="/dashboard"
                    className="font-semibold text-accent hover:underline"
                  >
                    Agrega el primero
                  </Link>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                Sinaloa · todo el estado
              </p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tabular-nums tracking-tight text-primary sm:text-4xl">
                  {total}
                </span>
                <span className="text-sm text-secondary">registros</span>
              </p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
