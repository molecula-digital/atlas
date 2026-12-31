'use client'

import { Link, NavGroup } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'

const HREF = '/admin/usuarios'

/** Sidebar entry for the site-users viewer, styled like Payload's own nav links. */
export function SiteUsersNavLink({
  groupLabel,
  isOpen,
}: {
  groupLabel: string
  isOpen?: boolean
}) {
  const pathname = usePathname()
  const isActive = pathname === HREF || pathname.startsWith(`${HREF}/`)

  const label = (
    <>
      {isActive && <div className="nav__link-indicator" />}
      <span className="nav__link-label">Usuarios del sitio</span>
    </>
  )

  return (
    <NavGroup isOpen={isOpen} label={groupLabel}>
      {pathname === HREF ? (
        <div className="nav__link" id="nav-site-users">
          {label}
        </div>
      ) : (
        <Link
          className="nav__link"
          href={HREF}
          id="nav-site-users"
          prefetch={false}
        >
          {label}
        </Link>
      )}
    </NavGroup>
  )
}
