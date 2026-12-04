import Image from 'next/image'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Image preview tile with an optional round remove button. */
export function ImagePreview({
  src,
  alt,
  variant,
  unoptimized,
  onRemove,
  removeLabel = 'Quitar imagen',
}: {
  src: string
  alt: string
  variant: 'logo' | 'cover'
  unoptimized?: boolean
  onRemove?: () => void
  removeLabel?: string
}) {
  const isLogo = variant === 'logo'
  return (
    <div className={cn('relative', isLogo ? 'size-20' : 'w-full')}>
      <Image
        src={src}
        alt={alt}
        width={isLogo ? 80 : 800}
        height={isLogo ? 80 : 384}
        sizes={isLogo ? undefined : '(max-width: 768px) 100vw, 672px'}
        unoptimized={unoptimized}
        className={cn(
          'rounded-xl border border-border object-cover',
          isLogo ? 'size-20 bg-white' : 'max-h-48 w-full',
        )}
      />
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className={cn(
            'absolute flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-secondary shadow-sm transition-colors hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400',
            isLogo ? '-top-2 -right-2' : 'top-2 right-2',
          )}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
