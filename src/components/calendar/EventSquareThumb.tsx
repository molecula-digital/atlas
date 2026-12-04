import Image from 'next/image'
import type { TechEvent } from '@/lib/events'
import { cn } from '@/lib/utils'

/** Square event cover tile for compact event lists (64px by default). */
export function EventSquareThumb({
  event,
  className,
}: {
  event: Pick<TechEvent, 'title' | 'image'>
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative size-16 shrink-0 overflow-hidden rounded-xl border border-border bg-elevated',
        className,
      )}
    >
      {event.image ? (
        <Image
          src={event.image}
          alt=""
          aria-hidden
          fill
          className="object-cover"
          sizes="64px"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <span className="font-sans text-base font-semibold text-muted">
            {event.title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  )
}
