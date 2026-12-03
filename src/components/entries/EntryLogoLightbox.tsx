'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Lightbox } from '@/components/ui/Lightbox'
import { cn } from '@/lib/utils'

type EntryLogoLightboxProps = {
  src: string
  alt: string
  /** Size and radius of the tile, e.g. `size-20 md:size-24`. */
  className?: string
}

/**
 * The large app-icon logo at the top of an entry page. Same white tile as
 * `LogoTile`, sized for a page header (with a matching image `sizes`), and
 * clickable to open the accessible image lightbox.
 */
export function EntryLogoLightbox({
  src,
  alt,
  className,
}: EntryLogoLightboxProps) {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <>
      <button
        type="button"
        onClick={() => setIndex(0)}
        className={cn(
          'group flex size-20 shrink-0 cursor-zoom-in items-center justify-center overflow-hidden rounded-2xl border border-border bg-white p-3 transition-colors hover:border-secondary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:size-24',
          className,
        )}
        aria-label={`Ampliar ${alt}`}
      >
        <span className="relative block size-full">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="96px"
            priority
            className="object-contain"
          />
        </span>
      </button>
      <Lightbox
        images={[{ src, alt }]}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setIndex(null)}
        imageClassName="bg-white p-8"
      />
    </>
  )
}
