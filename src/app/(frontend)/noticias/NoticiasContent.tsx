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
import { cn } from '@/lib/utils'

const PAGE_SIZE = 13 // lead story + four rows of three

function readCategoryFromUrl() {
  const value = new URLSearchParams(window.location.search).get('categoria')
  return isNewsCategory(value) ? value : ''
}

function CardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div
      className={cn(
        'flex animate-pulse overflow-hidden rounded-lg border border-border bg-card',
        featured ? 'flex-col md:flex-row' : 'flex-col',
      )}
    >
      <div
        className={cn(
          'bg-elevated',
          featured
            ? 'aspect-[16/9] md:aspect-auto md:w-[46%]'
            : 'aspect-[16/9]',
        )}
      />
      <div className="flex-1 space-y-3 p-4">
        <div className="h-4 w-32 rounded bg-elevated" />
        <div className="h-5 w-4/5 rounded bg-elevated" />
        <div className="h-3 w-full rounded bg-elevated" />
        <div className="h-3 w-2/3 rounded bg-elevated" />
      </div>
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
  const { data, loading, page, setPage } = usePaginatedData<NewsCardData>({
    endpoint: '/api/directory/news',
    params,
    pageSize: PAGE_SIZE,
    scrollTargetId: 'noticias-lista',
  })

  const selectCategory = (value: string) => {
    setCategory(value)
    const url = new URL(window.location.href)
    url.searchParams.delete('page')
    if (value) url.searchParams.set('categoria', value)
    else url.searchParams.delete('categoria')
    window.history.replaceState({}, '', url.pathname + url.search)
  }

  const chips = [
    { value: '', label: 'Todas', count: total, Icon: Newspaper },
    ...NEWS_CATEGORIES.filter((c) => counts[c.value]).map((c) => ({
      value: c.value as string,
      label: c.label as string,
      count: counts[c.value] ?? 0,
      Icon: newsCategoryIcon(c.value),
    })),
  ]

  const docs = data?.docs ?? []
  const lead = page === 1 ? docs[0] : undefined
  const rest = lead ? docs.slice(1) : docs

  return (
    <div id="noticias-lista" className="scroll-mt-24 space-y-6">
      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="flex flex-wrap gap-2"
      >
        {chips.map(({ value, label, count, Icon }) => {
          const active = category === value
          return (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => selectCategory(value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                active
                  ? 'border-accent bg-accent text-accent-foreground'
                  : 'border-border bg-card text-secondary hover:border-accent/50 hover:text-primary',
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {label}
              <span className="tabular-nums opacity-70">{count}</span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          {page === 1 && <CardSkeleton featured />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : docs.length === 0 ? (
        <EmptyState icon={SearchX} title="No hay noticias en esta categoría." />
      ) : (
        <div className="space-y-4">
          {lead && <NewsCard article={lead} featured />}
          {rest.length > 0 && (
            <Stagger
              key={`${category}-${page}`}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
