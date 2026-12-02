import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * An entry's logo on a white rounded square, like an app icon. Every logo gets
 * the same box and padding whatever its shape (wordmark or icon), and white
 * keeps dark logos legible in the dark theme. Falls back to the initial.
 *
 * Size the box with `className` (e.g. `size-10`); the image fills it.
 */
export function LogoTile({
  logoUrl,
  name,
  alt,
  className,
}: {
  logoUrl: string | null | undefined
  name: string
  alt?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex items-center justify-center overflow-hidden rounded-xl border border-border shadow-sm',
        logoUrl ? 'bg-white p-2' : 'bg-card',
        className,
      )}
    >
      {logoUrl ? (
        <span className="relative block size-full">
          <Image
            src={logoUrl}
            alt={alt ?? `Logo de ${name}`}
            fill
            sizes="64px"
            className="object-contain"
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="font-mono text-lg font-bold text-accent"
        >
          {name.charAt(0)}
        </span>
      )}
    </span>
  )
}
