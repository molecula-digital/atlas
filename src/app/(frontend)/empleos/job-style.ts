import type { BadgeTone } from '@/components/ui/Badge'
import type { Entry, Job } from '@/payload-types'
import { toPublicMediaUrl } from '@/lib/media-url'

/** Badge tone per job type; color stays on badges, rows stay neutral. */
export const JOB_TYPE_TONE: Record<string, BadgeTone> = {
  'full-time': 'accent',
  'part-time': 'sky',
  contract: 'violet',
  freelance: 'amber',
  volunteer: 'rose',
}

/** The publishing organization, when the job is linked to an entry. */
export function jobCompany(job: Pick<Job, 'entry'>) {
  const entry =
    job.entry && typeof job.entry === 'object' ? (job.entry as Entry) : null
  if (!entry) return null
  const logo = entry.logo && typeof entry.logo === 'object' ? entry.logo : null
  return {
    name: entry.name,
    slug: entry.slug,
    entryType: entry.entryType,
    logoUrl: logo?.url ? toPublicMediaUrl(logo.url) : null,
    logoAlt: logo?.alt ?? undefined,
  }
}
