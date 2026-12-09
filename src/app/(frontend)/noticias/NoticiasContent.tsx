'use client'

import { useEffect, useMemo, useState } from 'react'
import { Newspaper, SearchX } from 'lucide-react'
import { usePaginatedData } from '@/hooks/usePaginatedData'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { NewsCard } from '@/components/news/NewsCard'
import { newsCategoryIcon } from '@/components/news/NewsCategoryBadge'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { NEWS_CATEGORIES, isNewsCategory } from '@/lib/news-categories'
import type { NewsCardData } from '@/lib/news'
import { captureNewsCategoryFiltered } from '@/lib/analytics'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 13 // lead story + four rows of three

function readCategoryFromUrl() {
  const value = new URLSearchParams(window.location.search).get('categoria')
  return isNewsCategory(value) ? value : ''
}

function CardSkeleton({ featured = false }: { featured?: boolean }) {
  if (featured) {
    return (
      <div className="animate-pulse rounded-2xl border border-border bg-card p-5 md:p-10">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-elevated" />
          <div className="h-4 w-40 rounded-md bg-elevated" />
        </div>
        <div className="mt-8 h-9 w-11/12 max-w-3xl rounded-md bg-elevated" />
        <div className="mt-3 h-9 w-2/3 max-w-2xl rounded-md bg-elevated" />
        <div className="mt-5 h-4 w-full max-w-2xl rounded-md bg-elevated" />
        <div className="mt-2 h-4 w-1/2 max-w-xl rounded-md bg-elevated" />
        <div className="mt-8 h-px bg-border" />
        <div className="mt-5 h-3 w-40 rounded-md bg-elevated" />
      </div>
    )
  }
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div className="size-10 rounded-xl bg-elevated" />
        <div className="h-4 w-20 rounded-md bg-elevated" />
      </div>
      <div className="mt-4 h-5 w-11/12 rounded-md bg-elevated" />
      <div className="mt-2 h-5 w-2/3 rounded-md bg-elevated" />
      <div className="mt-3 h-3.5 w-full rounded-md bg-elevated" />
      <div className="mt-6 h-3 w-1/2 rounded-md bg-elevated" />
    </div>
  )
}

export default function NoticiasContent({
  counts,
  total,
}: {
  counts: Record<string, number>
  total: number
}) {
  const [category, setCategory] = useState('')

  // Read after mount so the server render and the first client render match.
  useEffect(() => {
    queueMicrotask(() => setCategory(readCategoryFromUrl()))
  }, [])

  const params = useMemo(
    (): Record<string, string> => (category ? { category } : {}),
    [category],
  )
  const { data, loading, setPage } = usePaginatedData<NewsCardData>({
    endpoint: '/api/directory/news',
    params,
    pageSize: PAGE_SIZE,
    scrollTargetId: 'noticias-lista',
  })

  const selectCategory = (value: string) => {
    if (value !== category) captureNewsCategoryFiltered(value || 'all')
    setCategory(value)
    const url = new URL(window.location.href)
    url.searchParams.delete('page')
    if (value) url.searchParams.set('categoria', value)
    else url.searchParams.delete('categoria')
    window.history.replaceState({}, '', url.pathname + url.search)
  }

  const chips = [
    {
      value: '',
      label: 'Todas',
      count: total,
      Icon: Newspaper,
      iconClass: 'text-muted',
    },
    ...NEWS_CATEGORIES.filter((c) => counts[c.value]).map((c) => ({
      value: c.value as string,
      label: c.label as string,
      count: counts[c.value] ?? 0,
      Icon: newsCategoryIcon(c.value),
      iconClass: 'text-muted',
    })),
  ]

  const docs = data?.docs ?? []
  const lead = data?.page === 1 ? docs[0] : undefined
  const rest = lead ? docs.slice(1) : docs

  return (
    <div id="noticias-lista" className="scroll-mt-24 space-y-6">
      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="flex flex-wrap gap-2"
      >
        {chips.map(({ value, label, count, Icon, iconClass }) => {
          const active = category === value
          return (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => selectCategory(value)}
              className={cn(
                'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                active
                  ? 'border-transparent bg-primary text-background'
                  : 'border-border bg-card text-secondary hover:bg-elevated hover:text-primary',
              )}
            >
              <Icon
                className={cn('size-3.5', !active && iconClass)}
                aria-hidden="true"
              />
              {label}
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  active ? 'opacity-70' : 'text-muted',
                )}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          <CardSkeleton featured />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : docs.length === 0 ? (
        <EmptyState icon={SearchX} title="No hay noticias en esta categoría" />
      ) : (
        <div className="space-y-3">
          {lead && <NewsCard article={lead} featured />}
          {rest.length > 0 && (
            <Stagger
              key={`${category}-${data?.page ?? 1}`}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {rest.map((article) => (
                <StaggerItem key={article.id} className="min-w-0">
                  <NewsCard article={article} />
                </StaggerItem>
              ))}
            </Stagger>
          )}
          {data && (
            <Pagination
              currentPage={data.page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  )
}
