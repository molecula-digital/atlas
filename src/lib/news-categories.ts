/**
 * News categories. Values are stored in the database (see the
 * 20261202_120000_news_source_category migration); labels can change freely.
 */
export const NEWS_CATEGORIES = [
  { value: 'producto', label: 'Producto' },
  { value: 'startups', label: 'Startups' },
  { value: 'ecosistema', label: 'Ecosistema' },
  { value: 'talento', label: 'Talento y educación' },
  { value: 'comunidad', label: 'Comunidad y eventos' },
  { value: 'gobierno', label: 'Gobierno y política pública' },
] as const

export type NewsCategory = (typeof NEWS_CATEGORIES)[number]['value']

export const NEWS_CATEGORY_OPTIONS = NEWS_CATEGORIES.map(
  ({ value, label }) => ({
    value,
    label,
  }),
)

export function newsCategoryLabel(value: string | null | undefined) {
  return NEWS_CATEGORIES.find((c) => c.value === value)?.label ?? null
}

export function isNewsCategory(
  value: string | null | undefined,
): value is NewsCategory {
  return NEWS_CATEGORIES.some((c) => c.value === value)
}
