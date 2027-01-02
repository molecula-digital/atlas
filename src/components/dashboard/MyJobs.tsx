'use client'

import Link from 'next/link'
import { getCityName, JOB_TYPE_LABELS, MODALITY_LABELS } from '@/config'
import { timeAgo, expirationLabel } from '@/lib/utils'
import {
  Clock,
  CheckCircle,
  Briefcase,
  Pencil,
  AlertTriangle,
  Plus,
} from 'lucide-react'
import { useUserResource } from '@/hooks/useUserResource'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  ModerationNote,
  ResourceList,
  ResourceListSkeleton,
  ResourceRow,
  RowIcon,
  StatGrid,
} from './ResourceList'

interface Job {
  id: string
  title: string
  type: string
  modality: string
  city?: string
  slug: string
  _status: 'draft' | 'published'
  moderationNote?: string
  expiresAt: string
  updatedAt: string
}

export function MyJobs() {
  const { data: jobs, loading, error } = useUserResource<Job>('/api/user/jobs')

  if (loading) {
    return <ResourceListSkeleton />
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="No pudimos cargar tus empleos"
        subtitle={error}
      />
    )
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No has publicado empleos"
        subtitle="Publica tu primera vacante y compártela con la comunidad tech de Sinaloa."
        className="rounded-2xl border border-dashed border-border bg-card py-14"
        action={
          <Link
            href="/dashboard/jobs/new"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Publicar nuevo empleo
          </Link>
        }
      />
    )
  }

  const activeCount = jobs.filter(
    (j) => j._status === 'published' && new Date(j.expiresAt) >= new Date(),
  ).length
  const expiredCount = jobs.filter(
    (j) => j._status === 'published' && new Date(j.expiresAt) < new Date(),
  ).length
  const pendingCount = jobs.filter((j) => j._status === 'draft').length

  return (
    <div className="space-y-4">
      <StatGrid
        items={[
          { label: 'activos', value: activeCount, highlight: true },
          { label: 'pendientes', value: pendingCount },
          { label: 'expirados', value: expiredCount },
        ]}
      />

      <ResourceList label="Mis empleos">
        {jobs.map((job) => {
          const isExpired = new Date(job.expiresAt) < new Date()
          const published = job._status === 'published'
          return (
            <ResourceRow
              key={job.id}
              dimmed={isExpired}
              media={
                <RowIcon>
                  <Briefcase
                    className="size-5 text-secondary"
                    aria-hidden="true"
                  />
                </RowIcon>
              }
              title={job.title}
              badges={
                published && !isExpired ? (
                  <Badge tone="accent">
                    <CheckCircle className="size-3" aria-hidden="true" />
                    Activo
                  </Badge>
                ) : published && isExpired ? (
                  <Badge tone="neutral">
                    <Clock className="size-3" aria-hidden="true" />
                    Expirado
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    <Clock className="size-3" aria-hidden="true" />
                    Pendiente
                  </Badge>
                )
              }
              meta={
                <>
                  {JOB_TYPE_LABELS[job.type] || job.type}
                  {job.modality &&
                    ` · ${MODALITY_LABELS[job.modality] || job.modality}`}
                  {job.city && ` · ${getCityName(job.city)}`}
                  <span className="block sm:inline">
                    <span className="hidden sm:inline"> · </span>
                    {expirationLabel(job.expiresAt)}
                    {job.updatedAt ? ` · ${timeAgo(job.updatedAt)}` : ''}
                  </span>
                </>
              }
              note={
                job.moderationNote && job._status === 'draft' ? (
                  <ModerationNote>{job.moderationNote}</ModerationNote>
                ) : undefined
              }
              actions={
                job._status === 'draft' || (published && !isExpired) ? (
                  <>
                    {(job._status === 'draft' || !isExpired) && (
                      <Link
                        href={`/dashboard/jobs/${job.id}/edit`}
                        className={buttonVariants({
                          variant: 'outline',
                          size: 'sm',
                        })}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Editar
                      </Link>
                    )}
                    {published && !isExpired && (
                      <Link
                        href={`/empleos/${job.slug}`}
                        className={buttonVariants({
                          variant: 'secondary',
                          size: 'sm',
                        })}
                      >
                        Ver
                        <ArrowChip className="size-5" />
                      </Link>
                    )}
                  </>
                ) : undefined
              }
            />
          )
        })}
      </ResourceList>
    </div>
  )
}
