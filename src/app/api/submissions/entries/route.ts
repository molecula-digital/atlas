import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { validationErrorResponse } from '@/lib/api-route'
import { getPayloadClient } from '@/lib/payload'
import { pickAllowedFields } from '@/lib/pick-allowed-fields'
import { withRateLimit } from '@/lib/rate-limit'
import type { Entry } from '@/payload-types'

type EntrySubmissionData = Partial<Entry> & { owner: string; _status: 'draft' }

/** Allowlisted fields that callers may set on entry submissions */
const ENTRY_ALLOWED_FIELDS = [
  'entryType',
  'name',
  'slug',
  'tagline',
  'city',
  'state',
  'country',
  'logo',
  'coverImage',
  'tags',
  'website',
  'x',
  'instagram',
  'linkedin',
  'github',
  'youtube',
  'publishDate',
  'body',
  'foundedYear',
  'stage',
  'teamSize',
  'sector',
  'technologies',
  'hiringUrl',
  'businessModel',
  'memberCount',
  'meetupFrequency',
  'discord',
  'telegram',
  'role',
  'company',
  'availableForHire',
  'availableForMentoring',
  'email',
  'portfolio',
] as const

/**
 * Fields the dashboard edit form may change: what `toEntrySubmission` sends,
 * plus new images. Slug, type and publish date stay as moderation set them,
 * so a live edit cannot break the entry's URL or move it to another directory.
 */
const ENTRY_EDIT_FIELDS = [
  'name',
  'tagline',
  'city',
  'logo',
  'coverImage',
  'tags',
  'website',
  'x',
  'instagram',
  'linkedin',
  'github',
  'youtube',
  'body',
  'foundedYear',
  'stage',
  'teamSize',
  'sector',
  'technologies',
  'hiringUrl',
  'businessModel',
  'memberCount',
  'meetupFrequency',
  'discord',
  'telegram',
  'role',
  'company',
  'availableForHire',
  'availableForMentoring',
  'email',
  'portfolio',
] as const

export async function GET(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = request.nextUrl.searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 })
  }

  try {
    const payload = await getPayloadClient()

    let entry
    try {
      entry = await payload.findByID({ collection: 'entries', id, draft: true })
    } catch {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (!entry || entry.owner !== session.user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json(entry)
  } catch (error) {
    console.error('Entry fetch failed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch entry' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const limited = withRateLimit(
    request,
    { limit: 10, windowMs: 15 * 60 * 1000, keyPrefix: 'submit-entry' },
    session.user.id,
  )
  if (limited) return limited

  try {
    const body = await request.json()

    if (!body.entryType || !body.name || !body.city) {
      return NextResponse.json(
        { error: 'Missing required fields: entryType, name, city' },
        { status: 400 },
      )
    }

    const payload = await getPayloadClient()
    const data = pickAllowedFields(body, ENTRY_ALLOWED_FIELDS)

    const entry = await payload.create({
      collection: 'entries',
      draft: true,
      data: {
        ...data,
        owner: session.user.id,
        _status: 'draft',
      } as EntrySubmissionData,
    })
    return NextResponse.json({ success: true, id: entry.id })
  } catch (error) {
    console.error('Entry submission failed:', error)
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const limited = withRateLimit(
    request,
    { limit: 10, windowMs: 15 * 60 * 1000, keyPrefix: 'submit-entry' },
    session.user.id,
  )
  if (limited) return limited

  try {
    const body = await request.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing entry ID' }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // The main document, not the latest version: it says whether the record is
    // live. A draft an editor saved on top of a published record must not make
    // the owner's next edit take it offline.
    const existing = await payload.findByID({
      collection: 'entries',
      id,
      draft: false,
    })
    if (!existing || existing.owner !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const data = pickAllowedFields(body, ENTRY_EDIT_FIELDS)

    // Only the first publication needs moderation: once an entry has been
    // approved, its owner's edits go live without another review.
    const status = existing._status === 'published' ? 'published' : 'draft'

    await payload.update({
      collection: 'entries',
      id,
      data: {
        ...data,
        _status: status,
      } as Partial<Entry>,
    })
    return NextResponse.json({ success: true, status })
  } catch (error) {
    const invalid = validationErrorResponse(error)
    if (invalid) return invalid
    console.error('Entry update failed:', error)
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}
