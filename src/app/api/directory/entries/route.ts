import { getPayloadClient } from '@/lib/payload'
import { db } from '@/db'
import { sql } from 'drizzle-orm'
import { NextResponse, type NextRequest } from 'next/server'
import { withRateLimit } from '@/lib/rate-limit'
import { parsePagination, toPaginatedResponse } from '@/lib/api-route'
import type { Where } from 'payload'
import {
  listPublicProfiles,
  publicProfileToDirectoryItem,
  type PublicProfileSort,
} from '@/lib/public-profile'
import { compareByRelevance, utcDayKey } from '@/lib/directory-sort'
import { SECTOR_OPTIONS } from '@/config'

const SORT_MAP: Record<string, string> = {
  'name-asc': 'name',
  'name-desc': '-name',
  'date-desc': '-publishDate',
  'date-asc': 'publishDate',
  // Payload has no relevance sort; handled in-memory / SQL below.
  relevance: '-publishDate',
}

const VALID_SECTORS = new Set(SECTOR_OPTIONS.map((o) => o.value))

/** Longest `q` honored; longer input is cut, not rejected. */
const MAX_QUERY_LENGTH = 80

/**
 * Trimmed, whitespace-collapsed and capped `q`, or '' when absent. Control
 * characters (NUL included — Postgres rejects it in text) become spaces.
 */
function parseQuery(raw: string | null): string {
  if (!raw) return ''
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_QUERY_LENGTH)
}

/** Escape LIKE wildcards so `q` matches literally. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`)
}

/*
 * Accent- and case-insensitive matching without a DB extension: both sides are
 * folded with the same character table. SQL uses translate(lower(col), FROM,
 * TO); JS lowercases, then maps the same characters.
 */
const FOLD_FROM = 'áàäâãéèëêíìïîóòöôõúùüûñç'
const FOLD_TO = 'aaaaaeeeeiiiiooooouuuunc'

function foldText(value: string): string {
  let out = ''
  for (const ch of value.toLocaleLowerCase('es')) {
    const i = FOLD_FROM.indexOf(ch)
    out += i === -1 ? ch : FOLD_TO[i]
  }
  return out
}

/** Folded words of `q`. */
function queryWords(q: string): string[] {
  return foldText(q).split(' ').filter(Boolean)
}

function foldedColumn(column: 'name' | 'tagline') {
  return sql`translate(lower(${sql.identifier(column)}), ${FOLD_FROM}, ${FOLD_TO})`
}

/**
 * SQL for "every word of q appears in the name or in the tagline", per word,
 * accents and case ignored. Wildcards in `q` match literally.
 */
function queryCondition(q: string) {
  const hits = queryWords(q).map((word) => {
    const pattern = `%${escapeLike(word)}%`
    return sql`(${foldedColumn('name')} LIKE ${pattern} OR ${foldedColumn('tagline')} LIKE ${pattern})`
  })
  return sql`(${sql.join(hits, sql` AND `)})`
}

/** Ids of published entries matching `q` (other filters apply afterwards). */
async function searchEntryIds(q: string): Promise<number[]> {
  const result = await db.execute<{ id: number }>(
    sql`SELECT id FROM payload.entries WHERE _status = 'published' AND ${queryCondition(q)}`,
  )
  return result.rows.map((r) => r.id)
}

/**
 * Same per-word rule as `queryCondition`, for merged user profiles.
 */
function matchesQuery(doc: DirectoryDoc, q: string): boolean {
  const words = queryWords(q)
  const haystacks = [doc.name, doc.tagline]
    .filter((field): field is string => typeof field === 'string')
    .map(foldText)
  return words.every((word) => haystacks.some((h) => h.includes(word)))
}

/** 0 exact name, 1 name prefix, 2 name contains, 3 anything else (tagline, scattered words). */
function matchTier(doc: DirectoryDoc, folded: string): number {
  const name = typeof doc.name === 'string' ? foldText(doc.name) : ''
  if (name === folded) return 0
  if (name.startsWith(folded)) return 1
  if (name.includes(folded)) return 2
  return 3
}

function parseSectors(raw: string | null): string[] {
  if (!raw) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => VALID_SECTORS.has(s))
}

type DirectoryDoc = Record<string, unknown> & {
  id: string | number
  name?: string
  tagline?: string | null
  featured?: boolean | null
  entryType?: string | null
  publishDate?: string | null
  kind?: string
}

function sortMerged(
  docs: DirectoryDoc[],
  sortKey: string,
  q: string,
): DirectoryDoc[] {
  const copy = [...docs]
  if (sortKey === 'relevance') {
    const dayKey = utcDayKey()
    if (q) {
      // Best textual match first, then the usual relevance within each tier.
      const folded = queryWords(q).join(' ')
      copy.sort(
        (a, b) =>
          matchTier(a, folded) - matchTier(b, folded) ||
          compareByRelevance(a, b, dayKey),
      )
    } else {
      copy.sort((a, b) => compareByRelevance(a, b, dayKey))
    }
    return copy
  }
  copy.sort((a, b) => {
    if (sortKey === 'name-asc' || sortKey === 'name-desc') {
      const cmp = String(a.name ?? '').localeCompare(
        String(b.name ?? ''),
        'es',
        { sensitivity: 'base' },
      )
      return sortKey === 'name-asc' ? cmp : -cmp
    }
    const aDate = a.publishDate ? Date.parse(String(a.publishDate)) : 0
    const bDate = b.publishDate ? Date.parse(String(b.publishDate)) : 0
    return sortKey === 'date-asc' ? aDate - bDate : bDate - aDate
  })
  return copy
}

function toDirectoryEntryDoc(doc: {
  id: string | number
  slug?: string | null
  name?: string | null
  tagline?: string | null
  entryType?: string | null
  logo?: unknown
  coverImage?: unknown
  city?: string | null
  tags?: unknown
  featured?: boolean | null
  publishDate?: string | null
}): DirectoryDoc {
  return {
    id: doc.id,
    kind: 'entry',
    slug: doc.slug,
    name: doc.name ?? undefined,
    tagline: doc.tagline ?? null,
    entryType: doc.entryType,
    logo: doc.logo,
    coverImage: doc.coverImage,
    city: doc.city,
    tags: doc.tags ?? [],
    featured: doc.featured ?? false,
    publishDate: doc.publishDate ?? null,
  }
}

/** Fields the directory needs; everything else (owner, notes…) stays private. */
const PUBLIC_ENTRY_SELECT = {
  slug: true,
  name: true,
  tagline: true,
  entryType: true,
  logo: true,
  coverImage: true,
  city: true,
  tags: true,
  featured: true,
  publishDate: true,
} as const

function paginateDocs(docs: DirectoryDoc[], page: number, limit: number) {
  const totalDocs = docs.length
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit) || 1)
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit
  return {
    docs: docs.slice(start, start + limit),
    totalDocs,
    totalPages,
    page: safePage,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  }
}

export async function GET(request: NextRequest) {
  const limited = await withRateLimit(request, {
    limit: 60,
    windowMs: 60 * 1000,
    keyPrefix: 'api-entries',
  })
  if (limited) return limited

  try {
    const { searchParams } = request.nextUrl
    const { page, limit } = parsePagination(searchParams, { defaultLimit: 18 })
    const sortKey = searchParams.get('sort') || 'relevance'
    const sort = SORT_MAP[sortKey] || '-publishDate'
    const entryType = searchParams.get('entryType')
    const city = searchParams.get('city')
    const sectors = parseSectors(searchParams.get('sector'))
    const q = parseQuery(searchParams.get('q'))

    const where: Where = {
      _status: { equals: 'published' },
    }
    if (entryType) where.entryType = { equals: entryType }
    if (city) where.city = { equals: city }
    if (sectors.length === 1) where.sector = { equals: sectors[0] }
    else if (sectors.length > 1) where.sector = { in: sectors }

    const payload = await getPayloadClient()

    // Text search runs in SQL (accent-insensitive, per word across name or
    // tagline) and constrains the Payload query to the matching ids. The random
    // path builds the same condition into its own query.
    let searchIds: number[] | null = null
    if (q && sortKey !== 'random') {
      searchIds = await searchEntryIds(q)
      if (searchIds.length > 0) where.id = { in: searchIds }
    }

    // Random sort: use SQL ORDER BY RANDOM() for efficiency
    if (sortKey === 'random') {
      const conditions = [sql`_status = 'published'`]
      if (entryType) conditions.push(sql`entry_type = ${entryType}`)
      if (city) conditions.push(sql`city = ${city}`)
      if (sectors.length === 1) {
        conditions.push(sql`sector = ${sectors[0]}`)
      } else if (sectors.length > 1) {
        conditions.push(
          sql`sector IN (${sql.join(
            sectors.map((s) => sql`${s}`),
            sql`, `,
          )})`,
        )
      }

      if (q) conditions.push(queryCondition(q))

      const whereClause = sql.join(conditions, sql` AND `)

      const result = await db.execute<{ id: number }>(
        sql`SELECT id FROM payload.entries WHERE ${whereClause} ORDER BY RANDOM() LIMIT ${limit}`,
      )

      const ids = result.rows.map((r) => r.id)

      if (ids.length === 0) {
        return NextResponse.json({
          docs: [],
          totalDocs: 0,
          totalPages: 1,
          page: 1,
          hasNextPage: false,
          hasPrevPage: false,
        })
      }

      const fullResult = await payload.find({
        collection: 'entries',
        where: { id: { in: ids } },
        limit: ids.length,
        pagination: false,
        select: PUBLIC_ENTRY_SELECT,
      })

      return NextResponse.json({
        docs: fullResult.docs.map((doc) => toDirectoryEntryDoc(doc)),
        totalDocs: fullResult.docs.length,
        totalPages: 1,
        page: 1,
        hasNextPage: false,
        hasPrevPage: false,
      })
    }

    // Merge public user profiles into the listing when browsing "Todos" or
    // /personas. Profiles have no city/sector, so city and sector filters
    // stay Payload-only.
    const shouldMergeProfiles =
      !city && sectors.length === 0 && (!entryType || entryType === 'person')

    if (shouldMergeProfiles || sortKey === 'relevance') {
      const profileSort = (
        ['name-asc', 'name-desc', 'date-desc', 'date-asc'].includes(sortKey)
          ? sortKey
          : 'date-desc'
      ) as PublicProfileSort

      // limit: 0 is what actually disables the cap — `pagination: false` alone
      // still applies a non-zero limit, which would silently drop entries
      // past the cap from the merged result and its pagination.
      const noEntryMatches = searchIds !== null && searchIds.length === 0
      const entriesResult = noEntryMatches
        ? { docs: [] }
        : await payload.find({
            collection: 'entries',
            where,
            limit: 0,
            pagination: false,
            sort,
            select: PUBLIC_ENTRY_SELECT,
          })

      const entryDocs: DirectoryDoc[] = entriesResult.docs.map((doc) =>
        toDirectoryEntryDoc(doc),
      )

      let profileDocs: DirectoryDoc[] = []
      if (shouldMergeProfiles) {
        try {
          const publicProfiles = await listPublicProfiles(profileSort)
          profileDocs = publicProfiles
            .map((p) => {
              const item = publicProfileToDirectoryItem(p)
              return {
                ...item,
                id: item.id,
                name: item.name,
                featured: false,
                entryType: item.entryType,
                publishDate: item.publishDate,
              }
            })
            .filter((doc) => !q || matchesQuery(doc, q))
        } catch (err) {
          console.error(
            'Public user profiles unavailable; serving Payload entries only:',
            err,
          )
        }
      }

      const merged = sortMerged([...entryDocs, ...profileDocs], sortKey, q)
      return NextResponse.json(paginateDocs(merged, page, limit))
    }

    if (searchIds !== null && searchIds.length === 0) {
      return NextResponse.json(paginateDocs([], page, limit))
    }

    const findPage = (target: number) =>
      payload.find({
        collection: 'entries',
        where,
        page: target,
        limit,
        sort,
        select: PUBLIC_ENTRY_SELECT,
      })

    let result = await findPage(page)
    // A page past the end would return no docs next to a non-zero total and
    // no pagination to go back with; serve the last page instead.
    if (result.totalDocs > 0 && page > result.totalPages) {
      result = await findPage(result.totalPages)
    }

    return NextResponse.json(
      toPaginatedResponse({
        ...result,
        docs: result.docs.map((doc) => toDirectoryEntryDoc(doc)),
      }),
    )
  } catch (error) {
    console.error('Entries API failed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entries' },
      { status: 500 },
    )
  }
}
