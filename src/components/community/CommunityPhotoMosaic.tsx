'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { Lightbox } from '@/components/ui/Lightbox'
import type { CommunityPhoto } from '@/lib/community-photos'
import { cn } from '@/lib/utils'

/** Slot layout for up to five photos: one large shot and four supporting. */
const SLOTS = [
  'col-span-2 aspect-[4/3] sm:row-span-2 sm:aspect-auto',
  'aspect-square sm:aspect-auto',
  'aspect-square sm:aspect-auto',
  'hidden sm:block',
  'hidden sm:block',
]

export function CommunityPhotoMosaic({ photos }: { photos: CommunityPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const shown = photos.slice(0, SLOTS.length)

  return (
    <>
      <Stagger
        as="ul"
        className="grid grid-cols-2 gap-2 sm:h-[28rem] sm:grid-cols-4 sm:grid-rows-2 sm:gap-3 lg:h-[32rem]"
      >
        {shown.map((photo, i) => (
          <StaggerItem
            as="li"
            key={photo.src}
            className={cn('relative', SLOTS[i])}
          >
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver ${photo.alt}`}
              className="group absolute inset-0 block cursor-zoom-in overflow-hidden rounded-lg border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes={
                  i === 0
                    ? '(max-width: 640px) 100vw, 50vw'
                    : '(max-width: 640px) 50vw, 25vw'
                }
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </button>
          </StaggerItem>
        ))}
      </Stagger>

      <Lightbox
        images={photos}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
      />
    </>
  )
}
