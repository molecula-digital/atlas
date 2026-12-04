import { cn } from '@/lib/utils'

/**
 * The content column's horizontal geometry: `px-4 md:px-8` gutters on the
 * outside, a 1200px cap on the inside. The top bar, main, and footer all sit
 * on this frame (the sidebar lives outside it).
 *
 * The two layers are deliberate — the max-width applies to the content while
 * the gutters sit outside it. Collapsing them onto one element would narrow
 * the content at the cap.
 */
export function SiteFrame({
  className,
  outerClassName,
  children,
}: {
  /** Classes for the inner, capped element. */
  className?: string
  /** Classes for the outer gutter element (e.g. `h-full`). */
  outerClassName?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('px-4 md:px-8', outerClassName)}>
      <div className={cn('mx-auto w-full max-w-[1200px]', className)}>
        {children}
      </div>
    </div>
  )
}
