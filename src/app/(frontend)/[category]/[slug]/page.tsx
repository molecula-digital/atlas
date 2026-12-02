import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import {
  getEntryBySlug,
  getPublishedEntries,
  getSuggestedEntries,
} from '@/lib/payload'
import { getPublicProfileBySlug } from '@/lib/public-profile'
import { stripMarkdown } from '@/lib/profile-fields'
import { PublicProfileDetail } from '@/components/entries/PublicProfileDetail'
import { buildTrackedUrl, flattenArray, safeJsonLd } from '@/lib/utils'
import {
  ENTRY_TYPE_CONFIG,
  ENTRY_TYPE_LABELS,
  URL_CATEGORY_MAP,
  CATEGORY_URL_MAP,
  getCityName,
  SITE_TITLE,
  SITE_URL,
  type AtlasEntryType,
} from '@/config'
import { extractImageUrl } from '@/lib/format'
import { EntryBadge } from '@/components/entries/EntryBadge'
import { EntryCard } from '@/components/entries/EntryCard'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card } from '@/components/ui/Card'
import ShareButton from '@/components/ui/ShareButton'
import { ExternalLink } from '@/components/ui/ExternalLink'
import {
  MapPin,
  Calendar,
  Users,
  TrendingUp,
  Building2,
  Building,
  Clock,
  UserCheck,
  Target,
  LayoutList,
  Link as LinkIcon,
  Briefcase,
  GraduationCap,
  BadgeCheck,
  ExternalLink as ExternalLinkIcon,
  Info,
  Cpu,
  Tag as TagIcon,
} from 'lucide-react'
import Markdown from 'react-markdown'
import type { LucideIcon } from 'lucide-react'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { SocialLinkIcon } from '@/components/icons/SocialIcons'
import { isStartupLike } from '@/config'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { buttonVariants } from '@/components/ui/button-variants'
import { LivePreviewRefresh } from '@/components/payload/LivePreviewRefresh'
import { EntryLogoLightbox } from '@/components/entries/EntryLogoLightbox'
import { safeStaticParams } from '@/lib/static-params'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'

export const revalidate = 3600

export async function generateStaticParams() {
  return safeStaticParams(async () => {
    const result = await getPublishedEntries()
    return result.docs.map((entry) => ({
      category: CATEGORY_URL_MAP[entry.entryType as AtlasEntryType],
      slug: entry.slug,
    }))
  })
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>
}): Promise<Metadata> {
  const { category, slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const entry = await getEntryBySlug(slug, isDraftMode)
  const entryType = URL_CATEGORY_MAP[category] as AtlasEntryType | undefined
  if (!entry) {
    // Mirrors the page's fallback: /personas also serves public user profiles.
    const profile =
      entryType === 'person' ? await getPublicProfileBySlug(slug) : null
    if (!profile) return { title: 'Not Found' }

    const description =
      (profile.bio ? stripMarkdown(profile.bio) : '') ||
      [profile.title, profile.company].filter(Boolean).join(' · ') ||
      `Perfil en ${SITE_TITLE}`
    const profileCanonical = `${SITE_URL}/personas/${profile.slug}`

    return {
      title: `${profile.name} — Perfil`,
      description,
      alternates: { canonical: profileCanonical },
      openGraph: {
        title: `${profile.name} — Perfil`,
        description,
        url: profileCanonical,
        ...(profile.photo?.trim()
          ? { images: [{ url: profile.photo.trim() }] }
          : {}),
      },
    }
  }
  const categorySlug = entryType ? ENTRY_TYPE_CONFIG[entryType].slug : category
  const canonical = `${SITE_URL}/${categorySlug}/${entry.slug}`
  const coverUrl = extractImageUrl(entry.coverImage)
  const logoUrl = extractImageUrl(entry.logo)
  const imageUrl = coverUrl || logoUrl || undefined
  return {
    title: entry.name as string,
    description: (entry.tagline as string) || undefined,
    alternates: { canonical },
    openGraph: {
      title: entry.name as string,
      description: (entry.tagline as string) || undefined,
      url: canonical,
      ...(imageUrl ? { images: [{ url: imageUrl }] } : {}),
    },
    twitter: { card: 'summary_large_image' },
    ...(isDraftMode ? { robots: { index: false, follow: false } } : {}),
  }
}

/* ------------------------------------------------------------------ */
/*  Page component                                                    */
/* ------------------------------------------------------------------ */

export default async function EntryDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>
}) {
  const { category, slug } = await params
  const { isEnabled: isDraftMode } = await draftMode()
  const entryType = URL_CATEGORY_MAP[category] as AtlasEntryType | undefined
  if (!entryType) notFound()

  const entry = await getEntryBySlug(slug, isDraftMode)
  if (!entry || entry.entryType !== entryType) {
    // /personas is shared with public user profiles, which live outside Payload.
    const profile =
      entryType === 'person' ? await getPublicProfileBySlug(slug) : null
    if (profile) return <PublicProfileDetail profile={profile} />
    notFound()
  }

  // Suggestion algorithm: same type > same city > any, max 3
  const suggestions = await getSuggestedEntries(
    String(entry.id),
    entry.entryType as string,
    entry.city as string,
  )

  const config = ENTRY_TYPE_CONFIG[entry.entryType as AtlasEntryType]
  const tags = flattenArray(entry.tags as Array<{ tag: string }>, 'tag')
  const technologies = flattenArray(
    entry.technologies as Array<{ technology: string }>,
    'technology',
  )

  const coverUrl = extractImageUrl(entry.coverImage)
  const logoUrl = extractImageUrl(entry.logo)
  const startupLike = isStartupLike(entry.entryType as string)

  const entryIcon = ENTRY_TYPE_CONFIG[entry.entryType as AtlasEntryType]?.icon
  const EntryIcon = ENTRY_TYPE_ICON_MAP[entryIcon] ?? Target

  /* ---------- Details for sidebar ---------- */
  const details: {
    label: string
    value: string | number | undefined
    Icon: LucideIcon
    ValueIcon?: LucideIcon
  }[] = [
    {
      label: 'Categoria',
      value: ENTRY_TYPE_LABELS[entry.entryType as string],
      Icon: TagIcon,
      ValueIcon: EntryIcon,
    },
    {
      label: 'Fundada',
      value: entry.foundedYear as number | undefined,
      Icon: Calendar,
    },
    {
      label: 'Equipo',
      value: entry.teamSize as string | undefined,
      Icon: Users,
    },
    {
      label: 'Etapa',
      value: entry.stage as string | undefined,
      Icon: TrendingUp,
    },
    {
      label: 'Sector',
      value: entry.sector as string | undefined,
      Icon: Building2,
    },
    {
      label: 'Miembros',
      value: entry.memberCount as number | undefined,
      Icon: Users,
    },
    {
      label: 'Frecuencia',
      value: entry.meetupFrequency as string | undefined,
      Icon: Clock,
    },
    { label: 'Rol', value: entry.role as string | undefined, Icon: UserCheck },
    {
      label: 'Empresa',
      value: entry.company as string | undefined,
      Icon: Building,
    },
    {
      label: 'Modelo',
      value: entry.businessModel as string | undefined,
      Icon: Target,
    },
  ].filter((d) => d.value != null && d.value !== '') as {
    label: string
    value: string | number
    Icon: LucideIcon
    ValueIcon?: LucideIcon
  }[]

  /* ---------- Links for sidebar ---------- */
  const track = (url: string | undefined) =>
    url ? buildTrackedUrl(url, entry.slug as string) : undefined

  const links: { label: string; url: string | undefined; icon: string }[] = [
    {
      label: 'Sitio web',
      url: track(entry.website as string | undefined),
      icon: 'globe',
    },
    {
      label: 'X',
      url: track(entry.x ? `https://x.com/${entry.x}` : undefined),
      icon: 'x',
    },
    {
      label: 'LinkedIn',
      url: track(
        entry.linkedin
          ? String(entry.linkedin).startsWith('http')
            ? String(entry.linkedin)
            : `https://linkedin.com/in/${entry.linkedin}`
          : undefined,
      ),
      icon: 'linkedin',
    },
    {
      label: 'GitHub',
      url: track(
        entry.github ? `https://github.com/${entry.github}` : undefined,
      ),
      icon: 'github',
    },
    {
      label: 'Instagram',
      url: track(
        entry.instagram
          ? `https://instagram.com/${entry.instagram}`
          : undefined,
      ),
      icon: 'instagram',
    },
    {
      label: 'YouTube',
      url: track(
        entry.youtube
          ? String(entry.youtube).startsWith('http')
            ? String(entry.youtube)
            : `https://youtube.com/@${entry.youtube}`
          : undefined,
      ),
      icon: 'youtube',
    },
    {
      label: 'Discord',
      url: track(entry.discord as string | undefined),
      icon: 'discord',
    },
    {
      label: 'Telegram',
      url: track(entry.telegram as string | undefined),
      icon: 'telegram',
    },
    {
      label: 'Portafolio',
      url: track(entry.portfolio as string | undefined),
      icon: 'globe',
    },
    {
      label: 'Email',
      url: entry.email ? `mailto:${entry.email}` : undefined,
      icon: 'mail',
    },
  ].filter((l) => l.url !== undefined) as {
    label: string
    url: string
    icon: string
  }[]

  /* ---------- Layout mode ---------- */
  const isCompactLayout = false

  const pageUrl = `${SITE_URL}/${config.slug}/${entry.slug}`

  return (
    <article>
      {isDraftMode && <LivePreviewRefresh />}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Inicio',
                item: SITE_URL,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Directorio',
                item: `${SITE_URL}/directorio`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: config.labelPlural,
                item: `${SITE_URL}/${config.slug}`,
              },
              { '@type': 'ListItem', position: 4, name: entry.name },
            ],
          }),
        }}
      />
      {/* Entity structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            entry.entryType === 'person'
              ? {
                  '@context': 'https://schema.org',
                  '@type': 'Person',
                  name: entry.name,
                  url: entry.website || undefined,
                  jobTitle: (entry.role as string) || undefined,
                  sameAs: [
                    entry.x ? `https://x.com/${entry.x}` : null,
                    entry.linkedin
                      ? String(entry.linkedin).startsWith('http')
                        ? String(entry.linkedin)
                        : `https://linkedin.com/in/${entry.linkedin}`
                      : null,
                    entry.github ? `https://github.com/${entry.github}` : null,
                    entry.instagram
                      ? `https://instagram.com/${entry.instagram}`
                      : null,
                  ].filter(Boolean),
                }
              : {
                  '@context': 'https://schema.org',
                  '@type': 'Organization',
                  name: entry.name,
                  url: entry.website || undefined,
                  description: (entry.tagline as string) || undefined,
                  logo: logoUrl || undefined,
                  address:
                    entry.city && entry.city !== 'global'
                      ? {
                          '@type': 'PostalAddress',
                          addressLocality: getCityName(entry.city as string),
                          addressRegion: 'Sinaloa',
                        }
                      : undefined,
                  sameAs: [
                    entry.x ? `https://x.com/${entry.x}` : null,
                    entry.linkedin
                      ? String(entry.linkedin).startsWith('http')
                        ? String(entry.linkedin)
                        : `https://linkedin.com/in/${entry.linkedin}`
                      : null,
                    entry.github ? `https://github.com/${entry.github}` : null,
                    entry.instagram
                      ? `https://instagram.com/${entry.instagram}`
                      : null,
                  ].filter(Boolean),
                },
          ),
        }}
      />
      <Breadcrumb
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Directorio', href: '/directorio' },
          { label: config.labelPlural, href: `/${config.slug}` },
          { label: entry.name as string },
        ]}
      />

      {/* Two-layout mode: compact (single column) vs full (grid with sidebar) */}
      <div
        className={
          isCompactLayout
            ? 'max-w-3xl mx-auto'
            : 'lg:grid lg:items-start lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-4 xl:grid-cols-[minmax(0,1fr)_17rem]'
        }
      >
        {/* ============================================================ */}
        {/*  Main column                                                 */}
        {/* ============================================================ */}
        <div
          className={`space-y-8${!isCompactLayout ? ' max-w-3xl mx-auto lg:mx-0 lg:max-w-none' : ''}`}
        >
          {/* Cover image — logo+blur fallback matches EntryCard when no cover. */}
          <Reveal>
            <div className="relative">
              <div className="group relative aspect-video rounded-lg overflow-hidden bg-elevated">
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt={entry.name as string}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    sizes="(max-width: 768px) 100vw, 1200px"
                    priority
                  />
                ) : logoUrl ? (
                  <div className="relative flex h-full items-center justify-center overflow-hidden p-8 sm:p-12">
                    {/* Same optimized variant as the crisp logo — blur hides the low res */}
                    <Image
                      src={logoUrl}
                      alt=""
                      aria-hidden="true"
                      width={160}
                      height={160}
                      className="absolute inset-0 h-full w-full scale-150 object-cover opacity-70 blur-2xl saturate-150"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-card/20 via-transparent to-card/60" />
                    <div className="relative z-10">
                      <EntryLogoLightbox
                        src={logoUrl}
                        alt={`${entry.name as string} logo`}
                        width={160}
                        height={160}
                        className="max-h-32 w-auto object-contain drop-shadow-md sm:max-h-40"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-accent/25 via-elevated to-card text-6xl font-mono font-bold text-accent sm:text-7xl">
                    {(entry.name as string).charAt(0)}
                  </div>
                )}
              </div>
              {/* Logo overlapping cover at bottom-left */}
              {coverUrl && logoUrl && (
                <div className="absolute -bottom-7 left-5">
                  <EntryLogoLightbox
                    src={logoUrl}
                    alt={`${entry.name as string} logo`}
                    width={56}
                    height={56}
                    className="object-contain rounded-xl border-4 border-card bg-card shadow-lg"
                  />
                </div>
              )}
            </div>
          </Reveal>

          {/* Header */}
          <Reveal delay={0.04}>
            <div
              className={coverUrl && logoUrl ? 'space-y-4 pt-4' : 'space-y-4'}
            >
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <EntryBadge entryType={entry.entryType as AtlasEntryType} />
                    {entry.verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-accent">
                        <BadgeCheck className="w-3 h-3" />
                        Verificado
                      </span>
                    )}
                  </div>
                  <h1 className="terminal-title text-2xl md:text-3xl font-display font-bold text-primary">
                    {entry.name as string}
                  </h1>
                </div>
              </div>

              {entry.tagline && (
                <p className="text-lg text-secondary">
                  {entry.tagline as string}
                </p>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap gap-3">
                {entry.website && (
                  <ExternalLink
                    href={track(entry.website as string)!}
                    className={buttonVariants({
                      variant: 'accent-filled',
                      size: 'md',
                    })}
                  >
                    Visitar sitio
                    <ExternalLinkIcon className="w-4 h-4" />
                  </ExternalLink>
                )}
                {/* Hiring badge */}
                {startupLike && entry.hiringUrl && (
                  <ExternalLink
                    href={entry.hiringUrl as string}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-mono font-semibold text-sm rounded-lg hover:bg-emerald-500/20 transition-colors"
                  >
                    <Briefcase className="w-4 h-4" />
                    Contratando
                  </ExternalLink>
                )}
                {/* Available for hire badge */}
                {entry.availableForHire && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-mono font-semibold text-sm rounded-lg">
                    <UserCheck className="w-4 h-4" />
                    Disponible
                  </span>
                )}
                {/* Available for mentoring badge */}
                {entry.availableForMentoring && (
                  <span className="inline-flex items-center gap-2 px-4 py-2 border border-blue-500/30 bg-blue-500/10 text-blue-400 font-mono font-semibold text-sm rounded-lg">
                    <GraduationCap className="w-4 h-4" />
                    Mentoria
                  </span>
                )}
                <ShareButton
                  title={`${entry.name as string} | Tech Atlas`}
                  url={pageUrl}
                  contentType="entry"
                  contentId={entry.slug as string}
                />
              </div>

              {/* Compact layout: inline details strip */}
              {isCompactLayout && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    {entry.city === 'global'
                      ? 'Global'
                      : getCityName(entry.city as string)}
                    {entry.state ? `, ${entry.state as string}` : ''}
                  </span>
                  {details
                    .filter((d) => d.label !== 'Categoria')
                    .map((detail) => (
                      <span
                        key={detail.label}
                        className="inline-flex items-center gap-1.5"
                      >
                        <detail.Icon className="w-3.5 h-3.5 text-accent" />
                        {detail.label}:{' '}
                        <span className="font-mono text-primary">
                          {detail.value}
                        </span>
                      </span>
                    ))}
                  {links.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-secondary hover:text-accent transition-colors"
                    >
                      <SocialLinkIcon
                        icon={link.icon}
                        className="w-3.5 h-3.5"
                      />
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* About / Body */}
          {entry.body && (
            <Reveal>
              <Card>
                <h2 className="font-mono text-xs text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Info className="w-4 h-4 text-accent" />
                  Acerca de
                </h2>
                <div className="prose prose-sm dark:prose-invert prose-p:text-secondary prose-headings:text-primary prose-a:text-accent max-w-none">
                  <Markdown>{entry.body as string}</Markdown>
                </div>
              </Card>
            </Reveal>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <Reveal>
              <Card>
                <h2 className="font-mono text-xs text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                  <TagIcon className="w-4 h-4 text-accent" />
                  Etiquetas
                </h2>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-mono px-2 py-1 rounded bg-accent/10 text-accent border border-accent/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>
            </Reveal>
          )}

          {/* Technologies */}
          {technologies.length > 0 && (
            <Reveal>
              <Card>
                <h2 className="font-mono text-xs text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-accent" />
                  Tecnologias
                </h2>
                <div className="flex flex-wrap gap-2">
                  {technologies.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-mono px-2 py-1 rounded bg-elevated text-secondary border border-border"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Card>
            </Reveal>
          )}
        </div>

        {/* ============================================================ */}
        {/*  Sidebar (only in full layout)                               */}
        {/* ============================================================ */}
        {!isCompactLayout && (
          <aside className="space-y-4 mt-8 lg:sticky lg:top-14 lg:mt-0 max-w-3xl mx-auto lg:mx-0 lg:max-w-none">
            <Reveal delay={0.06} className="space-y-4">
              {/* Details card */}
              <Card className="p-4">
                <h2 className="font-mono text-xs text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                  <LayoutList className="w-4 h-4 text-accent" />
                  Detalles
                </h2>
                <div className="space-y-4">
                  {/* Location always shown */}
                  <div className="space-y-1.5">
                    <span className="text-xs text-muted flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-muted" />
                      Ubicacion
                    </span>
                    <span className="block text-xs font-mono text-primary break-words">
                      {entry.city === 'global'
                        ? 'Global'
                        : getCityName(entry.city as string)}
                      {entry.state ? `, ${entry.state as string}` : ''}
                    </span>
                  </div>
                  {details.map((detail) => (
                    <div key={detail.label} className="space-y-1.5">
                      <span className="text-xs text-muted flex items-center gap-1.5 shrink-0">
                        <detail.Icon className="w-3.5 h-3.5 text-muted shrink-0" />
                        {detail.label}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-mono text-primary break-words">
                        {detail.ValueIcon && (
                          <detail.ValueIcon className="w-3.5 h-3.5 text-accent shrink-0" />
                        )}
                        {detail.value}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Links card */}
              {links.length > 0 && (
                <Card className="p-4">
                  <h2 className="font-mono text-xs text-muted uppercase tracking-wider mb-4 flex items-center gap-2">
                    <LinkIcon className="w-4 h-4 text-accent" />
                    Enlaces
                  </h2>
                  <div className="space-y-2">
                    {links.map((link) => (
                      <a
                        key={link.label}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs text-secondary hover:text-accent transition-colors"
                      >
                        <SocialLinkIcon icon={link.icon} className="w-4 h-4" />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </Card>
              )}
            </Reveal>
          </aside>
        )}
      </div>

      <div
        className={!isCompactLayout ? 'max-w-3xl mx-auto lg:max-w-none' : ''}
      >
        <Reveal>
          <WhatsAppCta
            className="mt-6"
            surface={WHATSAPP_SURFACE.entryDetail}
          />
        </Reveal>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-bold text-primary mb-4">Mira mas</h2>
            <Stagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestions.map((s) => (
                <StaggerItem key={String(s.id)}>
                  <EntryCard
                    slug={s.slug as string}
                    name={s.name as string}
                    tagline={s.tagline as string | undefined}
                    entryType={s.entryType as AtlasEntryType}
                    logo={s.logo as { url: string; alt?: string } | null}
                    city={s.city as string}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        )}
      </div>
    </article>
  )
}
