import type { News } from '@/payload-types'
import { toExternalHref } from '@/lib/external-url'
import { extractImageUrl } from '@/lib/format'

export interface NewsSource {
  name: string
  url: string
}

type LexicalNode = {
  type?: string
  text?: string
  children?: LexicalNode[]
  fields?: { url?: string }
  url?: string
}

type NewsBody = News['body']

function textOf(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text
  return (node.children ?? []).map(textOf).join('')
}

function firstLink(node: LexicalNode): LexicalNode | null {
  if (node.type === 'link' || node.type === 'autolink') return node
  for (const child of node.children ?? []) {
    const found = firstLink(child)
    if (found) return found
  }
  return null
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/**
 * The article's source and the body to render.
 *
 * Uses the structured `source` field when an editor filled it. Older articles
 * end their body with a "Fuente: <link>" paragraph instead; that paragraph is
 * read as the source and dropped from the returned body so it is not shown
 * twice.
 */
export function getNewsSource(article: Pick<News, 'source' | 'body'>): {
  source: NewsSource | null
  body: NewsBody
} {
  const url = toExternalHref(article.source?.url)
  if (url) {
    return {
      source: { name: article.source?.name?.trim() || hostname(url), url },
      body: article.body,
    }
  }

  const children = (article.body?.root?.children ?? []) as LexicalNode[]
  // Only the closing paragraph counts: a "Fuente:" line mid-article (e.g. a
  // chart credit) stays part of the body.
  let i = children.length - 1
  while (i >= 0 && textOf(children[i]).trim() === '') i--
  const node = i >= 0 ? children[i] : null
  if (node && /^\s*fuente\s*:/i.test(textOf(node))) {
    const link = firstLink(node)
    const linkUrl = toExternalHref(link?.fields?.url ?? link?.url)
    if (!link || !linkUrl) return { source: null, body: article.body }
    const name = textOf(link).trim() || hostname(linkUrl)
    const remaining = children.filter((_, index) => index !== i)
    return {
      source: { name, url: linkUrl },
      body: {
        ...article.body,
        root: { ...article.body.root, children: remaining },
      } as NewsBody,
    }
  }

  return { source: null, body: article.body }
}

const normalize = (value: string | null | undefined) =>
  (value ?? '').replace(/\s+/g, ' ').trim().replace(/\.$/, '')

/**
 * Drops a leading body paragraph that only repeats the excerpt (the detail
 * page already shows the excerpt as its intro). `hasContent` is false when
 * nothing else is left, so the page can skip the body card.
 */
export function withoutExcerptLead(
  body: NewsBody,
  excerpt: string | null | undefined,
): { body: NewsBody; hasContent: boolean } {
  // Drafts can be saved without a body (Payload skips `required` on drafts).
  if (!body?.root) return { body, hasContent: false }
  const children = (body.root.children ?? []) as LexicalNode[]
  const lead = normalize(excerpt)
  const remaining =
    lead && children.length > 0 && normalize(textOf(children[0])) === lead
      ? children.slice(1)
      : children
  return {
    body: { ...body, root: { ...body.root, children: remaining } } as NewsBody,
    hasContent: remaining.some((node) => normalize(textOf(node)) !== ''),
  }
}

/** A news article as list cards need it (works with API JSON and local API docs). */
export interface NewsCardData {
  id: number | string
  slug: string
  title: string
  excerpt?: string | null
  publishDate: string
  category?: string | null
  coverUrl: string | null
  sourceName: string | null
}

export function toNewsCard(article: News): NewsCardData {
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    publishDate: article.publishDate,
    category: article.category,
    coverUrl: extractImageUrl(article.coverImage),
    sourceName: getNewsSource(article).source?.name ?? null,
  }
}

export function getNewsPath(slug: string) {
  return `/noticias/${slug}`
}
