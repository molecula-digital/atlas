'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EASE } from '@/components/motion/Reveal'
import { type CityStat } from '@/lib/city-stats'
import { MAP_SURFACE } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { ChoroplethMap } from './ChoroplethMap'
import { MunicipalityPanel } from './MunicipalityPanel'
import styles from './hero-map.module.css'

interface HeroMapProps {
  cities: CityStat[]
  total: number
  className?: string
}

/**
 * The home's one map: Sinaloa shaded by entries per municipality, in a card
 * (toolhub's featured card). Hovering or focusing a municipality shows its
 * breakdown in the info panel; over the map that panel is only there while a
 * municipality is active. Clicking opens that municipality's directory.
 *
 * The map is portrait (400×519), so it always sizes from the card's width
 * and never from a fixed height: it cannot overflow the card. From sm to xl,
 * where the card spans the whole column, the info panel sits beside the map
 * instead of over it, and the map column is kept narrow so the card stays
 * short under the hero copy.
 */
export function HeroMap({ cities, total, className }: HeroMapProps) {
  const [active, setActive] = useState<string | null>(null)
  const activeCity = cities.find((city) => city.id === active) ?? null

  return (
    <motion.div
      id="map"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: EASE }}
      className={cn(
        'min-w-0 scroll-mt-20 overflow-hidden rounded-2xl border border-border bg-card',
        className,
      )}
    >
      <div
        className="grid sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] xl:grid-cols-1"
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
            trackSurface={MAP_SURFACE.heroMap}
            // Stacked, the map hugs the right edge so the Pacific on its
            // left leaves room for the info panel.
            className="ml-auto w-[88%] max-w-[22rem] sm:mx-auto sm:w-full sm:max-w-[20rem] xl:mx-auto xl:w-[88%]"
          />
          {/* Over the map's empty south-west (the Pacific) when stacked. It
              only appears for a hovered municipality: idle, the map stands
              alone rather than carrying a statewide total. */}
          <AnimatePresence>
            {activeCity && (
              <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: EASE }}
                className="absolute bottom-3 left-3 w-[min(10rem,calc(100%-1.5rem))] sm:hidden xl:block"
              >
                <MunicipalityPanel
                  city={activeCity}
                  total={total}
                  compact
                  className="border border-border bg-card/95 shadow-lg backdrop-blur-sm"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <MunicipalityPanel
          city={activeCity}
          total={total}
          className="hidden border-l border-border p-5 sm:flex sm:flex-col sm:justify-center xl:hidden"
        />
      </div>
    </motion.div>
  )
}
