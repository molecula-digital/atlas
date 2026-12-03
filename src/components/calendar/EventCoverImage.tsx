'use client'

import Image from 'next/image'
import { Maximize2 } from 'lucide-react'
import type { TechEvent } from '@/lib/events'
import { cn } from '@/lib/utils'

interface EventCoverImageProps {
  event: Pick<TechEvent, 'title' | 'image'>
  onExpand?: () => void
  className?: string
}

/**
 * Square event cover (Luma-style 1:1). Event art is almost always square, so
 * we match the frame instead of letterboxing into a landscape banner.
 */
export function EventCoverImage({
  event,
  onExpand,
  className,
}: EventCoverImageProps) {
  if (!event.image) return null

  const image = (
    <>
      <Image
        src={event.image}
        alt={event.title}
        fill
        sizes="(max-width: 1024px) 100vw, 22rem"
        className="object-cover"
        priority
      />
      {onExpand && (
        <span className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[11px] lowercase text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 size={11} />
          Ver imagen
        </span>
      )}
    </>
  )

  const containerClass = cn(
    'relative block aspect-square overflow-hidden rounded-2xl border border-border bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    onExpand && 'group cursor-pointer',
    className,
  )

  if (onExpand) {
    return (
      <button
        type="button"
        onClick={onExpand}
        className={cn(containerClass, 'w-full text-left')}
        aria-label={`Ver imagen de ${event.title}`}
      >
        {image}
      </button>
    )
  }

  return <div className={containerClass}>{image}</div>
}
