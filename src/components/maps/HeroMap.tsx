'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import { EASE, Stagger, StaggerItem } from '@/components/motion/Reveal'
import { type CityStat } from '@/lib/city-stats'
import { cn } from '@/lib/utils'
import { ChoroplethMap } from './ChoroplethMap'
import { MunicipalityPanel } from './MunicipalityPanel'
import styles from './hero-map.module.css'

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
          <MunicipalityPanel
            city={activeCity}
            total={total}
            compact
            className="absolute bottom-3 left-3 w-[min(10rem,calc(100%-1.5rem))] border border-border bg-card/95 shadow-lg backdrop-blur-sm sm:hidden xl:block"
          />
        </div>
        <MunicipalityPanel
          city={activeCity}
          total={total}
          className="hidden border-l border-border p-5 sm:flex sm:flex-col sm:justify-center xl:hidden"
        />
      </div>

      {live.length > 0 && (
        <figcaption className="border-t border-border p-4">
          <Stagger
            as="ul"
            delay={0.15}
            className="flex flex-wrap gap-1.5"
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
        </figcaption>
      )}
    </motion.figure>
  )
}
