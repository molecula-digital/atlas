import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { notFound, redirect } from 'next/navigation'
import { getSiteUser } from '@/lib/site-users'
import { SiteUserDetail } from './SiteUserDetail'
import { SiteUsersList } from './SiteUsersList'

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? ''
}

const BASE = '/admin/usuarios'

/** Current path with its query, so login brings the admin back to the same page. */
function currentPath(userId: string | null, query: string, page: number) {
  const path = userId ? `${BASE}/${encodeURIComponent(userId)}` : BASE
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

/**
 * Read-only viewer for the public site's accounts (better-auth), mounted at
 * /admin/usuarios and /admin/usuarios/:id. Custom admin views skip Payload's
 * auth redirect, so this view checks the CMS session itself. It shows contact
 * details of every site user, so it is limited to admins.
 */
export default async function SiteUsersView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, permissions, locale, visibleEntities } = initPageResult

  const segments = Array.isArray(params?.segments) ? params.segments : []
  const userId = segments[1] || null

  const query = firstParam(searchParams?.q).slice(0, 100)
  const page = Number.parseInt(firstParam(searchParams?.page), 10) || 1

  if (!req.user) {
    redirect(
      `/admin/login?redirect=${encodeURIComponent(currentPath(userId, query, page))}`,
    )
  }
  if (req.user.role !== 'admin') notFound()

  const siteUser = userId ? await getSiteUser(userId) : null
  if (userId && !siteUser) notFound()

  const nav = siteUser
    ? [
        { label: 'Usuarios del sitio', url: BASE },
        { label: siteUser.name || siteUser.email },
      ]
    : [{ label: 'Usuarios del sitio' }]

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={nav} />
      <Gutter>
        <div style={{ paddingTop: 'var(--gutter-h)', paddingBottom: '48px' }}>
          {siteUser ? (
            <SiteUserDetail siteUser={siteUser} payload={req.payload} />
          ) : (
            <>
              <h1
                style={{
                  margin: '0 0 4px',
                  fontSize: '1.5rem',
                  fontWeight: 600,
                }}
              >
                Usuarios del sitio
              </h1>
              <p
                style={{
                  margin: '0 0 24px',
                  color: 'var(--theme-elevation-600)',
                  fontSize: '0.9rem',
                }}
              >
                Personas con cuenta en Atlas (inicio de sesión con Google). Solo
                lectura.
              </p>
              <SiteUsersList query={query} page={page} />
            </>
          )}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
