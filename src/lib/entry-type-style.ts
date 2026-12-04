import type { AtlasEntryType } from '@/config'

/**
 * Entry-type icons are neutral: the site keeps a single accent (Atlas green)
 * for actions, active states and statuses, so the category icons do not add
 * six competing hues to every list and sidebar.
 */
export const ENTRY_TYPE_ICON_CLASS: Record<AtlasEntryType, string> = {
  startup: 'text-muted',
  community: 'text-muted',
  business: 'text-muted',
  consultory: 'text-muted',
  'research-center': 'text-muted',
  person: 'text-muted',
}
