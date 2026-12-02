import Image from 'next/image'
import { cn } from '@/lib/utils'
import { newsCategoryLabel } from '@/lib/news-categories'
import { NEWS_CATEGORY_ICONS } from './NewsCategoryBadge'
import { Newspaper, type LucideIcon } from 'lucide-react'
import styles from '@/components/entries/logo-tile.module.css'

/**
 * Article cover. Without an uploaded image it shows the category's icon on the
 * same dotted banner the directory uses behind logos, so lists stay even.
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

  const icons: Record<string, LucideIcon> = NEWS_CATEGORY_ICONS
  const Icon = icons[category ?? ''] ?? Newspaper
  const label = newsCategoryLabel(category)
  return (
    <div
      aria-hidden="true"
      className={cn(
        styles.banner,
        'flex flex-col items-center justify-center gap-3 overflow-hidden',
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-lg border border-border bg-card text-accent shadow-sm">
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
      {showLabel && label && (
        <span className="font-mono text-2xs uppercase tracking-[0.18em] text-muted">
          {label}
        </span>
      )}
    </div>
  )
}
