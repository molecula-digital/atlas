import { count, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { db } from '@/db'
import { account, session, user } from '@/db/schema/auth'
import { profiles, type Profile } from '@/db/schema/profiles'

/**
 * Read-only queries over the public site's accounts (better-auth users and
 * their profiles) for the CMS user viewer. These are not Payload users.
 */

export const SITE_USERS_PAGE_SIZE = 25

export interface SiteUserRow {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  createdAt: Date
  lastSeenAt: Date | null
  profileSlug: string | null
  isPublic: boolean
  newsletterEnabled: boolean
  entryCount: number
  jobCount: number
}

export interface SiteUserList {
  users: SiteUserRow[]
  total: number
  page: number
  totalPages: number
}

/**
 * Correlated subqueries reference the outer row as "user"."id" explicitly:
 * drizzle drops the table qualifier on single-table selects, and a bare "id"
 * would resolve to the subquery's own table.
 */

/** Latest session activity; sessions refresh once a day, so this is approximate. */
const lastSeenAt = sql<Date | null>`(
  SELECT max(s.updated_at) FROM auth.session s WHERE s.user_id = "user"."id"
)`.mapWith(session.updatedAt)

const entryCount = sql<number>`(
  SELECT count(*) FROM payload.entries e WHERE e.owner = "user"."id"
)`.mapWith(Number)

const jobCount = sql<number>`(
  SELECT count(*) FROM payload.jobs j WHERE j.posted_by = "user"."id"
)`.mapWith(Number)

function searchCondition(query: string) {
  const term = query.trim()
  if (!term) return undefined
  // Treat the query as literal text, not as LIKE wildcards.
  const pattern = `%${term.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`
  return or(ilike(user.name, pattern), ilike(user.email, pattern))
}

export async function listSiteUsers({
  query = '',
  page = 1,
}: {
  query?: string
  page?: number
}): Promise<SiteUserList> {
  const where = searchCondition(query)

  const [{ total }] = await db
    .select({ total: count() })
    .from(user)
    .where(where)

  const totalPages = Math.max(1, Math.ceil(total / SITE_USERS_PAGE_SIZE))
  const current = Math.min(Math.max(1, page), totalPages)

  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      lastSeenAt,
      profileSlug: profiles.slug,
      isPublic: sql<boolean>`coalesce(${profiles.isPublic}, false)`,
      newsletterEnabled: sql<boolean>`coalesce(${profiles.newsletterEnabled}, false)`,
      entryCount,
      jobCount,
    })
    .from(user)
    .leftJoin(profiles, eq(profiles.userId, user.id))
    .where(where)
    .orderBy(desc(user.createdAt))
    .limit(SITE_USERS_PAGE_SIZE)
    .offset((current - 1) * SITE_USERS_PAGE_SIZE)

  return { users, total, page: current, totalPages }
}

export interface SiteUserDetail {
  id: string
  name: string
  email: string
  image: string | null
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
  lastSeenAt: Date | null
  providers: string[]
  profile: Profile | null
}

export async function getSiteUser(id: string): Promise<SiteUserDetail | null> {
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastSeenAt,
    })
    .from(user)
    .where(eq(user.id, id))
    .limit(1)

  if (!row) return null

  const [accounts, [profile]] = await Promise.all([
    db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, id)),
    db.select().from(profiles).where(eq(profiles.userId, id)).limit(1),
  ])

  return {
    ...row,
    providers: [...new Set(accounts.map((a) => a.providerId))],
    profile: profile ?? null,
  }
}
