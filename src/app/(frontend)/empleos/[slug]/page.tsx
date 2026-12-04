import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { shiftedHeadings } from '@/lib/rich-text'
import Link from 'next/link'
import { getJobBySlug, getActiveJobs } from '@/lib/payload'
import {
  getCityName,
  JOB_TYPE_LABELS,
  MODALITY_LABELS,
  SITE_URL,
  ENTRY_TYPE_CONFIG,
} from '@/config'
import type { AtlasEntryType } from '@/config'
import { flattenArray, safeJsonLd } from '@/lib/utils'
import { formatDateEs } from '@/lib/format'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { JobApplyLink } from '@/components/entries/JobApplyLink'
import { MapPin, Clock, Briefcase, AlertTriangle, Wallet } from 'lucide-react'
import { LogoTile } from '@/components/entries/LogoTile'
import { contactHref } from '@/lib/external-url'
import { jobCompany } from '../job-style'
import { LivePreviewRefresh } from '@/components/payload/LivePreviewRefresh'
import { safeStaticParams } from '@/lib/static-params'

export const revalidate = 3600

export async function generateStaticParams() {
  return safeStaticParams(async () => {
    const result = await getActiveJobs()
    return result.docs.map((job) => ({ slug: job.slug as string }))
  })
}

function isExpired(expiresAt: string | undefined | null): boolean {
  if (!expiresAt) return false
  return new Date(expiresAt) < new Date()
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const job = await getJobBySlug(slug, isDraftMode)
  if (!job) return { title: 'Not Found' }
  const entryName = (job.entry as { name: string } | null)?.name
  const description = entryName
    ? `${job.title} en ${entryName}${job.city ? ` — ${getCityName(job.city as string)}, Sinaloa` : ''}`
    : `${job.title}${job.city ? ` — ${getCityName(job.city as string)}, Sinaloa` : ''}`
  const canonical = `${SITE_URL}/empleos/${job.slug}`
  const expired = isExpired(job.expiresAt as string)
  return {
    title: `${job.title} — Empleos`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${job.title} — Empleos`,
      description,
      url: canonical,
    },
    twitter: { card: 'summary_large_image' },
    ...(expired || isDraftMode
      ? { robots: { index: false, follow: false } }
      : {}),
  }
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

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const job = await getJobBySlug(slug, isDraftMode)
  if (!job) notFound()

  const tags = flattenArray(job.tags as Array<{ tag: string }>, 'tag')
  const entry = job.entry as {
    name: string
    slug: string
    entryType: AtlasEntryType
  } | null
  const entryName = entry?.name
  const entryHref = entry
    ? `/${ENTRY_TYPE_CONFIG[entry.entryType]?.slug}/${entry.slug}`
    : null
  const company = jobCompany(job)
  const expired = isExpired(job.expiresAt as string)
  const typeLabel = JOB_TYPE_LABELS[job.type as string] || job.type
  const modalityLabel = MODALITY_LABELS[job.modality as string] || job.modality
  const cityName = job.city ? getCityName(job.city as string) : null
  const applyHref = contactHref(job.contactUrl as string)

  // Extract plain text from Lexical rich text for structured data
  function extractPlainText(richText: unknown): string {
    if (!richText || typeof richText !== 'object') return ''
    const root = (richText as { root?: { children?: unknown[] } }).root
    if (!root?.children) return ''
    const parts: string[] = []
    function walk(nodes: unknown[]) {
      for (const node of nodes) {
        if (typeof node !== 'object' || node === null) continue
        const n = node as { text?: string; children?: unknown[] }
        if (typeof n.text === 'string') parts.push(n.text)
        if (Array.isArray(n.children)) walk(n.children)
      }
    }
    walk(root.children)
    return parts.join(' ').replace(/\s+/g, ' ').trim()
  }

  const jobDescriptionText =
    extractPlainText(job.description) ||
    `${job.title}${entryName ? ` en ${entryName}` : ''}${job.city ? ` — ${getCityName(job.city as string)}, Sinaloa` : ''}`

  return (
    <article>
      {isDraftMode && <LivePreviewRefresh />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: job.title,
            description: jobDescriptionText,
            datePosted: job.createdAt,
            validThrough: job.expiresAt,
            employmentType:
              job.type === 'full-time'
                ? 'FULL_TIME'
                : job.type === 'part-time'
                  ? 'PART_TIME'
                  : 'OTHER',
            jobLocationType:
              job.modality === 'remote' ? 'TELECOMMUTE' : undefined,
            hiringOrganization: entryName
              ? { '@type': 'Organization', name: entryName }
              : undefined,
            applicantLocationRequirements: job.city
              ? { '@type': 'State', name: 'Sinaloa' }
              : undefined,
          }),
        }}
      />
      <Breadcrumb
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Empleos', href: '/empleos' },
          { label: job.title as string },
        ]}
        className="mb-8"
      />

      {expired && (
        <div
          role="status"
          className="mb-8 flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-amber-800 dark:text-amber-300"
        >
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium">Esta vacante ha expirado</p>
        </div>
      )}

      <header className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 md:p-8 sm:flex-row sm:items-start sm:gap-6">
        <LogoTile
          logoUrl={company?.logoUrl}
          name={entryName ?? (job.title as string)}
          alt={company?.logoAlt}
          className="size-16 md:size-20"
        />
        <div className="min-w-0 flex-1">
          {entryName && (
            <p className="mb-2 font-mono text-xs lowercase text-muted">
              publicado por{' '}
              {entryHref ? (
                <Link
                  href={entryHref}
                  className="text-accent underline-offset-4 hover:underline"
                >
                  {entryName}
                </Link>
              ) : (
                <span className="text-secondary">{entryName}</span>
              )}
            </p>
          )}
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] break-words text-primary md:text-5xl">
            {job.title as string}
          </h1>

          <ul className="mt-5 flex flex-wrap items-center gap-2">
            <li>
              <Badge tone="neutral">
                <Briefcase className="size-3" aria-hidden="true" />
                {typeLabel}
              </Badge>
            </li>
            <li>
              <Badge tone="neutral">
                <Clock className="size-3" aria-hidden="true" />
                {modalityLabel}
              </Badge>
            </li>
            {cityName && (
              <li>
                <Badge tone="neutral">
                  <MapPin className="size-3" aria-hidden="true" />
                  {cityName}
                </Badge>
              </li>
            )}
            {job.compensation && (
              <li className="max-w-full">
                <Badge tone="neutral" className="max-w-full">
                  <Wallet className="size-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{job.compensation as string}</span>
                </Badge>
              </li>
            )}
          </ul>

          {!expired && applyHref && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <JobApplyLink
                href={applyHref}
                slug={job.slug as string}
                title={job.title as string}
                company={entryName}
                modality={job.modality as string | null}
              />
            </div>
          )}
        </div>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="descripcion"
          className="min-w-0 rounded-2xl border border-border bg-card p-5 md:p-8"
        >
          <h2
            id="descripcion"
            className="mb-4 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
          >
            Sobre el puesto
          </h2>
          <div className="prose max-w-2xl text-[15px] leading-7 [overflow-wrap:anywhere] dark:prose-invert prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-primary prose-p:text-secondary prose-a:text-accent prose-a:underline prose-a:decoration-accent/40 prose-a:underline-offset-2 hover:prose-a:decoration-accent prose-strong:text-primary prose-li:text-secondary md:text-base">
            <RichText data={job.description} converters={shiftedHeadings(2)} />
          </div>

          {tags.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-3 font-mono text-xs lowercase text-muted">
                etiquetas
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </section>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto">
          <section className="overflow-hidden rounded-2xl border border-border bg-card">
            <h2 className="border-b border-border px-4 py-3 font-mono text-xs lowercase text-muted">
              detalles
            </h2>
            <dl className="divide-y divide-border">
              <DetailRow label="tipo">{typeLabel}</DetailRow>
              <DetailRow label="modalidad">{modalityLabel}</DetailRow>
              {cityName && <DetailRow label="ubicación">{cityName}</DetailRow>}
              {job.compensation && (
                <DetailRow label="compensación">
                  {job.compensation as string}
                </DetailRow>
              )}
              {entryName && (
                <DetailRow label="empresa">
                  {entryHref ? (
                    <Link
                      href={entryHref}
                      className="text-accent hover:underline"
                    >
                      {entryName}
                    </Link>
                  ) : (
                    entryName
                  )}
                </DetailRow>
              )}
              <DetailRow label={expired ? 'expiró' : 'expira'}>
                <time dateTime={job.expiresAt as string}>
                  {formatDateEs(job.expiresAt as string)}
                </time>
              </DetailRow>
            </dl>
          </section>

          {!expired && applyHref && (
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-base font-semibold tracking-[-0.01em] text-primary">
                ¿Te interesa esta oportunidad?
              </p>
              <p className="mt-1 mb-4 text-sm leading-5 text-secondary">
                Postúlate directamente con{' '}
                {entryName ?? 'quien publicó la vacante'}.
              </p>
              <JobApplyLink
                href={applyHref}
                slug={job.slug as string}
                title={job.title as string}
                company={entryName}
                modality={job.modality as string | null}
              />
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}
