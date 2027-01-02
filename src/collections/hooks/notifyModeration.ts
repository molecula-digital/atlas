import type { CollectionAfterChangeHook, Payload } from 'payload'
import {
  ENTRY_TYPE_CONFIG,
  JOB_TYPE_LABELS,
  MODALITY_LABELS,
  SITE_URL,
  getCityName,
} from '../../config'
import type { Entry, Job } from '../../payload-types'

interface Submission {
  kind: string
  title: string
  details: [label: string, value: string][]
  submitterId: string
}

function describe(collection: string, doc: unknown): Submission | null {
  if (collection === 'entries') {
    const entry = doc as Entry
    if (!entry.owner) return null
    return {
      kind: 'registro',
      title: entry.name,
      details: [
        ['Tipo', ENTRY_TYPE_CONFIG[entry.entryType]?.label ?? entry.entryType],
        ['Ciudad', getCityName(entry.city)],
      ],
      submitterId: entry.owner,
    }
  }
  if (collection === 'jobs') {
    const job = doc as Job
    if (!job.postedBy) return null
    return {
      kind: 'empleo',
      title: job.title,
      details: [
        ['Tipo', JOB_TYPE_LABELS[job.type] ?? job.type],
        ['Modalidad', MODALITY_LABELS[job.modality] ?? job.modality],
      ],
      submitterId: job.postedBy,
    }
  }
  return null
}

/** Name and email of the site user who submitted, from the better-auth table. */
async function findSubmitter(id: string): Promise<string> {
  const [{ eq }, { db }, { user }] = await Promise.all([
    import('drizzle-orm'),
    import('../../db'),
    import('../../db/schema/auth'),
  ])
  const [row] = await db
    .select({ name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, id))
    .limit(1)
  return row ? `${row.name} <${row.email}>` : id
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** CMS users who can approve submissions: admins and editors. */
async function findModerators(payload: Payload): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'users',
    where: { role: { in: ['admin', 'editor'] } },
    depth: 0,
    limit: 100,
    pagination: false,
  })
  return docs.map((moderator) => moderator.email).filter(Boolean)
}

async function sendNotice(
  payload: Payload,
  collection: string,
  id: number | string,
  submission: Submission,
) {
  const to = await findModerators(payload)
  if (to.length === 0) return

  const adminUrl = `${SITE_URL}/admin/collections/${collection}/${id}`
  const rows: [string, string][] = [
    ...submission.details,
    ['Enviado por', await findSubmitter(submission.submitterId)],
  ]

  await payload.sendEmail({
    to,
    subject: `Nuevo ${submission.kind} por revisar: ${submission.title}`,
    text: [
      `Alguien envió un nuevo ${submission.kind} y está esperando aprobación.`,
      '',
      submission.title,
      ...rows.map(([label, value]) => `${label}: ${value}`),
      '',
      `Revísalo en ${adminUrl}`,
    ].join('\n'),
    html: `<p>Alguien envió un nuevo ${submission.kind} y está esperando aprobación.</p>
<p><strong>${escapeHtml(submission.title)}</strong></p>
<ul>${rows
      .map(
        ([label, value]) =>
          `<li>${escapeHtml(label)}: ${escapeHtml(String(value))}</li>`,
      )
      .join('')}</ul>
<p><a href="${escapeHtml(adminUrl)}">Revisar en el CMS</a></p>`,
  })
}

/**
 * Emails the moderators when a site user submits a new entry or job, so it can
 * be approved quickly. Only records created by site users count: they carry an
 * owner (`owner` / `postedBy`) and start as drafts. Records editors create in
 * the admin, seeds and imports have neither, so they send nothing.
 *
 * Recipients are the CMS users with the admin or editor role. The email is sent
 * in the background: a mail failure is logged and never fails the submission.
 */
export const notifyModeration: CollectionAfterChangeHook = ({
  collection,
  doc,
  operation,
  req,
}) => {
  if (operation !== 'create' || doc._status === 'published') return doc

  const submission = describe(collection.slug, doc)
  if (!submission) return doc

  void sendNotice(req.payload, collection.slug, doc.id, submission).catch(
    (error: unknown) => {
      req.payload.logger.error({
        err: error,
        msg: `Moderation email failed for ${collection.slug} ${doc.id}`,
      })
    },
  )

  return doc
}
