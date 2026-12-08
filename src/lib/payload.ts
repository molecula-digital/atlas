import { cache } from 'react'
import { getPayload, type Where } from 'payload'
import config from '@payload-config'
import type { AtlasEntryType } from '@/config'

const PUBLISHED = { _status: { equals: 'published' as const } }

type SlugCollection = 'entries' | 'news' | 'jobs' | 'events'

function publishedBySlug<T extends SlugCollection>(collection: T) {
  return cache(async (slug: string, draft = false) => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection,
      where: {
        slug: { equals: slug },
        ...(draft ? {} : PUBLISHED),
      },
      draft,
      overrideAccess: draft,
      limit: 1,
    })
    return result.docs[0] ?? null
  })
}

export async function getPayloadClient() {
  return getPayload({ config })
}

export const getPublishedEntries = cache(async (limit = 200) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'entries',
    where: PUBLISHED,
    limit,
    sort: '-publishDate',
  })
})

export const getEntriesByType = cache(
  async (entryType: AtlasEntryType, limit = 200) => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'entries',
      where: {
        ...PUBLISHED,
        entryType: { equals: entryType },
      },
      limit,
      sort: '-publishDate',
    })
  },
)

export const getEntryBySlug = publishedBySlug('entries')

const CARD_SELECT = {
  slug: true,
  name: true,
  tagline: true,
  entryType: true,
  logo: true,
  coverImage: true,
  city: true,
  tags: true,
} as const

const STRIP_SELECT = {
  slug: true,
  name: true,
  tagline: true,
  entryType: true,
  logo: true,
  city: true,
} as const

export const getFeaturedEntries = cache(async () => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'entries',
    where: {
      ...PUBLISHED,
      featured: { equals: true },
    },
    limit: 6,
    sort: 'name',
    select: CARD_SELECT,
  })
})

export const getLatestEntries = cache(
  async (limit = 4, excludeSlugs: string[] = []) => {
    const payload = await getPayloadClient()
    const where: Where = { ...PUBLISHED }

    if (excludeSlugs.length > 0) {
      where.slug = { not_in: excludeSlugs }
    }

    return payload.find({
      collection: 'entries',
      where,
      limit,
      sort: '-publishDate',
      select: STRIP_SELECT,
    })
  },
)

/**
 * Entries for the home logo wall: organizations (not people) whose logo is
 * a PNG. PNG wordmarks are what read well on the wall's white tiles.
 */
export const getLogoWallEntries = cache(async (limit = 24) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'entries',
    where: {
      ...PUBLISHED,
      entryType: { not_equals: 'person' },
      'logo.mimeType': { equals: 'image/png' },
    },
    limit,
    sort: '-publishDate',
    depth: 1,
    select: { slug: true, name: true, entryType: true, logo: true },
  })
})

export const getPublishedNews = cache(async (limit = 20) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'news',
    where: PUBLISHED,
    limit,
    sort: '-publishDate',
  })
})

export const getNewsBySlug = publishedBySlug('news')

export const getActiveJobs = cache(async (limit = 50) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'jobs',
    where: {
      ...PUBLISHED,
      expiresAt: { greater_than: new Date().toISOString() },
    },
    limit,
    sort: '-createdAt',
  })
})

export const getJobBySlug = publishedBySlug('jobs')

export const getPublishedEvents = cache(async (limit = 100) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'events',
    where: PUBLISHED,
    limit,
    sort: 'date',
  })
})

/** Published events from `today` (YYYY-MM-DD, event timezone) on, soonest first. */
export const getUpcomingEventDocs = cache(
  async (today: string, limit = 200) => {
    const payload = await getPayloadClient()
    return payload.find({
      collection: 'events',
      where: {
        ...PUBLISHED,
        date: { greater_than_equal: today },
      },
      limit,
      sort: 'date',
    })
  },
)

/** Published events before `today`, most recent first (capped at `limit`). */
export const getPastEventDocs = cache(async (today: string, limit = 200) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'events',
    where: {
      ...PUBLISHED,
      date: { less_than: today },
    },
    limit,
    sort: '-date',
  })
})

/** How many published events fall in a calendar `year` (e.g. '2026'). */
export const countEventsInYear = cache(async (year: string) => {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({
    collection: 'events',
    where: {
      ...PUBLISHED,
      date: {
        greater_than_equal: `${year}-01-01`,
        less_than: `${Number(year) + 1}-01-01`,
      },
    },
  })
  return totalDocs
})

export const getEventBySlug = publishedBySlug('events')

export const getUpcomingEvents = cache(async (limit = 5) => {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'events',
    where: {
      ...PUBLISHED,
      date: { greater_than_equal: new Date().toISOString().split('T')[0] },
    },
    limit,
    sort: 'date',
  })
})

/**
 * Get up to 3 suggested entries for an entry detail page.
 * Priority: same entryType > same city > any other entry.
 * Only selects card-relevant fields for efficiency.
 */
async function findEntryCards(where: Where, limit: number) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'entries',
    where: { ...PUBLISHED, ...where },
    limit,
    select: CARD_SELECT,
  })
  return result.docs
}

/**
 * Up to 3 suggested entries for a detail page.
 * Priority: same entryType, then same city, then any other entry.
 */
export const getSuggestedEntries = cache(
  async (entryId: string, entryType: string, city: string) => {
    const target = 3
    const suggestions = await findEntryCards(
      { entryType: { equals: entryType }, id: { not_equals: entryId } },
      target,
    )
    const excludeIds = [entryId, ...suggestions.map((doc) => String(doc.id))]

    const fill = async (where: Where) => {
      if (suggestions.length >= target) return
      const more = await findEntryCards(
        { ...where, id: { not_in: excludeIds } },
        target - suggestions.length,
      )
      suggestions.push(...more)
      excludeIds.push(...more.map((doc) => String(doc.id)))
    }

    await fill({ city: { equals: city } })
    await fill({})
    return suggestions
  },
)
