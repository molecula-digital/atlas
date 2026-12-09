'use client'

import { type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'motion/react'
import { EASE } from '@/components/motion/Reveal'
import { pluralize, type CityStat } from '@/lib/city-stats'
import {
  captureMapMunicipalitySelected,
  type MapSurface,
} from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { MAP_HEIGHT, MAP_WIDTH, MUNICIPALITY_SHAPES } from './sinaloa-shapes'
import styles from './hero-map.module.css'

/** Labels beyond this many would start colliding around Culiacán. */
const MAX_LABELS = 3

/** Labels of municipalities east of this share of the width sit on their left. */
const FLIP_LABEL_AT = 0.6

interface ChoroplethMapProps {
  cities: CityStat[]
  active: string | null
  onActive: (id: string | null) => void
  /**
   * When set, clicking a municipality selects it instead of opening its
   * directory, and the map becomes one image for assistive technology: the
   * caller's municipality list is the accessible control.
   */
  onSelect?: (id: string) => void
  /** Breakpoint from which the floating labels show. */
  labelsFrom?: 'lg' | 'xl' | 'never'
  /** Reports a click on a municipality that opens its directory. */
  trackSurface?: MapSurface
  className?: string
}

/**
 * Sinaloa shaded by entries per municipality. The map is portrait (400×519),
 * so it always sizes from its container's width and never from a fixed height.
 */
export function ChoroplethMap({
  cities,
  active,
  onActive,
  onSelect,
  labelsFrom = 'xl',
  trackSurface,
  className,
}: ChoroplethMapProps) {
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
        aria-hidden={onSelect ? true : undefined}
        role={onSelect ? undefined : 'group'}
        aria-label={
          onSelect ? undefined : 'Mapa de Sinaloa: registros por municipio'
        }
      >
        <g>
          {shapes.map((shape) => {
            const city = byId.get(shape.id)!
            const live = city.total > 0
            // sqrt keeps a 12-entry municipality visible next to a 49-entry one.
            const heat = Math.round(12 + 30 * Math.sqrt(city.total / max))
            const shapeClass = cn(
              styles.muni,
              live && styles.muniLive,
              active === shape.id && styles.muniOn,
              onSelect && 'cursor-pointer',
            )
            const shapeStyle = { '--heat': `${heat}%` } as CSSProperties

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
                {onSelect ? (
                  <g
                    className={shapeClass}
                    style={shapeStyle}
                    onMouseEnter={() => onActive(shape.id)}
                    onClick={() => onSelect(shape.id)}
                  >
                    <path d={shape.d} />
                  </g>
                ) : (
                  <a
                    href={`/directorio/${shape.id}`}
                    onClick={(event) => {
                      if (trackSurface) {
                        captureMapMunicipalitySelected(
                          shape.id,
                          trackSurface,
                          city.total,
                        )
                      }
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
                    className={shapeClass}
                    style={shapeStyle}
                    onMouseEnter={() => onActive(shape.id)}
                    onFocus={() => onActive(shape.id)}
                  >
                    <path d={shape.d} />
                  </a>
                )}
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
      {labelsFrom !== 'never' && (
        <div
          aria-hidden="true"
          className={
            labelsFrom === 'lg' ? 'hidden lg:block' : 'hidden xl:block'
          }
        >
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
      )}
    </div>
  )
}
