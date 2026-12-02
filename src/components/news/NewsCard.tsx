import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDateEs } from '@/lib/format'
import { getNewsPath, type NewsCardData } from '@/lib/news'
import { NewsCategoryBadge } from './NewsCategoryBadge'
import { NewsCover } from './NewsCover'

/**
 * News list card. `featured` lays the cover beside the text for the lead
 * story; the default stacks cover, meta, title and excerpt.
 */
export function NewsCard({
  article,
  featured = false,
  className,
}: {
  article: NewsCardData
  featured?: boolean
  className?: string
}) {
  return (
    <Link
      href={getNewsPath(article.slug)}
      className={cn(
        'group flex h-full overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        featured ? 'flex-col md:flex-row' : 'flex-col',
        className,
      )}
    >
      <NewsCover
        coverUrl={article.coverUrl}
        title={article.title}
        category={article.category}
        showLabel={featured}
        sizes={
          featured
            ? '(max-width: 768px) 100vw, 50vw'
            : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
        }
        className={cn(
          'shrink-0 border-border',
          featured
            ? cn(
                'border-b md:w-[46%] md:border-r md:border-b-0',
                article.coverUrl
                  ? 'aspect-[16/9] md:aspect-auto'
                  : 'h-36 md:h-auto',
              )
            : cn('border-b', article.coverUrl ? 'aspect-[16/9]' : 'h-24'),
        )}
      />

      <div
        className={cn(
          'flex flex-1 flex-col gap-2',
          featured ? 'p-5 md:p-8' : 'p-4',
        )}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <NewsCategoryBadge category={article.category} />
          <time
            dateTime={article.publishDate}
            className="font-mono text-2xs text-muted"
          >
            {formatDateEs(article.publishDate)}
          </time>
        </div>

        <h2
          className={cn(
            'font-sans font-semibold text-primary transition-colors group-hover:text-accent',
            featured
              ? 'text-xl leading-snug md:text-2xl'
              : 'line-clamp-3 text-base leading-snug',
          )}
        >
          {article.title}
        </h2>

        {article.excerpt && (
          <p
            className={cn(
              'text-sm leading-relaxed text-secondary',
              featured ? 'line-clamp-4 md:text-base' : 'line-clamp-3',
            )}
          >
            {article.excerpt}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          {article.sourceName ? (
            <span className="truncate font-mono text-2xs text-muted">
              Fuente · {article.sourceName}
            </span>
          ) : (
            <span />
          )}
          <ArrowUpRight
            className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  )
}
