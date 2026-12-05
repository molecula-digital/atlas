'use client'

import Link from 'next/link'
import { getCityName, ENTRY_TYPE_CONFIG, type AtlasEntryType } from '@/config'
import { ENTRY_TYPE_ICON_CLASS, ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { cn, timeAgo } from '@/lib/utils'
import {
  CheckCircle,
  Clock,
  Pencil,
  FolderKanban,
  AlertTriangle,
  Plus,
} from 'lucide-react'
import { useUserResource } from '@/hooks/useUserResource'
import { EmptyState } from '@/components/ui/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  ModerationNote,
  ResourceList,
  ResourceListSkeleton,
  ResourceRow,
  RowIcon,
  StatGrid,
} from './ResourceList'

interface Entry {
  id: string
  name: string
  entryType: AtlasEntryType
  city: string
  slug: string
  _status: 'draft' | 'published'
  moderationNote?: string
  updatedAt: string
}

export function MyEntries() {
  const {
    data: entries,
    loading,
    error,
  } = useUserResource<Entry>('/api/user/entries')

  if (loading) {
    return <ResourceListSkeleton />
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="No pudimos cargar tus registros"
        subtitle={error}
      />
    )
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No tienes registros"
        subtitle="Agrega tu primer registro al directorio: un proyecto, comunidad, startup o perfil."
        className="rounded-2xl border border-dashed border-border bg-card py-14"
        action={
          <Link
            href="/dashboard/entries/new"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            <Plus className="size-4" aria-hidden="true" />
            Agregar nuevo registro
          </Link>
        }
      />
    )
  }

  const publishedCount = entries.filter((e) => e._status === 'published').length
  const pendingCount = entries.filter((e) => e._status === 'draft').length

  return (
    <div className="space-y-4">
      <StatGrid
        items={[
          { label: 'total', value: entries.length },
          { label: 'publicados', value: publishedCount, highlight: true },
          { label: 'pendientes', value: pendingCount },
        ]}
      />

      <ResourceList label="Mis registros">
        {entries.map((entry) => {
          const config = ENTRY_TYPE_CONFIG[entry.entryType]
          const Icon = ENTRY_TYPE_ICON_MAP[config?.icon]
          const entryUrl = `/${config?.slug}/${entry.slug}`
          const published = entry._status === 'published'

          return (
            <ResourceRow
              key={entry.id}
              href={`/dashboard/entries/${entry.id}`}
              linkLabel={`Editar ${entry.name}`}
              media={
                <RowIcon>
                  {Icon && (
                    <Icon
                      className={cn(
                        'size-5',
                        ENTRY_TYPE_ICON_CLASS[entry.entryType] ?? 'text-muted',
                      )}
                      aria-hidden="true"
                    />
                  )}
                </RowIcon>
              }
              title={entry.name}
              badges={
                <>
                  <EntryBadge entryType={entry.entryType} showIcon={false} />
                  {published ? (
                    <Badge tone="accent">
                      <CheckCircle className="size-3" aria-hidden="true" />
                      Publicado
                    </Badge>
                  ) : (
                    <Badge tone="neutral">
                      <Clock className="size-3" aria-hidden="true" />
                      Pendiente
                    </Badge>
                  )}
                </>
              }
              meta={
                <>
                  {getCityName(entry.city)} · {timeAgo(entry.updatedAt)}
                </>
              }
              note={
                entry.moderationNote && entry._status === 'draft' ? (
                  <ModerationNote>{entry.moderationNote}</ModerationNote>
                ) : undefined
              }
              actions={
                <>
                  <Link
                    href={`/dashboard/entries/${entry.id}`}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'sm',
                    })}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Editar
                  </Link>
                  {published && (
                    <Link
                      href={entryUrl}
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
              }
            />
          )
        })}
      </ResourceList>
    </div>
  )
}
