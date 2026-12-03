'use client'

import Link from 'next/link'
import { ArrowRight, Briefcase } from 'lucide-react'
import { usePaginatedData } from '@/hooks/usePaginatedData'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { LogoTile } from '@/components/entries/LogoTile'
import { JobCardSkeleton } from '@/components/entries/JobCardSkeleton'
import { getCityName, JOB_TYPE_LABELS, MODALITY_LABELS } from '@/config'
import { flattenArray } from '@/lib/utils'
import type { Job } from '@/payload-types'
import { JOB_TYPE_TONE, jobCompany } from './job-style'

const PAGE_SIZE = 12

/** Schedule-style row: logo tile, title, company, mono meta, type badge. */
function JobRow({ job }: { job: Job }) {
  const tags = flattenArray(job.tags as Array<{ tag: string }>, 'tag')
  const company = jobCompany(job)
  const typeLabel = JOB_TYPE_LABELS[job.type as string] || job.type
  const meta = [
    MODALITY_LABELS[job.modality as string] || job.modality,
    job.city ? getCityName(job.city as string) : null,
    typeLabel,
  ].filter(Boolean)

  return (
    <Link
      href={`/empleos/${job.slug}`}
      className="group flex items-start gap-4 px-4 py-4 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:items-center md:px-5"
    >
      <LogoTile
        logoUrl={company?.logoUrl}
        name={company?.name ?? (job.title as string)}
        alt={company?.logoAlt}
        className="size-12"
      />

      <div className="min-w-0 flex-1">
        <h2 className="text-base font-semibold leading-6 tracking-[-0.01em] text-primary sm:truncate">
          {job.title as string}
        </h2>
        {company && (
          <p className="truncate text-sm leading-5 text-secondary">
            {company.name}
          </p>
        )}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 font-mono text-xs lowercase text-muted">
          {meta.map((item, i) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true">·</span>}
              {item}
            </span>
          ))}
        </p>
        {tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.slice(0, 4).map((tag) => (
              <Badge key={tag} tone="neutral">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 sm:hidden">
          <Badge tone={JOB_TYPE_TONE[job.type as string] ?? 'neutral'}>
            {typeLabel}
          </Badge>
          {job.compensation && (
            <span className="font-mono text-xs text-primary">
              {job.compensation as string}
            </span>
          )}
        </div>
      </div>

      <div className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
        <Badge tone={JOB_TYPE_TONE[job.type as string] ?? 'neutral'}>
          {typeLabel}
        </Badge>
        {job.compensation && (
          <span className="max-w-48 truncate font-mono text-xs text-primary">
            {job.compensation as string}
          </span>
        )}
      </div>

      <ArrowRight
        className="mt-1 hidden size-4 shrink-0 text-muted transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-primary md:mt-0 md:block"
        aria-hidden="true"
      />
    </Link>
  )
}

const LIST_CLASS =
  'divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card'

export default function EmpleosContent() {
  const { data, loading, setPage } = usePaginatedData<Job>({
    endpoint: '/api/directory/jobs',
    pageSize: PAGE_SIZE,
    scrollTargetId: 'empleos-lista',
  })

  const docs = data?.docs ?? []

  return (
    <div id="empleos-lista" className="scroll-mt-24">
      <div className="mb-3 flex items-center justify-between gap-3 font-mono text-xs lowercase text-muted">
        <span>vacantes activas</span>
        {data && !loading && data.totalDocs > 0 && (
          <span className="tabular-nums">
            {data.totalDocs} {data.totalDocs === 1 ? 'oferta' : 'ofertas'}
          </span>
        )}
      </div>

      {loading ? (
        <div className={LIST_CLASS} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No hay ofertas de empleo activas" />
      ) : (
        <>
          <ul className={LIST_CLASS}>
            {docs.map((job) => (
              <li key={job.id}>
                <JobRow job={job} />
              </li>
            ))}
          </ul>
          {data && (
            <Pagination
              currentPage={data.page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  )
}
