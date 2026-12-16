import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter, SetStepNav } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import { SiteUserDetail } from './SiteUserDetail'
import { SiteUsersList } from './SiteUsersList'

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? ''
}

/**
 * Read-only viewer for the public site's accounts (better-auth), mounted at
 * /admin/usuarios and /admin/usuarios/:id. Custom admin views skip Payload's
 * auth redirect, so this view checks the CMS session itself.
 */
export default async function SiteUsersView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, permissions, locale, visibleEntities } = initPageResult

  if (!req.user) {
    redirect(`/admin/login?redirect=${encodeURIComponent('/admin/usuarios')}`)
  }

  const segments = Array.isArray(params?.segments) ? params.segments : []
  const userId = segments[1] || null

  const query = firstParam(searchParams?.q).slice(0, 100)
  const page = Number.parseInt(firstParam(searchParams?.page), 10) || 1

  const nav = userId
    ? [
        { label: 'Usuarios del sitio', url: '/admin/usuarios' },
        { label: 'Detalle' },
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
          {userId ? (
            <SiteUserDetail id={userId} payload={req.payload} />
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
