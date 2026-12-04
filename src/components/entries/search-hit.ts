import { getEntryUrl, ENTRY_TYPE_LABELS, type AtlasEntryType } from '@/config'

export interface SearchHit {
  name?: string
  tagline?: string | null
  slug?: string
  entryType?: string
  href?: string
  logo?: { url?: string | null } | number | null
}

export function hitHref(hit: SearchHit): string | null {
  if (typeof hit.href === 'string' && hit.href.startsWith('/')) return hit.href
  if (hit.slug && hit.entryType && hit.entryType in ENTRY_TYPE_LABELS) {
    return getEntryUrl(hit.entryType as AtlasEntryType, hit.slug)
  }
  return null
}
