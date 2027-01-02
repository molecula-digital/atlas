import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { COLLECTION_SINGULAR } from './dashboardCollections'

export type DraftItem = {
  id: number | string
  collection: string
  title: string
  updatedAt: string
}

/** Pending drafts as schedule rows: when, title, collection. */
export function DraftsTable({ drafts }: { drafts: DraftItem[] }) {
  if (drafts.length === 0) {
    return (
      <div className="atlas-card">
        <p className="atlas-empty">No hay borradores pendientes.</p>
      </div>
    )
  }

  return (
    <div className="atlas-card">
      <ul className="atlas-rows">
        {drafts.map((draft) => (
          <li key={`${draft.collection}-${draft.id}`}>
            <a
              href={`/admin/collections/${draft.collection}/${draft.id}`}
              className="atlas-row"
            >
              <span className="atlas-meta">
                {formatDistanceToNow(new Date(draft.updatedAt), {
                  addSuffix: true,
                  locale: es,
                })}
              </span>
              <span className="atlas-row__title">{draft.title}</span>
              <span className="atlas-badge">
                {COLLECTION_SINGULAR[draft.collection] ?? draft.collection}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
