'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Reveal } from '@/components/motion/Reveal'
import { captureEntryCardClicked, ENTRY_SURFACE } from '@/lib/analytics'
import { cn } from '@/lib/utils'

export type WallLogo = {
  slug: string
  name: string
  entryType: string
  href: string
  /** Public URL of the PNG logo. */
  src: string
  /** Intrinsic size, so every logo gets the same height at its own width. */
  width: number
  height: number
}

/**
 * The last band before the footer: organizations already in the atlas, as
 * two rows of white logo tiles drifting in opposite directions. White tiles
 * keep every logo in its own colours and legible in both themes (the same
 * rule as LogoTile). Hover pauses a row; reduced motion gets a static wrap.
 */
export function LogoWallSection({
  logos,
  total,
}: {
  logos: WallLogo[]
  total: number
}) {
  if (logos.length < 6) return null

  const half = Math.ceil(logos.length / 2)
  const rows = [logos.slice(0, half), logos.slice(half)]

  return (
    <section aria-labelledby="logo-wall-title" className="mt-14 md:mt-20">
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-6 sm:px-8 sm:pt-8">
            <div className="min-w-0">
              <p className="font-mono text-xs lowercase text-muted">
                ya están en el atlas
              </p>
              <h2
                id="logo-wall-title"
                className="mt-2 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-balance text-primary md:text-[1.75rem]"
              >
                {total.toLocaleString('es-MX')} perfiles y contando
              </h2>
            </div>
          </div>

          <div className="logo-wall mt-6 space-y-3 pb-6 sm:mt-8 sm:pb-8">
            {rows.map((row, index) =>
              row.length > 0 ? (
                <LogoRow key={index} logos={row} reverse={index === 1} />
              ) : null,
            )}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/** One copy of a row must be wider than the widest screen, or the loop shows a gap. */
const MIN_TILES_PER_COPY = 10

function LogoRow({ logos, reverse }: { logos: WallLogo[]; reverse: boolean }) {
  const repeats = Math.ceil(MIN_TILES_PER_COPY / logos.length)
  const tiles = Array.from({ length: repeats }, () => logos).flat()

  return (
    <div className="logo-wall-row group/row">
      <ul
        className={cn(
          'logo-wall-track flex w-max gap-3',
          reverse && 'logo-wall-track-reverse',
        )}
      >
        {/* Only the first pass over the logos is real; the repeats that
            fill the row and make the loop seamless are hidden from assistive
            tech and the tab order, so each logo is met once. */}
        {[0, 1].map((copy) =>
          tiles.map((logo, index) => {
            const repeat = copy === 1 || index >= logos.length
            return (
              <li key={`${copy}-${index}`} aria-hidden={repeat || undefined}>
                <Link
                  href={logo.href}
                  title={logo.name}
                  tabIndex={repeat ? -1 : undefined}
                  onClick={() =>
                    captureEntryCardClicked(
                      {
                        slug: logo.slug,
                        name: logo.name,
                        entryType: logo.entryType,
                      },
                      ENTRY_SURFACE.homeLogoWall,
                    )
                  }
                  className="flex h-16 items-center rounded-xl border border-border bg-white px-5 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-20 md:px-6"
                >
                  <Image
                    src={logo.src}
                    alt={repeat ? '' : logo.name}
                    width={logo.width}
                    height={logo.height}
                    sizes="180px"
                    className="h-7 w-auto max-w-40 object-contain md:h-8"
                  />
                </Link>
              </li>
            )
          }),
        )}
      </ul>
    </div>
  )
}
