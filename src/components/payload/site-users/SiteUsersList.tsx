import { listSiteUsers } from '@/lib/site-users'
import { Avatar } from './Avatar'
import { formatDate, formatDateTime } from './format'

const BASE = '/admin/usuarios'

function pageHref(query: string, page: number) {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  return qs ? `${BASE}?${qs}` : BASE
}

function PageLink({
  href,
  enabled,
  children,
}: {
  href: string
  enabled: boolean
  children: React.ReactNode
}) {
  return enabled ? (
    <a href={href} className="atlas-pill">
      {children}
    </a>
  ) : (
    <span className="atlas-pill atlas-pill--disabled" aria-disabled="true">
      {children}
    </span>
  )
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
      <form method="get" action={BASE} role="search" className="atlas-search">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Buscar por nombre o correo"
          aria-label="Buscar usuarios"
          className="atlas-input"
        />
        <button type="submit" className="atlas-pill">
          Buscar
        </button>
        {query && (
          <a href={BASE} className="atlas-pill">
            Limpiar
          </a>
        )}
      </form>

      <p className="atlas-meta atlas-count">
        {result.total === 1 ? '1 usuario' : `${result.total} usuarios`}
        {query && ` para “${query}”`}
      </p>

      <div className="atlas-card">
        {result.users.length === 0 ? (
          <p className="atlas-empty">
            {query
              ? 'Ningún usuario coincide con la búsqueda.'
              : 'Aún no hay usuarios registrados.'}
          </p>
        ) : (
          <div className="atlas-table-wrap">
            <table className="atlas-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Perfil</th>
                  <th className="is-numeric">Registros</th>
                  <th className="is-numeric">Empleos</th>
                  <th>Alta</th>
                  <th>Última sesión</th>
                </tr>
              </thead>
              <tbody>
                {result.users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <a
                        href={`${BASE}/${encodeURIComponent(u.id)}`}
                        className="atlas-user"
                      >
                        <Avatar name={u.name} image={u.image} />
                        <span style={{ minWidth: 0 }}>
                          <span className="atlas-user__name">{u.name}</span>
                          <span className="atlas-user__email">{u.email}</span>
                        </span>
                      </a>
                    </td>
                    <td>
                      <span className="atlas-tags">
                        {u.isPublic ? (
                          <span className="atlas-badge atlas-badge--success">
                            Público
                          </span>
                        ) : (
                          <span className="atlas-badge">Privado</span>
                        )}
                        {u.newsletterEnabled && (
                          <span className="atlas-badge">Newsletter</span>
                        )}
                      </span>
                    </td>
                    <td className="is-numeric">{u.entryCount}</td>
                    <td className="is-numeric">{u.jobCount}</td>
                    <td className="is-meta">{formatDate(u.createdAt)}</td>
                    <td className="is-meta">{formatDateTime(u.lastSeenAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {result.totalPages > 1 && (
        <nav aria-label="Paginación" className="atlas-pagination">
          <PageLink
            href={pageHref(query, result.page - 1)}
            enabled={result.page > 1}
          >
            ← Anterior
          </PageLink>
          <span className="atlas-meta">
            página {result.page} de {result.totalPages}
          </span>
          <PageLink
            href={pageHref(query, result.page + 1)}
            enabled={result.page < result.totalPages}
          >
            Siguiente →
          </PageLink>
        </nav>
      )}
    </>
  )
}
