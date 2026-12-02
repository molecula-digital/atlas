import { cn } from '@/lib/utils'

interface MosaicOptions {
  cols: number
  rows: number
  /** Which way the squares thin out. */
  fade: 'right' | 'left'
  seed: number
}

const CELL = 20
const SIZE = 16
const cache = new Map<string, string[]>()

/**
 * Three SVG paths (one per shade) of squares on a grid, dense on one side and
 * thinning out toward the other. Deterministic per options, built once per
 * server process.
 */
function buildMosaic({ cols, rows, fade, seed }: MosaicOptions): string[] {
  const key = `${cols}x${rows}:${fade}:${seed}`
  const cached = cache.get(key)
  if (cached) return cached

  let state = seed
  const random = () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
  const shades = ['', '', '']
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const t = fade === 'right' ? col / cols : 1 - col / cols
      // Lower rows sit closer to whatever the band leads into: a bit denser.
      const density = Math.pow(1 - t, 1.6) * (0.75 + (row / rows) * 0.35)
      if (random() > density) continue
      const x = col * CELL
      const y = row * CELL
      shades[Math.floor(random() * 3)] += `M${x} ${y}h${SIZE}v${SIZE}h-${SIZE}z`
    }
  }
  cache.set(key, shades)
  return shades
}

/**
 * Band of accent squares, the motif the footer opens with. Colour comes from
 * `currentColor` (defaults to the accent), so it works on any surface.
 */
export function Mosaic({
  cols = 72,
  rows = 8,
  fade = 'right',
  seed = 7,
  anchor = 'bottom',
  className,
}: Partial<MosaicOptions> & {
  /** Which edge stays put when the band is cropped to its box. */
  anchor?: 'top' | 'bottom'
  className?: string
}) {
  const shades = buildMosaic({ cols, rows, fade, seed })
  const align = fade === 'right' ? 'xMin' : 'xMax'
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
      preserveAspectRatio={`${align}Y${anchor === 'bottom' ? 'Max' : 'Min'} slice`}
      className={cn('block w-full text-accent', className)}
    >
      <path d={shades[0]} fill="currentColor" fillOpacity={0.3} />
      <path d={shades[1]} fill="currentColor" fillOpacity={0.55} />
      <path d={shades[2]} fill="currentColor" fillOpacity={0.85} />
    </svg>
  )
}
