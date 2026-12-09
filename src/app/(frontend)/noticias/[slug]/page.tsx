import type { Metadata } from 'next'
import { ExternalLink, Newspaper } from 'lucide-react'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { shiftedHeadings } from '@/lib/rich-text'
import {
  getNewsBySlug,
  getPayloadClient,
  getPublishedNews,
} from '@/lib/payload'
import { Badge } from '@/components/ui/Badge'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { buttonVariants } from '@/components/ui/button-variants'
import ShareButton from '@/components/ui/ShareButton'
import { NewsCard } from '@/components/news/NewsCard'
import { NewsSourceLink } from '@/components/news/NewsSourceLink'
import { NewsCover } from '@/components/news/NewsCover'
import { NewsCategoryBadge } from '@/components/news/NewsCategoryBadge'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import {
  getNewsPath,
  getNewsSource,
  toNewsCard,
  withoutExcerptLead,
} from '@/lib/news'
import { newsCategoryLabel } from '@/lib/news-categories'
import type { News } from '@/payload-types'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { SITE_URL } from '@/config'
import { formatDateEs, extractImageUrl } from '@/lib/format'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { cn, safeJsonLd } from '@/lib/utils'
import { LivePreviewRefresh } from '@/components/payload/LivePreviewRefresh'
import { safeStaticParams } from '@/lib/static-params'

export const revalidate = 3600

export async function generateStaticParams() {
  return safeStaticParams(async () => {
    const result = await getPublishedNews()
    return result.docs.map((article) => ({ slug: article.slug as string }))
  })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const article = await getNewsBySlug(slug, isDraftMode)
  if (!article) return { title: 'Not Found' }
  const canonical = `${SITE_URL}/noticias/${article.slug}`
  const coverUrl = extractImageUrl(article.coverImage)
  return {
    title: article.title as string,
    description: (article.excerpt as string) || undefined,
    alternates: { canonical },
    openGraph: {
      title: article.title as string,
      description: (article.excerpt as string) || undefined,
      url: canonical,
      ...(coverUrl ? { images: [{ url: coverUrl }] } : {}),
    },
    twitter: { card: 'summary_large_image' },
    ...(isDraftMode ? { robots: { index: false, follow: false } } : {}),
  }
}

/** Mono lowercase label over an aside block. */
function AsideTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 font-mono text-xs lowercase text-muted">{children}</h2>
  )
}

/** One hairline row of the details list: mono label left, value right. */
function DetailRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <dt className="shrink-0 font-mono text-xs lowercase leading-5 text-muted">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-right text-sm leading-5 text-primary">
        {children}
      </dd>
    </div>
  )
}

/** Up to three other articles: same category first, then the most recent. */
async function getMoreNews(article: News) {
  const payload = await getPayloadClient()
  const base = {
    collection: 'news' as const,
    sort: '-publishDate',
    limit: 3,
    depth: 1,
  }
  const sameCategory = article.category
    ? (
        await payload.find({
          ...base,
          where: {
            _status: { equals: 'published' },
            category: { equals: article.category },
            id: { not_equals: article.id },
          },
        })
      ).docs
    : []
  if (sameCategory.length >= 3) return sameCategory
  const seen = [article.id, ...sameCategory.map((doc) => doc.id)]
  const latest = (
    await payload.find({
      ...base,
      limit: 3 - sameCategory.length,
      where: { _status: { equals: 'published' }, id: { not_in: seen } },
    })
  ).docs
  return [...sameCategory, ...latest]
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const article = await getNewsBySlug(slug, isDraftMode)
  if (!article) notFound()

  const coverUrl = extractImageUrl(article.coverImage)
  const authorName =
    (article.author as { displayName?: string; email: string } | null)
      ?.displayName || (article.author as { email: string } | null)?.email
  const { source, body: bodyWithoutSource } = getNewsSource(article)
  const { body, hasContent } = withoutExcerptLead(
    bodyWithoutSource,
    article.excerpt,
  )
  const categoryLabel = newsCategoryLabel(article.category)
  const tags = (article.tags ?? []).map((t) => t.tag).filter(Boolean)
  const more = (await getMoreNews(article)).map(toNewsCard)
  const url = `${SITE_URL}${getNewsPath(article.slug)}`

  return (
    <article>
      {isDraftMode && <LivePreviewRefresh />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description: article.excerpt || undefined,
            datePublished: article.publishDate,
            author: authorName
              ? { '@type': 'Person', name: authorName }
              : undefined,
            image: coverUrl || undefined,
            url,
            articleSection: categoryLabel || undefined,
            isBasedOn: source?.url,
            publisher: {
              '@type': 'Organization',
              name: 'Tech Atlas',
              logo: {
                '@type': 'ImageObject',
                url: `${SITE_URL}/atlas-light-bg.png`,
              },
            },
          }),
        }}
      />
      <Breadcrumb
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Noticias', href: '/noticias' },
          { label: article.title as string },
        ]}
        className="mb-8"
      />

      <Reveal>
        <header className="rounded-2xl border border-border bg-card p-5 md:p-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <NewsCategoryBadge category={article.category} />
            <p className="flex flex-wrap items-center gap-x-1.5 font-mono text-xs lowercase text-muted">
              <time dateTime={article.publishDate}>
                {formatDateEs(article.publishDate as string)}
              </time>
              {source && (
                <>
                  <span aria-hidden="true">·</span>
                  <NewsSourceLink
                    category={article.category}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-sm underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {source.name}
                  </NewsSourceLink>
                </>
              )}
            </p>
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] break-words text-primary md:text-5xl">
            {article.title as string}
          </h1>
          {article.excerpt && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
              {article.excerpt as string}
            </p>
          )}
          {source && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <NewsSourceLink
                category={article.category}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: hasContent ? 'secondary' : 'accent',
                  size: 'lg',
                  className: 'max-w-full',
                })}
              >
                <span className="truncate">
                  Leer nota completa en {source.name}
                </span>
                <ArrowChip external />
              </NewsSourceLink>
            </div>
          )}
        </header>
      </Reveal>

      {coverUrl && (
        <Reveal delay={0.04} className="mt-10">
          <NewsCover
            coverUrl={coverUrl}
            title={article.title}
            category={article.category}
            priority
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="h-40 rounded-2xl border border-border md:h-52"
          />
        </Reveal>
      )}

      <div
        className={cn(
          'mt-10 grid gap-10 lg:mt-12',
          hasContent
            ? 'lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_20rem]'
            : 'max-w-md',
        )}
      >
        {hasContent && (
          <Reveal delay={0.06} className="min-w-0">
            <section
              aria-label="La nota"
              className="rounded-2xl border border-border bg-card p-5 md:p-8"
            >
              <div className="prose max-w-none text-[15px] leading-7 [overflow-wrap:anywhere] dark:prose-invert prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-primary prose-p:text-secondary prose-a:text-accent prose-a:underline prose-a:decoration-accent/40 prose-a:underline-offset-2 hover:prose-a:decoration-accent prose-strong:text-primary prose-li:text-secondary md:text-base">
                <RichText data={body} converters={shiftedHeadings(1)} />
              </div>
            </section>
          </Reveal>
        )}

        <Reveal
          delay={0.1}
          className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto"
        >
          <aside className="space-y-6">
            <section className="overflow-hidden rounded-2xl border border-border bg-card">
              <h2 className="border-b border-border px-4 py-3 font-mono text-xs lowercase text-muted">
                detalles
              </h2>
              <dl className="divide-y divide-border">
                <DetailRow label="publicada">
                  <time dateTime={article.publishDate}>
                    {formatDateEs(article.publishDate as string)}
                  </time>
                </DetailRow>
                {categoryLabel && (
                  <DetailRow label="categoría">
                    <NewsCategoryBadge category={article.category} />
                  </DetailRow>
                )}
                {source && (
                  <DetailRow label="fuente">
                    <NewsSourceLink
                      category={article.category}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                    >
                      {source.name}
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </NewsSourceLink>
                  </DetailRow>
                )}
                {authorName && (
                  <DetailRow label="autor">{authorName}</DetailRow>
                )}
              </dl>
            </section>

            {tags.length > 0 && (
              <div>
                <AsideTitle>etiquetas</AsideTitle>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag} tone="neutral">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div>
              <AsideTitle>acciones</AsideTitle>
              <div className="flex flex-wrap gap-2">
                {source && (
                  <NewsSourceLink
                    category={article.category}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'md',
                    })}
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Leer nota original
                  </NewsSourceLink>
                )}
                <ShareButton
                  title={`${article.title} | Tech Atlas`}
                  url={url}
                  size="md"
                  className={buttonVariants({ variant: 'outline', size: 'md' })}
                  contentType="news"
                  contentId={article.slug}
                />
              </div>
            </div>
          </aside>
        </Reveal>
      </div>

      <Reveal>
        <WhatsAppCta
          className="mt-14 md:mt-20"
          surface={WHATSAPP_SURFACE.newsDetail}
          titleId="whatsapp-cta-title"
        />
      </Reveal>

      {more.length > 0 && (
        <section aria-labelledby="mas-noticias" className="mt-14 md:mt-20">
          <SectionHeader
            id="mas-noticias"
            icon={Newspaper}
            title="Más noticias"
            href="/noticias"
            linkLabel="Ver todas"
          />
          <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <StaggerItem key={item.id} className="min-w-0">
                <NewsCard article={item} titleAs="h3" surface="related" />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </article>
  )
}
