/**
 * Soft accent blobs drifting behind the home hero. Pure CSS (see
 * `.hero-blob` in globals.css): three blurred circles on long, offset loops,
 * faded out toward the bottom so the hero melts into the page. They sit in
 * the hero's own stacking context (`isolate` on the section), so they never
 * paint over content, and they stop moving under reduced motion.
 *
 * DESIGN.md keeps gradients out from behind text; this is the one deliberate
 * exception, kept faint enough that body text contrast does not change.
 */
export function HeroBlobs() {
  return (
    <div
      aria-hidden="true"
      className="hero-blobs pointer-events-none absolute -inset-x-4 -top-6 -bottom-16 -z-10 overflow-hidden md:-inset-x-8"
    >
      <div className="hero-blob hero-blob-1" />
      <div className="hero-blob hero-blob-2" />
      <div className="hero-blob hero-blob-3" />
    </div>
  )
}
