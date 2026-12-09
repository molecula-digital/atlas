import { cn } from '@/lib/utils'
import type { NewsSurface } from '@/lib/analytics-events'
import { getNewsPath, type NewsCardData } from '@/lib/news'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import { NewsCategoryBadge, NewsCategoryIconTile } from './NewsCategoryBadge'
import { NewsCover } from './NewsCover'
import { NewsCardLink } from './NewsCardLink'
import { formatNewsDate } from './format'

const CARD_CLASS =
  'group flex h-full min-w-0 rounded-2xl border border-border bg-card p-3 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

/** The card is the link, so its "Leer noticia" pill is decoration only. */
const PILL_CLASS = buttonVariants({
  variant: 'primary',
  size: 'md',
  className: 'group-hover:bg-primary/85',
})

/** Mono "22 nov 2026 · fuente" line. */
function NewsMeta({ article }: { article: NewsCardData }) {
  return (
    <p className="flex min-w-0 items-center gap-1.5 font-mono text-xs lowercase text-muted">
      <time dateTime={article.publishDate} className="shrink-0">
        {formatNewsDate(article.publishDate)}
      </time>
      {article.sourceName && (
        <>
          <span aria-hidden="true">·</span>
          <span className="truncate">{article.sourceName}</span>
        </>
      )}
    </p>
  )
}

/**
 * News list card. The default stacks an inset cover (when there is one),
 * the category, the title, a short excerpt and a mono date · source line.
 * `featured` is the lead story: cover beside a large headline on md and up.
 */
export function NewsCard({
  article,
  featured = false,
  titleAs: Title = 'h2',
  surface = 'list',
  className,
}: {
  article: NewsCardData
  featured?: boolean
  titleAs?: 'h2' | 'h3'
  /** Where the card is shown, for analytics. */
  surface?: NewsSurface
  className?: string
}) {
  const href = getNewsPath(article.slug)

  if (featured && !article.coverUrl) {
    // Text-led lead story: no empty placeholder panel, the headline carries it.
    return (
      <NewsCardLink
        href={href}
        category={article.category}
        surface={surface}
        className={cn(CARD_CLASS, 'flex-col p-5 md:p-10', className)}
      >
        <div className="flex flex-wrap items-center gap-3">
          <NewsCategoryIconTile category={article.category} />
          <span className="font-mono text-xs lowercase text-muted">
            más reciente
          </span>
          <NewsCategoryBadge category={article.category} />
        </div>
        <h2 className="mt-6 max-w-4xl text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:mt-8 md:text-3xl lg:text-4xl">
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="mt-4 line-clamp-4 max-w-2xl text-[15px] leading-relaxed text-secondary md:text-lg">
            {article.excerpt}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <NewsMeta article={article} />
          <span className={PILL_CLASS} aria-hidden="true">
            Leer noticia
            <ArrowChip />
          </span>
        </div>
      </NewsCardLink>
    )
  }

  if (featured) {
    return (
      <NewsCardLink
        href={href}
        category={article.category}
        surface={surface}
        className={cn(
          CARD_CLASS,
          'flex-col gap-2 md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-0',
          className,
        )}
      >
        <NewsCover
          coverUrl={article.coverUrl}
          title={article.title}
          category={article.category}
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          className="h-28 rounded-xl md:h-52"
        />
        <div className="flex min-w-0 flex-col gap-4 p-3 md:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="font-mono text-xs lowercase text-muted">
              más reciente
            </span>
            <NewsCategoryBadge category={article.category} />
          </div>
          <h2 className="text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-3xl lg:text-4xl">
            {article.title}
          </h2>
          {article.excerpt && (
            <p className="line-clamp-3 text-[15px] leading-relaxed text-secondary md:line-clamp-4 md:text-base">
              {article.excerpt}
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
            <NewsMeta article={article} />
            <span className={PILL_CLASS} aria-hidden="true">
              Leer noticia
              <ArrowChip />
            </span>
          </div>
        </div>
      </NewsCardLink>
    )
  }

  return (
    <NewsCardLink
      href={href}
      category={article.category}
      surface={surface}
      className={cn(CARD_CLASS, 'flex-col', className)}
    >
      {article.coverUrl && (
        <NewsCover
          coverUrl={article.coverUrl}
          title={article.title}
          category={article.category}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
          className="h-28 rounded-xl"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col p-2 pt-3">
        <div className="flex items-start justify-between gap-3">
          {article.coverUrl ? (
            <NewsCategoryBadge category={article.category} />
          ) : (
            <>
              <NewsCategoryIconTile category={article.category} />
              <NewsCategoryBadge
                category={article.category}
                className="mt-0.5"
              />
            </>
          )}
        </div>
        <Title className="mt-3 line-clamp-3 text-base font-semibold leading-snug tracking-[-0.01em] text-primary">
          {article.title}
        </Title>
        {article.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-secondary">
            {article.excerpt}
          </p>
        )}
        <div className="mt-auto pt-4">
          <NewsMeta article={article} />
        </div>
      </div>
    </NewsCardLink>
  )
}
