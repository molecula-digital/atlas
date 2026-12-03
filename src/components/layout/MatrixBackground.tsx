import { MATRIX_BOX_SIZE } from '@/config'

/**
 * Site-wide background grid: hairlines every MATRIX_BOX_SIZE px, painted with
 * two CSS gradients. A CSS background costs no memory per page height and
 * needs no redraw when the page grows (FAQ opening, images loading), unlike
 * the canvas it replaces. The line color is `--grid-line` (globals.css), so
 * the theme switch needs no JavaScript.
 */
export function MatrixBackground({
  boxSize = MATRIX_BOX_SIZE,
}: {
  boxSize?: number
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 opacity-25"
      style={{
        backgroundImage:
          'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
        backgroundSize: `${boxSize}px ${boxSize}px`,
      }}
    />
  )
}
