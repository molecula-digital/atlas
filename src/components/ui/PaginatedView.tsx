'use client'

import { type ReactNode } from 'react'
import { AlertTriangle, SearchX } from 'lucide-react'
import { usePaginatedData } from '@/hooks/usePaginatedData'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

export interface PaginatedSummary {
  /** Matching items across all pages; null until the first response. */
  totalDocs: number | null
  loading: boolean
  /** The latest request failed (results, if any, are the previous ones). */
  error: boolean
}

interface PaginatedViewProps<T> {
  endpoint: string
  params?: Record<string, string>
  renderItem: (item: T) => ReactNode
  renderSkeleton: () => ReactNode
  skeletonCount?: number
  layout?: 'grid' | 'list'
  gridCols?: string
  emptyMessage?: string
  /** Replaces the default empty state (e.g. to offer clearing a search). */
  emptyState?: ReactNode
  /** A row above the results (count, sort); stays mounted while loading. */
  renderSummary?: (summary: PaginatedSummary) => ReactNode
  pageSize?: number
  scrollTargetId?: string
  /** Hold the first request until the params are settled. Default true. */
  enabled?: boolean
}

export function PaginatedView<T extends { id: string | number }>({
  endpoint,
  params,
  renderItem,
  renderSkeleton,
  skeletonCount,
  layout = 'grid',
  gridCols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  emptyMessage = 'No se encontraron resultados.',
  emptyState,
  renderSummary,
  pageSize = 18,
  scrollTargetId,
  enabled = true,
}: PaginatedViewProps<T>) {
  const { data, loading, error, retry, setPage } = usePaginatedData<T>({
    endpoint,
    params,
    pageSize,
    scrollTargetId,
    enabled,
  })

  const effectiveSkeletonCount = skeletonCount ?? pageSize
  const wrapperClass =
    layout === 'grid' ? `grid ${gridCols} gap-3` : 'space-y-3'

  const summary = renderSummary?.({
    totalDocs: data ? data.totalDocs : null,
    loading,
    error: error !== null,
  })

  const errorMessage = error?.rateLimited
    ? 'Demasiadas búsquedas seguidas. Espera un momento e inténtalo de nuevo.'
    : 'No pudimos cargar los resultados. Revisa tu conexión e inténtalo de nuevo.'
  const retryButton = (
    <button
      type="button"
      onClick={retry}
      disabled={loading}
      className={buttonVariants({ variant: 'secondary', size: 'md' })}
    >
      Reintentar
    </button>
  )

  let body: ReactNode
  if (loading && !data) {
    // First load: skeletons in the final layout.
    body = (
      <div className={wrapperClass} aria-hidden="true">
        {Array.from({ length: effectiveSkeletonCount }, (_, i) => (
          <div key={i}>{renderSkeleton()}</div>
        ))}
      </div>
    )
  } else if ((!data || data.docs.length === 0) && error && !loading) {
    // A failure is not "no results": never offer the empty state (or its
    // "clear search" action) for it.
    body = (
      <EmptyState
        icon={AlertTriangle}
        title="No se pudo cargar"
        subtitle={errorMessage}
        action={retryButton}
      />
    )
  } else if (!data || data.docs.length === 0) {
    body = loading ? (
      <div className={wrapperClass} aria-hidden="true">
        {Array.from({ length: Math.min(effectiveSkeletonCount, 6) }, (_, i) => (
          <div key={i}>{renderSkeleton()}</div>
        ))}
      </div>
    ) : (
      (emptyState ?? <EmptyState icon={SearchX} title={emptyMessage} />)
    )
  } else {
    // Later loads keep the current results on screen, dimmed, so filtering
    // and typing a search do not flash the whole grid to skeletons.
    body = (
      <div>
        {error && !loading && (
          <div
            role="alert"
            className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-secondary"
          >
            <span>{errorMessage} Mostramos los resultados anteriores.</span>
            {retryButton}
          </div>
        )}
        <div
          className={cn(
            wrapperClass,
            'transition-opacity duration-200',
            loading && 'pointer-events-none opacity-50',
          )}
        >
          {data.docs.map((item) => (
            <div key={item.id}>{renderItem(item)}</div>
          ))}
        </div>
        <Pagination
          currentPage={data.page}
          totalPages={data.totalPages}
          onPageChange={setPage}
        />
      </div>
    )
  }

  return (
    <div aria-busy={loading || undefined}>
      {summary}
      {body}
    </div>
  )
}
