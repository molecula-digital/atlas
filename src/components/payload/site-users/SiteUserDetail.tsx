import type { ReactNode } from 'react'
import type { Payload } from 'payload'
import { ENTRY_TYPE_CONFIG } from '@/config'
import { socialProfileUrl, toExternalHref } from '@/lib/external-url'
import type { SiteUserDetail as SiteUserData } from '@/lib/site-users'
import { Avatar } from './Avatar'
import { formatDate, formatDateTime } from './format'
import {
  card,
  headRow,
  link,
  muted,
  row,
  sectionTitle,
  table,
  tag,
  td,
  th,
} from './styles'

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
    <div style={wide ? { gridColumn: '1 / -1' } : undefined}>
      <dt style={{ ...muted, fontSize: '0.75rem', marginBottom: '2px' }}>
        {label}
      </dt>
      <dd style={{ margin: 0, fontSize: '0.9rem', wordBreak: 'break-word' }}>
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
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: 'var(--theme-text)' }}
    >
      {text}
    </a>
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
    <p style={{ ...muted, fontSize: '0.8rem', margin: '8px 0 0' }}>
      Mostrando los {shown} más recientes de {total}.{' '}
      <a href={href} style={{ color: 'var(--theme-text)' }}>
        Ver todos
      </a>
    </p>
  )
}

function StatusTag({ status }: { status: string | null | undefined }) {
  return status === 'published' ? (
    <span style={tag('success')}>Publicado</span>
  ) : (
    <span style={tag('warning')}>Borrador</span>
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          background: 'var(--theme-elevation-50)',
          borderRadius: '10px',
          padding: '24px 28px',
          marginBottom: '28px',
        }}
      >
        <Avatar name={siteUser.name} image={siteUser.image} size={56} />
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>
            {siteUser.name}
          </h1>
          <p style={{ ...muted, margin: '4px 0 0', fontSize: '0.9rem' }}>
            {siteUser.email}
          </p>
        </div>
        {profile?.isPublic && profile.slug && (
          <a
            href={`/personas/${profile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--style-secondary btn--size-small"
            style={{ marginLeft: 'auto', marginBlock: 0 }}
          >
            Ver perfil público
          </a>
        )}
      </div>

      <section style={{ marginBottom: '32px' }}>
        <h2 style={sectionTitle}>Cuenta</h2>
        <dl
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '16px',
            margin: 0,
          }}
        >
          <InfoItem label="Alta">{formatDateTime(siteUser.createdAt)}</InfoItem>
          <InfoItem label="Última sesión">
            {formatDateTime(siteUser.lastSeenAt)}
          </InfoItem>
          <InfoItem label="Correo verificado">
            {siteUser.emailVerified ? 'Sí' : 'No'}
          </InfoItem>
          <InfoItem label="Inicio de sesión">
            {siteUser.providers.map((p) => PROVIDER_LABELS[p] ?? p).join(', ')}
          </InfoItem>
          <InfoItem label="ID">
            <code style={{ fontSize: '0.8rem' }}>{siteUser.id}</code>
          </InfoItem>
        </dl>
      </section>

      <section style={{ marginBottom: '32px' }}>
        <h2 style={sectionTitle}>Perfil</h2>
        {profile ? (
          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px',
              margin: 0,
            }}
          >
            <InfoItem label="Visibilidad">
              {profile.isPublic ? (
                <span style={tag('success')}>Público</span>
              ) : (
                <span style={tag('neutral')}>Privado</span>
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
          <p style={{ ...muted, fontSize: '0.9rem', margin: 0 }}>
            Este usuario aún no ha llenado su perfil.
          </p>
        )}
      </section>

      <section style={{ marginBottom: '32px' }}>
        <h2 style={sectionTitle}>Registros ({entries.totalDocs})</h2>
        {entries.docs.length === 0 ? (
          <p style={{ ...muted, fontSize: '0.9rem', margin: 0 }}>
            Sin registros.
          </p>
        ) : (
          <div style={card}>
            <table style={table}>
              <thead>
                <tr style={headRow}>
                  <th style={th}>Nombre</th>
                  <th style={th}>Tipo</th>
                  <th style={th}>Estado</th>
                  <th style={th}>Actualizado</th>
                </tr>
              </thead>
              <tbody>
                {entries.docs.map((entry) => (
                  <tr key={entry.id} style={row}>
                    <td style={td}>
                      <a
                        href={`/admin/collections/entries/${entry.id}`}
                        style={link}
                      >
                        {entry.name}
                      </a>
                    </td>
                    <td style={td}>
                      <span style={tag('neutral')}>
                        {ENTRY_TYPE_CONFIG[entry.entryType]?.label ??
                          entry.entryType}
                      </span>
                    </td>
                    <td style={td}>
                      <StatusTag status={entry._status} />
                    </td>
                    <td style={{ ...td, ...muted }}>
                      {formatDate(entry.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote
          shown={entries.docs.length}
          total={entries.totalDocs}
          href={`/admin/collections/entries?where[owner][equals]=${encodeURIComponent(id)}`}
        />
      </section>

      <section>
        <h2 style={sectionTitle}>Empleos ({jobs.totalDocs})</h2>
        {jobs.docs.length === 0 ? (
          <p style={{ ...muted, fontSize: '0.9rem', margin: 0 }}>
            Sin empleos.
          </p>
        ) : (
          <div style={card}>
            <table style={table}>
              <thead>
                <tr style={headRow}>
                  <th style={th}>Título</th>
                  <th style={th}>Estado</th>
                  <th style={th}>Expira</th>
                  <th style={th}>Actualizado</th>
                </tr>
              </thead>
              <tbody>
                {jobs.docs.map((job) => (
                  <tr key={job.id} style={row}>
                    <td style={td}>
                      <a
                        href={`/admin/collections/jobs/${job.id}`}
                        style={link}
                      >
                        {job.title}
                      </a>
                    </td>
                    <td style={td}>
                      <StatusTag status={job._status} />
                    </td>
                    <td style={{ ...td, ...muted }}>
                      {formatDate(job.expiresAt)}
                    </td>
                    <td style={{ ...td, ...muted }}>
                      {formatDate(job.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <TruncationNote
          shown={jobs.docs.length}
          total={jobs.totalDocs}
          href={`/admin/collections/jobs?where[postedBy][equals]=${encodeURIComponent(id)}`}
        />
      </section>
    </>
  )
}
