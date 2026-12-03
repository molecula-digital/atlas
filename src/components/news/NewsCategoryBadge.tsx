import {
  Boxes,
  GraduationCap,
  Landmark,
  Network,
  Newspaper,
  Rocket,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { newsCategoryLabel, type NewsCategory } from '@/lib/news-categories'
import { cn } from '@/lib/utils'

export const NEWS_CATEGORY_ICONS: Record<NewsCategory, LucideIcon> = {
  producto: Boxes,
  startups: Rocket,
  ecosistema: Network,
  talento: GraduationCap,
  comunidad: Users,
  gobierno: Landmark,
}

/**
 * Category colors. As with entry types, color stays on icons and badges;
 * the hues reuse the Badge tones so both themes keep 4.5:1.
 */
const NEWS_CATEGORY_TONE: Record<NewsCategory, BadgeTone> = {
  producto: 'violet',
  startups: 'orange',
  ecosistema: 'accent',
  talento: 'sky',
  comunidad: 'amber',
  gobierno: 'cyan',
}

const NEWS_CATEGORY_ICON_CLASS: Record<NewsCategory, string> = {
  producto: 'text-violet-600 dark:text-violet-300',
  startups: 'text-orange-600 dark:text-orange-300',
  ecosistema: 'text-accent',
  talento: 'text-sky-600 dark:text-sky-300',
  comunidad: 'text-amber-700 dark:text-amber-300',
  gobierno: 'text-cyan-700 dark:text-cyan-300',
}

/** Lookups with a generic fallback, indexed directly at render. */
const ICONS: Record<string, LucideIcon> = NEWS_CATEGORY_ICONS
const TONES: Record<string, BadgeTone> = NEWS_CATEGORY_TONE
const ICON_CLASSES: Record<string, string> = NEWS_CATEGORY_ICON_CLASS

export function newsCategoryIcon(category: string | null | undefined) {
  return ICONS[category ?? ''] ?? Newspaper
}

/** Text color for a category's icon (icon tiles, filter pills). */
export function newsCategoryIconClass(category: string | null | undefined) {
  return ICON_CLASSES[category ?? ''] ?? 'text-secondary'
}

export function NewsCategoryBadge({
  category,
  className,
}: {
  category: string | null | undefined
  className?: string
}) {
  const label = newsCategoryLabel(category)
  if (!label) return null
  const Icon = ICONS[category as string] ?? Newspaper
  return (
    <Badge tone={TONES[category as string] ?? 'neutral'} className={className}>
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  )
}

/** Square icon tile in the category's color, for cards without a cover. */
export function NewsCategoryIconTile({
  category,
  className,
}: {
  category: string | null | undefined
  className?: string
}) {
  const Icon = ICONS[category ?? ''] ?? Newspaper
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated',
        className,
      )}
    >
      <Icon
        className={cn('size-[45%]', newsCategoryIconClass(category))}
        strokeWidth={1.75}
      />
    </span>
  )
}
