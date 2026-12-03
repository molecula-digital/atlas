import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

/** Presencial / Virtual chip for event rows, cards and detail pages. */
export default function EventTypeBadge({
  isInPerson,
  className,
}: {
  isInPerson: boolean
  className?: string
}) {
  return (
    <Badge
      tone={isInPerson ? 'success' : 'info'}
      className={cn('lowercase', className)}
    >
      {isInPerson ? 'Presencial' : 'Virtual'}
    </Badge>
  )
}
