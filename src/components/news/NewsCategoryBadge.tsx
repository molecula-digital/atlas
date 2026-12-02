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

export const NEWS_CATEGORY_ICONS: Record<NewsCategory, LucideIcon> = {
  producto: Boxes,
  startups: Rocket,
  ecosistema: Network,
  talento: GraduationCap,
  comunidad: Users,
  gobierno: Landmark,
}

export function newsCategoryIcon(category: string | null | undefined) {
  return NEWS_CATEGORY_ICONS[category as NewsCategory] ?? Newspaper
}

/** Icon map with the generic fallback, indexed directly at render. */
const ICONS: Record<string, LucideIcon> = NEWS_CATEGORY_ICONS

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
    <Badge className={className}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
    </Badge>
  )
}
