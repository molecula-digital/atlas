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
const MAX_LABELS = 3

/** Labels of municipalities east of this share of the width sit on their left. */
const FLIP_LABEL_AT = 0.6

interface HeroMapProps {
  cities: CityStat[]
  total: number
}

/**
 * The home's one map: Sinaloa shaded by entries per municipality, in a card
 * with a caption below (toolhub's featured card). Hovering or focusing a
 * municipality, on the map or in the caption chips, shows its breakdown in
 * the info panel. Clicking opens that municipality's directory.
 *
 * The map is portrait (400×519), so it always sizes from the card's width
 * and never from a fixed height: it cannot overflow the card. From sm to xl,
 * where the card spans the whole column, the info panel sits beside the map
 * instead of over it.
 */
export function HeroMap({ cities, total }: HeroMapProps) {
  const [active, setActive] = useState<string | null>(null)
  const activeCity = cities.find((city) => city.id === active) ?? null
  const live = cities.filter((city) => city.total > 0)

  return (
    <motion.figure
      id="map"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="min-w-0 scroll-mt-20 overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div
        className="grid sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-1"
        onMouseLeave={() => setActive(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setActive(null)
        }}
      >
        <div className={cn(styles.plate, 'relative p-4')}>
          <ChoroplethMap
            cities={cities}
            active={active}
            onActive={setActive}
            // Stacked, the map hugs the right edge so the Pacific on its
            // left leaves room for the info panel.
            className="ml-auto w-[88%] max-w-[22rem] sm:mx-auto sm:w-full sm:max-w-[20rem] xl:mr-0 xl:ml-auto xl:w-[88%]"
          />
          {/* Over the map's empty south-west (the Pacific) when stacked. */}
          <InfoCard
            city={activeCity}
            total={total}
            compact
            className="absolute bottom-3 left-3 w-[min(10rem,calc(100%-1.5rem))] border border-border bg-card/95 shadow-lg backdrop-blur-sm sm:hidden xl:block"
          />
        </div>
        <InfoCard
          city={activeCity}
          total={total}
          className="hidden border-l border-border p-5 sm:flex sm:flex-col sm:justify-center xl:hidden"
        />
      </div>

      <figcaption className="border-t border-border p-4">
        <p className="font-mono text-xs lowercase text-muted">
          mapa / registros por municipio
        </p>
        {live.length > 0 && (
          <Stagger
            as="ul"
            delay={0.15}
            className="mt-3 flex flex-wrap gap-1.5"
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
                    'inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    active === city.id
                      ? 'bg-primary text-background'
                      : 'bg-elevated text-primary hover:bg-border',
                  )}
                >
                  {city.seat ?? city.name}
                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                    {city.total}
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </figcaption>
    </motion.figure>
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
      <div aria-hidden="true" className="hidden xl:block">
        {shapes
          .filter((shape) => labelled.has(shape.id))
          .map((shape) => {
            const city = byId.get(shape.id)!
            return (
              <span
                key={`label-${shape.id}`}
                className={cn(
                  styles.label,
                  shape.cx / MAP_WIDTH > FLIP_LABEL_AT && styles.labelWest,
                  'absolute flex items-baseline gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium',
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

function InfoCard({
  city,
  total,
  compact = false,
  className,
}: {
  city: CityStat | null
  total: number
  /** Over the map: no hint line, so it covers as little land as possible. */
  compact?: boolean
  className?: string
}) {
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
                    className="group mt-3 inline-flex items-center gap-1 text-xs font-medium text-secondary transition-colors hover:text-primary"
                  >
                    Ver su directorio
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-secondary">
                  Todavía nadie lo ha registrado.{' '}
                  <Link
                    href="/dashboard"
                    className="font-medium text-accent hover:underline"
                  >
                    Agrega el primero
                  </Link>
                </p>
              )}
            </>
          ) : (
            <>
              <p className="font-mono text-xs lowercase text-muted">
                sinaloa · todo el estado
              </p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-semibold tabular-nums tracking-[-0.04em] text-primary">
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
