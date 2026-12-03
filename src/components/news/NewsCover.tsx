import Image from 'next/image'
import { cn } from '@/lib/utils'
import { newsCategoryLabel } from '@/lib/news-categories'
import { NewsCategoryIconTile } from './NewsCategoryBadge'

/**
 * Article cover. Without an uploaded image it shows the category's icon tile
 * on a calm elevated panel, so a lead story still has a visual anchor.
 * Callers set the shape (aspect ratio, radius) through `className`.
 */
export function NewsCover({
  coverUrl,
  title,
  category,
  sizes,
  priority,
  className,
  showLabel = true,
}: {
  coverUrl: string | null
  title: string
  category?: string | null
  sizes: string
  priority?: boolean
  className?: string
  showLabel?: boolean
}) {
  if (coverUrl) {
    return (
      <div className={cn('relative overflow-hidden bg-elevated', className)}>
        <Image
          src={coverUrl}
          alt={title}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    )
  }

  const label = newsCategoryLabel(category)
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex flex-col items-center justify-center gap-3 overflow-hidden bg-elevated',
        className,
      )}
    >
      <NewsCategoryIconTile
        category={category}
        className="size-14 rounded-2xl bg-card"
      />
      {showLabel && label && (
        <span className="font-mono text-xs lowercase text-muted">{label}</span>
      )}
    </div>
  )
}
