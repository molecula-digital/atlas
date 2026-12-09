'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Lightbox } from '@/components/ui/Lightbox'
import { captureCommunityPhotoOpened } from '@/lib/analytics'
import type { CommunityPhoto } from '@/lib/community-photos'
import { cn } from '@/lib/utils'

/** Slot layout for up to three photos: one large shot and two beside it. */
const SLOTS = ['col-span-2 row-span-2', 'col-start-3', 'col-start-3']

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
 * Three photos from the pool, picked at random per visitor. The home page is
 * cached, so the server only renders the empty tiles; the pick happens after
 * mount and each image loads once. Clicking a photo opens the lightbox.
 */
export function CommunityPhotoMosaic({
  photos,
  className,
}: {
  photos: CommunityPhoto[]
  className?: string
}) {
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
      <ul
        className={cn(
          'grid grid-cols-3 grid-rows-2 gap-2',
          // A single photo (or two) takes the whole block.
          slotCount === 1 && 'grid-cols-1 grid-rows-1',
          className,
        )}
      >
        {SLOTS.slice(0, slotCount).map((slot, i) => {
          const photo = shown?.[i]
          return (
            <li
              key={i}
              className={cn(
                'relative min-h-0',
                slotCount === 1 ? '' : slot,
                slotCount === 2 && i === 1 && 'row-span-2',
              )}
            >
              {photo ? (
                <button
                  type="button"
                  onClick={() => {
                    captureCommunityPhotoOpened('mosaic')
                    setIndex(i)
                  }}
                  aria-label={`Ver ${photo.alt}`}
                  className="group absolute inset-0 block cursor-zoom-in overflow-hidden rounded-xl bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes={
                      i === 0
                        ? '(max-width: 1280px) 66vw, 30vw'
                        : '(max-width: 1280px) 33vw, 15vw'
                    }
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </button>
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 animate-pulse rounded-xl bg-elevated"
                />
              )}
            </li>
          )
        })}
      </ul>

      <Lightbox
        images={gallery}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
      />
    </>
  )
}
