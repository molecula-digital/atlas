import { Badge } from '@/components/ui/Badge'
import { ENTRY_TYPE_CONFIG, type AtlasEntryType } from '@/config'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { ENTRY_TYPE_TONE } from '@/lib/entry-type-style'

interface EntryBadgeProps {
  entryType: AtlasEntryType
  className?: string
  /** Show the type icon before the label (default true). */
  showIcon?: boolean
}

/** The entry type as a small chip tinted with the type's color. */
export function EntryBadge({
  entryType,
  className,
  showIcon = true,
}: EntryBadgeProps) {
  const config = ENTRY_TYPE_CONFIG[entryType]
  if (!config) return null
  const Icon = ENTRY_TYPE_ICON_MAP[config.icon]
  return (
    <Badge tone={ENTRY_TYPE_TONE[entryType]} className={className}>
      {showIcon && Icon && <Icon className="size-3" aria-hidden="true" />}
      {config.label}
    </Badge>
  )
}
