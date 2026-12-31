import type { ReactNode } from 'react'
import type { Payload } from 'payload'
import { ENTRY_TYPE_CONFIG } from '@/config'
import { socialProfileUrl, toExternalHref } from '@/lib/external-url'
import type { SiteUserDetail as SiteUserData } from '@/lib/site-users'
import { Avatar } from './Avatar'
import { formatDate, formatDateTime } from './format'

const PROVIDER_LABELS: Record<string, string> = {
  google: 'Google',
  credential: 'Correo y contraseña',
}

/** Rows the detail tables show; the heading still counts every document. */
const RELATED_LIMIT = 100

function isEmpty(value: ReactNode): boolean {
  return value == null || value === false || value === ''
}

function InfoItem({
  label,
  children,
  wide = false,
}: {
  label: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div className={wide ? 'atlas-field--wide' : undefined}>
      <dt className="atlas-meta atlas-field__label">{label}</dt>
      <dd className="atlas-field__value">
        {isEmpty(children) ? '—' : children}
      </dd>
    </div>
  )
}

/**
 * Stored value as a link when it resolves to a URL, as plain text when it
 * doesn't, and null when empty so InfoItem shows its placeholder.
 */
function externalLink(raw: string | null, href: string | undefined): ReactNode {
  const text = raw?.trim()
  if (!text) return null
  if (!href) return text
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {text}
    </a>
  )
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  return status === 'published' ? (
    <span className="atlas-badge atlas-badge--success">Publicado</span>
  ) : (
    <span className="atlas-badge atlas-badge--warning">Borrador</span>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="atlas-section-header">
      <h2 className="atlas-section-title">{children}</h2>
    </div>
  )
}

function TruncationNote({
  shown,
  total,
  href,
}: {
  shown: number
  total: number
  href: string
}) {
  if (total <= shown) return null
  return (
    <p className="atlas-note">
      Mostrando los {shown} más recientes de {total}.{' '}
      <a href={href}>Ver todos</a>
    </p>
  )
}

export async function SiteUserDetail({
  siteUser,
  payload,
}: {
  siteUser: SiteUserData
  payload: Payload
}) {
  const { id } = siteUser

  const [entries, jobs] = await Promise.all([
    payload.find({
      collection: 'entries',
      where: { owner: { equals: id } },
      sort: '-updatedAt',
      limit: RELATED_LIMIT,
      depth: 0,
      select: {
        name: true,
        entryType: true,
        slug: true,
        _status: true,
        updatedAt: true,
      },
    }),
    payload.find({
      collection: 'jobs',
      where: { postedBy: { equals: id } },
      sort: '-updatedAt',
      limit: RELATED_LIMIT,
      depth: 0,
      select: {
        title: true,
        slug: true,
        _status: true,
        expiresAt: true,
        updatedAt: true,
      },
    }),
  ])

  const { profile } = siteUser

  return (
    <>
      <header className="atlas-header" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar name={siteUser.name} image={siteUser.image} size={56} />
          <div className="atlas-header__text">
            <p className="atlas-label">usuario del sitio</p>
            <h1 className="atlas-title">{siteUser.name}</h1>
            <p className="atlas-description">{siteUser.email}</p>
          </div>
        </div>
        {profile?.isPublic && profile.slug && (
          <a
            href={`/personas/${profile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="atlas-pill"
          >
            Ver perfil público ↗
          </a>
        )}
      </header>

      <section className="atlas-section">
        <SectionTitle>Cuenta</SectionTitle>
        <div className="atlas-card">
          <dl className="atlas-fields">
            <InfoItem label="Alta">
              {formatDateTime(siteUser.createdAt)}
            </InfoItem>
            <InfoItem label="Última sesión">
              {formatDateTime(siteUser.lastSeenAt)}
            </InfoItem>
            <InfoItem label="Correo verificado">
              {siteUser.emailVerified ? 'Sí' : 'No'}
            </InfoItem>
            <InfoItem label="Inicio de sesión">
              {siteUser.providers
                .map((p) => PROVIDER_LABELS[p] ?? p)
                .join(', ')}
            </InfoItem>
            <InfoItem label="ID">
              <code>{siteUser.id}</code>
            </InfoItem>
          </dl>
        </div>
      </section>

      <section className="atlas-section">
        <SectionTitle>Perfil</SectionTitle>
        <div className="atlas-card">
          {profile ? (
            <dl className="atlas-fields">
              <InfoItem label="Visibilidad">
                {profile.isPublic ? (
                  <span className="atlas-badge atlas-badge--success">
                    Público
                  </span>
                ) : (
                  <span className="atlas-badge">Privado</span>
                )}
              </InfoItem>
              <InfoItem label="Newsletter">
                {profile.newsletterEnabled ? 'Suscrito' : 'No suscrito'}
              </InfoItem>
              <InfoItem label="Slug">{profile.slug}</InfoItem>
              <InfoItem label="Puesto">{profile.title}</InfoItem>
              <InfoItem label="Empresa">{profile.company}</InfoItem>
              <InfoItem label="Correo de contacto">{profile.email}</InfoItem>
              <InfoItem label="Teléfono">{profile.phone}</InfoItem>
              <InfoItem label="Sitio web">
                {externalLink(profile.website, toExternalHref(profile.website))}
              </InfoItem>
              <InfoItem label="LinkedIn">
                {externalLink(
                  profile.linkedin,
                  socialProfileUrl('linkedin', profile.linkedin),
                )}
              </InfoItem>
              <InfoItem label="X">
                {externalLink(profile.x, socialProfileUrl('x', profile.x))}
              </InfoItem>
              <InfoItem label="GitHub">
                {externalLink(
                  profile.github,
                  socialProfileUrl('github', profile.github),
                )}
              </InfoItem>
              <InfoItem label="Perfil actualizado">
                {formatDateTime(profile.updatedAt)}
              </InfoItem>
              {profile.bio && (
                <InfoItem label="Bio" wide>
                  <span style={{ whiteSpace: 'pre-line' }}>{profile.bio}</span>
                </InfoItem>
              )}
            </dl>
          ) : (
            <p className="atlas-empty">
              Este usuario aún no ha llenado su perfil.
            </p>
          )}
        </div>
      </section>

      <section className="atlas-section">
        <SectionTitle>Registros ({entries.totalDocs})</SectionTitle>
        <div className="atlas-card">
          {entries.docs.length === 0 ? (
            <p className="atlas-empty">Sin registros.</p>
          ) : (
            <div className="atlas-table-wrap">
              <table className="atlas-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th>Actualizado</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.docs.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <a
                          href={`/admin/collections/entries/${entry.id}`}
                          className="atlas-link"
                        >
                          {entry.name}
                        </a>
                      </td>
                      <td>
                        <span className="atlas-badge">
                          {ENTRY_TYPE_CONFIG[entry.entryType]?.label ??
                            entry.entryType}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={entry._status} />
                      </td>
                      <td className="is-meta">{formatDate(entry.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <TruncationNote
          shown={entries.docs.length}
          total={entries.totalDocs}
          href={`/admin/collections/entries?where[owner][equals]=${encodeURIComponent(id)}`}
        />
      </section>

      <section className="atlas-section">
        <SectionTitle>Empleos ({jobs.totalDocs})</SectionTitle>
        <div className="atlas-card">
          {jobs.docs.length === 0 ? (
            <p className="atlas-empty">Sin empleos.</p>
          ) : (
            <div className="atlas-table-wrap">
              <table className="atlas-table">
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Estado</th>
                    <th>Expira</th>
                    <th>Actualizado</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.docs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <a
                          href={`/admin/collections/jobs/${job.id}`}
                          className="atlas-link"
                        >
                          {job.title}
                        </a>
                      </td>
                      <td>
                        <StatusBadge status={job._status} />
                      </td>
                      <td className="is-meta">{formatDate(job.expiresAt)}</td>
                      <td className="is-meta">{formatDate(job.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <TruncationNote
          shown={jobs.docs.length}
          total={jobs.totalDocs}
          href={`/admin/collections/jobs?where[postedBy][equals]=${encodeURIComponent(id)}`}
        />
      </section>
    </>
  )
}
