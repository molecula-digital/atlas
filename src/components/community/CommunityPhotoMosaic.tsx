'use client'

import { useEffect, useState } from 'react'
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

/** A random pick of `count` photos (Fisher–Yates on a copy). */
function pickRandom(photos: CommunityPhoto[], count: number) {
  const pool = [...photos]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

/**
 * Five photos from the pool, picked at random per visitor. The home page is
 * cached, so the server only renders the empty tiles; the pick happens after
 * mount and each image loads once. Tiles are keyed by slot so their reveal
 * animation is not reset when the photos arrive.
 */
export function CommunityPhotoMosaic({ photos }: { photos: CommunityPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const [shown, setShown] = useState<CommunityPhoto[] | null>(null)

  useEffect(() => {
    // Deferred out of the effect body (react-hooks/set-state-in-effect).
    queueMicrotask(() => setShown(pickRandom(photos, SLOTS.length)))
  }, [photos])

  const slotCount = Math.min(photos.length, SLOTS.length)
  // Lightbox browses the shown photos first, then the rest of the pool.
  const gallery = shown
    ? [
        ...shown,
        ...photos.filter((photo) => !shown.some((s) => s.src === photo.src)),
      ]
    : photos

  return (
    <>
      <Stagger
        as="ul"
        className="grid grid-cols-2 gap-2 sm:h-[28rem] sm:grid-cols-4 sm:grid-rows-2 sm:gap-3 lg:h-[32rem]"
      >
        {SLOTS.slice(0, slotCount).map((slot, i) => {
          const photo = shown?.[i]
          return (
            <StaggerItem as="li" key={i} className={cn('relative', slot)}>
              {photo ? (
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
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-lg border border-border bg-card"
                />
              )}
            </StaggerItem>
          )
        })}
      </Stagger>

      <Lightbox
        images={gallery}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
      />
    </>
  )
}
