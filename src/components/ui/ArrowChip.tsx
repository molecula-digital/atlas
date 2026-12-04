import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Round arrow chip that ends a pill button. Its fill is a tint of the
 * button's own text color, so it works on every variant. Put it as the last
 * child of a `buttonVariants()` element.
 */
export function ArrowChip({
  external = false,
  className,
}: {
  /** Diagonal arrow for links that leave the site. */
  external?: boolean
  className?: string
}) {
  const Icon = external ? ArrowUpRight : ArrowRight
  return (
    <span
      aria-hidden="true"
      className={cn(
        '-mr-2 ml-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-current/15',
        className,
      )}
    >
      <Icon className="size-3.5" />
    </span>
  )
}
