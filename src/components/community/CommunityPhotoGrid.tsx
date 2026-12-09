'use client'

import { useState } from 'react'
import { Lightbox } from '@/components/ui/Lightbox'
import { captureCommunityPhotoOpened } from '@/lib/analytics'
import type { CommunityPhoto } from '@/lib/community-photos'

interface CommunityPhotoGridProps {
  photos: CommunityPhoto[]
}

/**
 * Masonry gallery for the community page. CSS columns let each photo keep its
 * own aspect ratio without us knowing the intrinsic dimensions up front — the
 * browser resolves heights as the images decode.
 */
export function CommunityPhotoGrid({ photos }: CommunityPhotoGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (photos.length === 0) return null

  return (
    <>
      <div className="columns-2 gap-3 sm:columns-3 md:gap-4 lg:columns-4">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => {
              captureCommunityPhotoOpened('grid')
              setLightboxIndex(index)
            }}
            className="group mb-3 block w-full cursor-zoom-in break-inside-avoid overflow-hidden rounded-xl border border-border bg-card text-left transition-colors hover:border-secondary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:mb-4"
            aria-label={`Ver ${photo.alt}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- masonry needs
                natural heights; next/image requires dimensions we don't have from
                the bucket listing. */}
            <img
              src={photo.src}
              // The button already carries the name; a second alt would double-announce.
              alt=""
              loading="lazy"
              decoding="async"
              className="pointer-events-none h-auto w-full transition-[transform,opacity] duration-500 group-hover:scale-[1.02] group-hover:opacity-90 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </button>
        ))}
      </div>

      <Lightbox
        images={photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
    </>
  )
}
