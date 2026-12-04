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
import { Badge } from '@/components/ui/Badge'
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

/** Lookups with a generic fallback, indexed directly at render. */
const ICONS: Record<string, LucideIcon> = NEWS_CATEGORY_ICONS

export function newsCategoryIcon(category: string | null | undefined) {
  return ICONS[category ?? ''] ?? Newspaper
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
    <Badge tone="neutral" className={className}>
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
      <Icon className="size-[45%] text-muted" strokeWidth={1.75} />
    </span>
  )
}
