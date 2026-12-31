import { listSiteUsers } from '@/lib/site-users'
import { Avatar } from './Avatar'
import { formatDate, formatDateTime } from './format'
import { card, headRow, link, muted, row, table, tag, td, th } from './styles'

const BASE = '/admin/usuarios'

function pageHref(query: string, page: number) {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

export async function SiteUsersList({
  query,
  page,
}: {
  query: string
  page: number
}) {
  const result = await listSiteUsers({ query, page })

  return (
    <>
      <form
        method="get"
        action={BASE}
        role="search"
        style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Buscar por nombre o correo"
          aria-label="Buscar usuarios"
          style={{
            flex: 1,
            maxWidth: '420px',
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid var(--theme-elevation-150)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-text)',
            fontSize: '0.875rem',
          }}
        />
        <button
          type="submit"
          className="btn btn--style-secondary btn--size-small"
          style={{ margin: 0 }}
        >
          Buscar
        </button>
        {query && (
          <a
            href={BASE}
            style={{ ...muted, alignSelf: 'center', fontSize: '0.875rem' }}
          >
            Limpiar
          </a>
        )}
      </form>

      <p style={{ ...muted, fontSize: '0.875rem', margin: '0 0 12px' }}>
        {result.total === 1 ? '1 usuario' : `${result.total} usuarios`}
        {query && ` para “${query}”`}
      </p>

      {result.users.length === 0 ? (
        <p style={{ ...muted, fontSize: '0.9rem' }}>
          {query
            ? 'Ningún usuario coincide con la búsqueda.'
            : 'Aún no hay usuarios registrados.'}
        </p>
      ) : (
        <div style={{ ...card, overflowX: 'auto' }}>
          <table style={table}>
            <thead>
              <tr style={headRow}>
                <th style={th}>Usuario</th>
                <th style={th}>Perfil</th>
                <th style={{ ...th, textAlign: 'right' }}>Registros</th>
                <th style={{ ...th, textAlign: 'right' }}>Empleos</th>
                <th style={th}>Alta</th>
                <th style={th}>Última sesión</th>
              </tr>
            </thead>
            <tbody>
              {result.users.map((u) => (
                <tr key={u.id} style={row}>
                  <td style={td}>
                    <a
                      href={`${BASE}/${encodeURIComponent(u.id)}`}
                      style={{
                        ...link,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <Avatar name={u.name} image={u.image} />
                      <span style={{ minWidth: 0 }}>
                        <span style={{ display: 'block' }}>{u.name}</span>
                        <span
                          style={{
                            ...muted,
                            display: 'block',
                            fontWeight: 400,
                            fontSize: '0.8rem',
                          }}
                        >
                          {u.email}
                        </span>
                      </span>
                    </a>
                  </td>
                  <td style={td}>
                    <span
                      style={{
                        display: 'inline-flex',
                        gap: '4px',
                        flexWrap: 'wrap',
                      }}
                    >
                      {u.isPublic ? (
                        <span style={tag('success')}>Público</span>
                      ) : (
                        <span style={tag('neutral')}>Privado</span>
                      )}
                      {u.newsletterEnabled && (
                        <span style={tag('neutral')}>Newsletter</span>
                      )}
                    </span>
                  </td>
                  <td style={{ ...td, textAlign: 'right' }}>{u.entryCount}</td>
                  <td style={{ ...td, textAlign: 'right' }}>{u.jobCount}</td>
                  <td style={{ ...td, ...muted, whiteSpace: 'nowrap' }}>
                    {formatDate(u.createdAt)}
                  </td>
                  <td style={{ ...td, ...muted, whiteSpace: 'nowrap' }}>
                    {formatDateTime(u.lastSeenAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result.totalPages > 1 && (
        <nav
          aria-label="Paginación"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: '16px',
            fontSize: '0.875rem',
          }}
        >
          {result.page > 1 ? (
            <a href={pageHref(query, result.page - 1)} style={link}>
              ← Anterior
            </a>
          ) : (
            <span style={muted}>← Anterior</span>
          )}
          <span style={muted}>
            Página {result.page} de {result.totalPages}
          </span>
          {result.page < result.totalPages ? (
            <a href={pageHref(query, result.page + 1)} style={link}>
              Siguiente →
            </a>
          ) : (
            <span style={muted}>Siguiente →</span>
          )}
        </nav>
      )}
    </>
  )
}
