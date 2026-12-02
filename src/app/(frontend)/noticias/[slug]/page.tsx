import type { Metadata } from 'next'
import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  ExternalLink,
  FileText,
  LayoutList,
  Link2,
  Newspaper,
  Tag as TagIcon,
  UserRound,
} from 'lucide-react'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'
import {
  getNewsBySlug,
  getPayloadClient,
  getPublishedNews,
} from '@/lib/payload'
import { Card } from '@/components/ui/Card'
import { buttonVariants } from '@/components/ui/button-variants'
import ShareButton from '@/components/ui/ShareButton'
import { NewsCard } from '@/components/news/NewsCard'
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

/** Card heading for the sidebar cards — same chrome as entry and event detail. */
function SidebarTitle({
  Icon,
  children,
}: {
  Icon: LucideIcon
  children: React.ReactNode
}) {
  return (
    <h2 className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted">
      <Icon className="h-4 w-4 text-accent" />
      {children}
    </h2>
  )
}

function DetailRow({
  label,
  Icon,
  children,
}: {
  label: string
  Icon: LucideIcon
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <span className="flex items-center gap-1.5 text-sm text-muted">
        <Icon className="h-3.5 w-3.5 shrink-0" />
        {label}
      </span>
      <div className="break-words text-sm text-primary">{children}</div>
    </div>
  )
}

const sidebarActionClass = cn(
  'inline-flex h-auto w-full cursor-pointer items-center justify-start gap-2 rounded-md border-transparent bg-transparent px-0 py-1.5',
  'font-sans text-xs font-normal text-secondary shadow-none',
  'hover:border-transparent hover:bg-transparent hover:text-accent',
)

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
                url: `${SITE_URL}/android-chrome-512x512.png`,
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
      />

      {/*
        Mobile order: cover → intro → body → details.
        Desktop: left = cover + details + tags + actions (sticky);
                 right = intro + body. `contents` lets `order-*` reshuffle.
      */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <aside className="contents lg:sticky lg:top-14 lg:block lg:space-y-4">
          <Reveal className="order-1">
            <NewsCover
              coverUrl={coverUrl}
              title={article.title}
              category={article.category}
              priority
              sizes="(max-width: 1024px) 100vw, 20rem"
              className="aspect-[16/9] rounded-lg border border-border lg:aspect-[4/3]"
            />
          </Reveal>

          <Reveal delay={0.1} className="order-4 space-y-4">
            <Card className="p-4">
              <SidebarTitle Icon={LayoutList}>Detalles</SidebarTitle>
              <div className="space-y-4">
                <DetailRow label="Publicada" Icon={CalendarDays}>
                  <time dateTime={article.publishDate} className="font-mono">
                    {formatDateEs(article.publishDate as string)}
                  </time>
                </DetailRow>
                {categoryLabel && (
                  <DetailRow label="Categoría" Icon={Newspaper}>
                    <NewsCategoryBadge category={article.category} />
                  </DetailRow>
                )}
                {source && (
                  <DetailRow label="Fuente" Icon={ExternalLink}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-accent hover:underline"
                    >
                      {source.name}
                    </a>
                  </DetailRow>
                )}
                {authorName && (
                  <DetailRow label="Autor" Icon={UserRound}>
                    {authorName}
                  </DetailRow>
                )}
              </div>
            </Card>

            {tags.length > 0 && (
              <Card className="p-4">
                <SidebarTitle Icon={TagIcon}>Etiquetas</SidebarTitle>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-elevated px-2 py-0.5 font-mono text-xs text-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-4">
              <SidebarTitle Icon={Link2}>Acciones</SidebarTitle>
              <div className="space-y-2">
                {source && (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={sidebarActionClass}
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    Leer nota original
                  </a>
                )}
                <ShareButton
                  title={`${article.title} | Tech Atlas`}
                  url={url}
                  size="md"
                  className={sidebarActionClass}
                  contentType="news"
                  contentId={article.slug}
                />
              </div>
            </Card>
          </Reveal>
        </aside>

        <div className="contents lg:block lg:space-y-6">
          <Reveal delay={0.04} className="order-2 space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <NewsCategoryBadge category={article.category} />
              <time
                dateTime={article.publishDate}
                className="font-mono text-xs text-muted"
              >
                {formatDateEs(article.publishDate as string)}
              </time>
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-primary md:text-4xl">
              {article.title as string}
            </h1>
            {article.excerpt && (
              <p className="max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
                {article.excerpt as string}
              </p>
            )}
            {source && (
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: hasContent ? 'neutral' : 'accent-filled',
                  size: 'lg',
                  className: 'px-4 py-2.5',
                })}
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Leer nota completa en {source.name}
              </a>
            )}
          </Reveal>

          {hasContent && (
            <Reveal delay={0.06} className="order-3">
              <Card as="section">
                <SidebarTitle Icon={FileText}>La nota</SidebarTitle>
                <div className="prose prose-sm max-w-none dark:prose-invert prose-p:text-secondary prose-headings:text-primary prose-a:text-accent md:prose-base">
                  <RichText data={body} />
                </div>
              </Card>
            </Reveal>
          )}
        </div>
      </div>

      <Reveal>
        <WhatsAppCta className="mt-8" surface={WHATSAPP_SURFACE.newsDetail} />
      </Reveal>

      {more.length > 0 && (
        <section aria-labelledby="mas-noticias" className="mt-10">
          <h2
            id="mas-noticias"
            className="mb-4 font-display text-xl font-bold text-primary md:text-2xl"
          >
            Más noticias
          </h2>
          <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((item) => (
              <StaggerItem key={item.id} className="min-w-0">
                <NewsCard article={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </article>
  )
}
