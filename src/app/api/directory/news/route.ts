import { getPayloadClient } from '@/lib/payload'
import { NextResponse, type NextRequest } from 'next/server'
import type { Where } from 'payload'
import { withRateLimit } from '@/lib/rate-limit'
import { parsePagination, toPaginatedResponse } from '@/lib/api-route'
import { isNewsCategory } from '@/lib/news-categories'
import { toNewsCard } from '@/lib/news'

/** Published news as list cards. `?category=` narrows to one category. */
export async function GET(request: NextRequest) {
  const limited = await withRateLimit(request, {
    limit: 60,
    windowMs: 60 * 1000,
    keyPrefix: 'api-news',
  })
  if (limited) return limited

  try {
    const { searchParams } = request.nextUrl
    const { page, limit } = parsePagination(searchParams)
    const sortParam = searchParams.get('sort') || 'date-desc'
    const sort = sortParam === 'date-asc' ? 'publishDate' : '-publishDate'
    const category = searchParams.get('category')

    const where: Where = { _status: { equals: 'published' } }
    if (isNewsCategory(category)) where.category = { equals: category }

    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'news',
      where,
      page,
      limit,
      sort,
    })

    return NextResponse.json(
      toPaginatedResponse({ ...result, docs: result.docs.map(toNewsCard) }),
    )
  } catch (error) {
    console.error('News API failed:', error)
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 })
  }
}
