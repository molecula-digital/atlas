import type { AtlasEntryType } from '@/config'

/**
 * Entry-type colors. Per docs/design-system.md, type color appears only on
 * icons and badges; surfaces stay neutral. Each badge tone in
 * `components/ui/Badge.tsx` uses the same hue, and every text color clears
 * 4.5:1 on card and background in both themes.
 */
export type EntryTypeTone =
  'violet' | 'sky' | 'amber' | 'orange' | 'cyan' | 'rose'

export const ENTRY_TYPE_TONE: Record<AtlasEntryType, EntryTypeTone> = {
  startup: 'violet',
  community: 'sky',
  business: 'amber',
  consultory: 'orange',
  'research-center': 'cyan',
  person: 'rose',
}

/** Text color for an entry type's icon (sidebar rows, icon tiles). */
export const ENTRY_TYPE_ICON_CLASS: Record<AtlasEntryType, string> = {
  startup: 'text-violet-600 dark:text-violet-300',
  community: 'text-sky-600 dark:text-sky-300',
  business: 'text-amber-700 dark:text-amber-300',
  consultory: 'text-orange-600 dark:text-orange-300',
  'research-center': 'text-cyan-700 dark:text-cyan-300',
  person: 'text-rose-600 dark:text-rose-300',
}
