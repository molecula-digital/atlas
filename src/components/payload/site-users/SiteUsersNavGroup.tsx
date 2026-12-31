import type { ServerProps } from 'payload'
import { PREFERENCE_KEYS } from 'payload/shared'
import { SiteUsersNavLink } from './SiteUsersNavLink'

// Kept here, not in the client module: a server file importing a constant
// from a 'use client' module gets a client reference, not the string.
const GROUP_LABEL = 'Comunidad'

type NavPreferences = { groups?: Record<string, { open?: boolean }> }

/**
 * Server half of the sidebar entry: hidden from editors (the view is
 * admin-only), and opened or collapsed the way the admin last left it, the
 * same way Payload's own nav groups read their saved state.
 */
export async function SiteUsersNavGroup({ payload, user }: ServerProps) {
  if (!user || user.role !== 'admin') return null

  const { docs } = await payload.find({
    collection: 'payload-preferences',
    depth: 0,
    limit: 1,
    pagination: false,
    where: {
      and: [
        { key: { equals: PREFERENCE_KEYS.NAV } },
        { 'user.relationTo': { equals: user.collection } },
        { 'user.value': { equals: user.id } },
      ],
    },
  })
  const prefs = docs[0]?.value as NavPreferences | undefined

  return (
    <SiteUsersNavLink
      groupLabel={GROUP_LABEL}
      isOpen={prefs?.groups?.[GROUP_LABEL]?.open}
    />
  )
}
