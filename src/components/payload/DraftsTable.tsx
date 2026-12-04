import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

const COLLECTION_LABELS: Record<string, string> = {
  news: 'Noticia',
  entries: 'Registro',
  jobs: 'Empleo',
  events: 'Evento',
}

export type DraftItem = {
  id: number | string
  collection: string
  title: string
  updatedAt: string
}

const thStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '10px 14px',
  fontWeight: 600,
  color: 'var(--theme-elevation-600)',
}

const tdStyle: React.CSSProperties = {
  padding: '10px 14px',
}

export function DraftsTable({ drafts }: { drafts: DraftItem[] }) {
  if (drafts.length === 0) {
    return (
      <p style={{ color: 'var(--theme-elevation-500)', fontSize: '0.9rem' }}>
        No hay borradores pendientes.
      </p>
    )
  }

  return (
    <div
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '10px',
        overflow: 'hidden',
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
        }}
      >
        <thead>
          <tr
            style={{
              background: 'var(--theme-elevation-50)',
              borderBottom: '1px solid var(--theme-elevation-150)',
            }}
          >
            <th style={thStyle}>Título</th>
            <th style={thStyle}>Tipo</th>
            <th style={thStyle}>Actualizado</th>
          </tr>
        </thead>
        <tbody>
          {drafts.map((draft) => (
            <tr
              key={`${draft.collection}-${draft.id}`}
              style={{ borderBottom: '1px solid var(--theme-elevation-100)' }}
            >
              <td style={tdStyle}>
                <a
                  href={`/admin/collections/${draft.collection}/${draft.id}`}
                  style={{
                    color: 'var(--theme-text)',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  {draft.title}
                </a>
              </td>
              <td style={tdStyle}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    background: 'var(--theme-elevation-100)',
                    fontSize: '0.8rem',
                  }}
                >
                  {COLLECTION_LABELS[draft.collection] || draft.collection}
                </span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--theme-elevation-500)' }}>
                {formatDistanceToNow(new Date(draft.updatedAt), {
                  addSuffix: true,
                  locale: es,
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
