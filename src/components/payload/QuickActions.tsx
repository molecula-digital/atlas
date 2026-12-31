import { Plus } from 'lucide-react'
import { DASHBOARD_COLLECTIONS } from './dashboardCollections'

/** Create-new pills for the dashboard header; the first is the green CTA. */
export function QuickActions() {
  return (
    <div className="atlas-actions">
      {DASHBOARD_COLLECTIONS.map(({ slug, singular }, i) => (
        <a
          key={slug}
          href={`/admin/collections/${slug}/create`}
          className={i === 0 ? 'atlas-pill atlas-pill--accent' : 'atlas-pill'}
        >
          <Plus size={14} aria-hidden="true" />
          {singular}
        </a>
      ))}
    </div>
  )
}
