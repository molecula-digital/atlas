/**
 * Soft accent blobs drifting behind the home hero. Pure CSS (see
 * `.hero-blob` in globals.css): three blurred circles on long, offset loops.
 * They sit in the hero's own stacking context (`isolate` on the section), so
 * they never paint over content, and they stop moving under reduced motion.
 *
 * The wrapper only positions the blobs; it must not clip them. An
 * `overflow-hidden` or a mask here cuts the blur in straight lines at the
 * hero's edges. The blur fades out on its own, and AppShell's
 * `overflow-x-clip` keeps the page from scrolling sideways.
 *
 * DESIGN.md keeps gradients out from behind text; this is the one deliberate
 * exception, kept faint enough that body text contrast does not change.
 */
export function HeroBlobs() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-4 -top-6 -bottom-16 -z-10 md:-inset-x-8"
    >
      <div className="hero-blob hero-blob-1" />
      <div className="hero-blob hero-blob-2" />
      <div className="hero-blob hero-blob-3" />
    </div>
  )
}
