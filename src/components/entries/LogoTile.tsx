import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * An entry's logo on a white `rounded-xl` square, like an app icon. Every
 * logo gets the same box and padding whatever its shape (wordmark or icon),
 * and white keeps dark logos legible in the dark theme. Without a logo it
 * falls back to the initial on the elevated surface.
 *
 * Size the box with `className` (default 56px, the ListCard size); the image
 * fills it. A larger box should pass a matching `sizes` so the logo stays
 * sharp, and can scale the fallback initial with `initialClassName`.
 */
export function LogoTile({
  logoUrl,
  name,
  alt,
  className,
  sizes = '64px',
  initialClassName,
}: {
  logoUrl: string | null | undefined
  name: string
  alt?: string
  className?: string
  /** `sizes` for the logo image; match the rendered box. */
  sizes?: string
  /** Classes for the fallback initial (e.g. a larger text size). */
  initialClassName?: string
}) {
  return (
    <span
      className={cn(
        'flex size-[56px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border',
        logoUrl ? 'bg-white p-2' : 'bg-elevated',
        className,
      )}
    >
      {logoUrl ? (
        <span className="relative block size-full">
          <Image
            src={logoUrl}
            alt={alt ?? `Logo de ${name}`}
            fill
            sizes={sizes}
            className="object-contain"
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'text-lg font-semibold uppercase text-secondary',
            initialClassName,
          )}
        >
          {name.charAt(0)}
        </span>
      )}
    </span>
  )
}
