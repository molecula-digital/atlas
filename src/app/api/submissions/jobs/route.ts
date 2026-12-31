import { NextResponse, type NextRequest } from 'next/server'
import { getServerSession } from '@/lib/auth'
import { validationErrorResponse } from '@/lib/api-route'
import { getPayloadClient } from '@/lib/payload'
import { pickAllowedFields } from '@/lib/pick-allowed-fields'
import { withRateLimit } from '@/lib/rate-limit'
import type { Job } from '@/payload-types'

type JobSubmissionData = Partial<Job> & { postedBy: string; _status: 'draft' }

/** Allowlisted fields that callers may set on job submissions */
const JOB_ALLOWED_FIELDS = [
  'title',
  'slug',
  'description',
  'type',
  'modality',
  'city',
  'compensation',
  'tags',
  'contactUrl',
  'entry',
  'expiresAt',
] as const

/**
 * Fields editable via PATCH. Excludes slug and expiresAt, and the linked
 * company (`entry`): edits to a published job go live without review, so the
 * poster cannot attach it to someone else's company page.
 */
const JOB_EDIT_FIELDS = [
  'title',
  'description',
  'type',
  'modality',
  'city',
  'compensation',
  'tags',
  'contactUrl',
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

    // A missing id makes findByID throw; that is a 404, not a server error.
    let job
    try {
      job = await payload.findByID({ collection: 'jobs', id, draft: true })
    } catch {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (!job || job.postedBy !== session.user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json(job)
  } catch (error) {
    console.error('Job fetch failed:', error)
    return NextResponse.json({ error: 'Failed to fetch job' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const limited = withRateLimit(
    request,
    { limit: 10, windowMs: 15 * 60 * 1000, keyPrefix: 'submit-job' },
    session.user.id,
  )
  if (limited) return limited

  try {
    const body = await request.json()

    if (!body.title || !body.type || !body.modality || !body.contactUrl) {
      return NextResponse.json(
        { error: 'Missing required fields: title, type, modality, contactUrl' },
        { status: 400 },
      )
    }

    const payload = await getPayloadClient()
    const data = pickAllowedFields(body, JOB_ALLOWED_FIELDS)

    const job = await payload.create({
      collection: 'jobs',
      draft: true,
      data: {
        ...data,
        postedBy: session.user.id,
        _status: 'draft',
      } as JobSubmissionData,
    })
    return NextResponse.json({ success: true, id: job.id })
  } catch (error) {
    console.error('Job submission failed:', error)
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
    { limit: 10, windowMs: 15 * 60 * 1000, keyPrefix: 'submit-job' },
    session.user.id,
  )
  if (limited) return limited

  try {
    const body = await request.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing job ID' }, { status: 400 })
    }

    const payload = await getPayloadClient()

    // The main document, not the latest version: it says whether the record is
    // live. A draft an editor saved on top of a published record must not make
    // the owner's next edit take it offline.
    const existing = await payload.findByID({
      collection: 'jobs',
      id,
      draft: false,
    })
    if (!existing || existing.postedBy !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const data = pickAllowedFields(body, JOB_EDIT_FIELDS)

    // Only the first publication needs moderation: once a job has been
    // approved, its poster's edits go live without another review.
    const status = existing._status === 'published' ? 'published' : 'draft'

    await payload.update({
      collection: 'jobs',
      id,
      data: {
        ...data,
        _status: status,
      } as Partial<Job>,
    })
    return NextResponse.json({ success: true, status })
  } catch (error) {
    const invalid = validationErrorResponse(error)
    if (invalid) return invalid
    console.error('Job update failed:', error)
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }
}
