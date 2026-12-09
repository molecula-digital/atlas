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
import { socialProfileUrl, toExternalHref } from '@/lib/external-url'
import { buildTrackedUrl, cn, flattenArray, safeJsonLd } from '@/lib/utils'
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
import { EntryExternalLink } from '@/components/entries/EntryExternalLink'
import { EntryLogoLightbox } from '@/components/entries/EntryLogoLightbox'
import { LogoTile } from '@/components/entries/LogoTile'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { Badge } from '@/components/ui/Badge'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { SectionHeader } from '@/components/ui/SectionHeader'
import ShareButton from '@/components/ui/ShareButton'
import { buttonVariants } from '@/components/ui/button-variants'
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
  Briefcase,
  GraduationCap,
  BadgeCheck,
  Sparkles,
  Tag as TagIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ENTRY_TYPE_ICON_CLASS, ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { isStartupLike } from '@/config'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { ENTRY_SURFACE, WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { LivePreviewRefresh } from '@/components/payload/LivePreviewRefresh'
import { safeStaticParams } from '@/lib/static-params'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal'
import {
  DetailLabel,
  DetailsCard,
  LinksCard,
  SocialIconLinks,
  type DetailLink,
  type DetailRow,
} from './_components/DetailParts'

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
      label: 'Categoría',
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
  const entrySlug = entry.slug as string
  const trackedEntry = {
    slug: entrySlug,
    entryType: entry.entryType as string,
  }
  const track = (url: string | null | undefined) =>
    url ? buildTrackedUrl(url, entrySlug) : undefined
  const websiteHref = toExternalHref(entry.website as string | null)
  const sameAs = [
    socialProfileUrl('x', entry.x as string | null),
    socialProfileUrl('linkedin', entry.linkedin as string | null),
    socialProfileUrl('github', entry.github as string | null),
    socialProfileUrl('instagram', entry.instagram as string | null),
    socialProfileUrl('youtube', entry.youtube as string | null),
  ].filter((url): url is string => Boolean(url))

  const links: DetailLink[] = [
    { label: 'Sitio web', url: track(websiteHref), icon: 'globe' },
    {
      label: 'X',
      url: track(socialProfileUrl('x', entry.x as string | null)),
      icon: 'x',
    },
    {
      label: 'LinkedIn',
      url: track(socialProfileUrl('linkedin', entry.linkedin as string | null)),
      icon: 'linkedin',
    },
    {
      label: 'GitHub',
      url: track(socialProfileUrl('github', entry.github as string | null)),
      icon: 'github',
    },
    {
      label: 'Instagram',
      url: track(
        socialProfileUrl('instagram', entry.instagram as string | null),
      ),
      icon: 'instagram',
    },
    {
      label: 'YouTube',
      url: track(socialProfileUrl('youtube', entry.youtube as string | null)),
      icon: 'youtube',
    },
    {
      label: 'Discord',
      url: track(entry.discord as string | null),
      icon: 'discord',
    },
    {
      label: 'Telegram',
      url: track(entry.telegram as string | null),
      icon: 'telegram',
    },
    {
      label: 'Portafolio',
      url: track(entry.portfolio as string | null),
      icon: 'globe',
    },
    {
      label: 'Email',
      url: entry.email
        ? String(entry.email).startsWith('mailto:')
          ? String(entry.email)
          : `mailto:${entry.email}`
        : undefined,
      icon: 'mail',
    },
  ].filter((link): link is DetailLink => Boolean(link.url))

  const pageUrl = `${SITE_URL}/${config.slug}/${entry.slug}`
  const entryName = entry.name as string
  const location =
    entry.city === 'global'
      ? 'Global'
      : `${getCityName(entry.city as string)}${entry.state ? `, ${entry.state as string}` : ''}`
  const websiteUrl = track(websiteHref)
  const hiringUrl = track(entry.hiringUrl as string | null)
  // The website gets the accent pill; email stays in the links card.
  const socialLinks = links.filter(
    (l) => l.label !== 'Sitio web' && l.label !== 'Email',
  )

  const detailRows: DetailRow[] = [
    { label: 'Ubicación', value: location, icon: MapPin },
    ...details.map((d) => ({
      label: d.label,
      value: d.value,
      icon: d.Icon,
      ValueIcon: d.ValueIcon,
      valueIconClassName:
        d.label === 'Categoría'
          ? ENTRY_TYPE_ICON_CLASS[entry.entryType as AtlasEntryType]
          : undefined,
    })),
  ]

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
                  url: websiteHref,
                  jobTitle: (entry.role as string) || undefined,
                  sameAs,
                }
              : {
                  '@context': 'https://schema.org',
                  '@type': 'Organization',
                  name: entry.name,
                  url: websiteHref,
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
                  sameAs,
                },
          ),
        }}
      />
      <Breadcrumb
        className="mb-8"
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Directorio', href: '/directorio' },
          { label: config.labelPlural, href: `/${config.slug}` },
          { label: entryName },
        ]}
      />

      {/* Header and cover are one card: the image is the top, the logo sits on the seam, the identity follows. */}
      <Reveal>
        <header
          className={cn(
            'rounded-2xl border border-border bg-card',
            coverUrl
              ? 'overflow-hidden'
              : 'flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:gap-7 md:p-8',
          )}
        >
          {coverUrl ? (
            <div className="relative h-44 overflow-hidden bg-elevated md:h-56">
              <Image
                src={coverUrl}
                alt={`Portada de ${entryName}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) calc(100vw - 20rem), 1200px"
                priority
              />
            </div>
          ) : logoUrl ? (
            <EntryLogoLightbox src={logoUrl} alt={`Logo de ${entryName}`} />
          ) : (
            <LogoTile
              logoUrl={null}
              name={entryName}
              className="size-20 rounded-2xl md:size-24"
              initialClassName="text-3xl"
            />
          )}

          <div
            className={cn(
              'min-w-0 flex-1',
              coverUrl && 'px-5 pb-5 md:px-8 md:pb-8',
            )}
          >
            {coverUrl && (
              <div className="relative z-10 -mt-10 mb-4 w-fit md:-mt-12">
                {logoUrl ? (
                  <EntryLogoLightbox
                    src={logoUrl}
                    alt={`Logo de ${entryName}`}
                    className="ring-4 ring-card"
                  />
                ) : (
                  <LogoTile
                    logoUrl={null}
                    name={entryName}
                    className="size-20 rounded-2xl ring-4 ring-card md:size-24"
                    initialClassName="text-3xl"
                  />
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <EntryBadge entryType={entry.entryType as AtlasEntryType} />
              {entry.verified && (
                <Badge tone="accent">
                  <BadgeCheck className="size-3" aria-hidden="true" />
                  Verificado
                </Badge>
              )}
              {entry.availableForHire && (
                <Badge tone="neutral">
                  <UserCheck className="size-3" aria-hidden="true" />
                  Disponible
                </Badge>
              )}
              {entry.availableForMentoring && (
                <Badge tone="neutral">
                  <GraduationCap className="size-3" aria-hidden="true" />
                  Mentoría
                </Badge>
              )}
            </div>

            <h1 className="mt-3 font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.035em] break-words text-primary md:text-5xl">
              {entryName}
            </h1>

            {entry.tagline && (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
                {entry.tagline as string}
              </p>
            )}

            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs lowercase text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3" aria-hidden="true" />
                {location}
              </span>
              {entry.foundedYear != null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>fundada en {String(entry.foundedYear)}</span>
                </>
              )}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {websiteUrl && (
                <EntryExternalLink
                  href={websiteUrl}
                  entry={trackedEntry}
                  linkType="website"
                  className={buttonVariants({ variant: 'accent', size: 'lg' })}
                >
                  Visitar sitio
                  <ArrowChip external />
                </EntryExternalLink>
              )}
              {startupLike && hiringUrl && (
                <EntryExternalLink
                  href={hiringUrl}
                  entry={trackedEntry}
                  linkType="hiring"
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'lg',
                  })}
                >
                  <Briefcase
                    className="size-4 text-accent"
                    aria-hidden="true"
                  />
                  Contratando
                </EntryExternalLink>
              )}
              <ShareButton
                title={`${entryName} | Tech Atlas`}
                url={pageUrl}
                size="lg"
                variant="secondary"
                contentType="entry"
                contentId={entry.slug as string}
              />
              <SocialIconLinks links={socialLinks} entry={trackedEntry} />
            </div>
          </div>
        </header>
      </Reveal>

      {/* Body + sticky details aside */}
      <div className="mt-10 grid gap-10 md:mt-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-10">
          {entry.body && (
            <Reveal>
              <section
                aria-labelledby="acerca-de"
                className="rounded-2xl border border-border bg-card p-5 md:p-8"
              >
                <h2
                  id="acerca-de"
                  className="mb-4 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
                >
                  Acerca de
                </h2>
                <MarkdownContent>{entry.body as string}</MarkdownContent>
              </section>
            </Reveal>
          )}

          {(tags.length > 0 || technologies.length > 0) && (
            <Reveal>
              <div className="grid gap-8 rounded-2xl border border-border bg-card p-5 md:p-8 sm:grid-cols-2">
                {tags.length > 0 && (
                  <section aria-labelledby="etiquetas">
                    <DetailLabel id="etiquetas" className="mb-3">
                      etiquetas
                    </DetailLabel>
                    <ul className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <li key={tag}>
                          <Badge tone="neutral">
                            <TagIcon
                              className="size-3 text-muted"
                              aria-hidden="true"
                            />
                            {tag}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {technologies.length > 0 && (
                  <section aria-labelledby="tecnologias">
                    <DetailLabel id="tecnologias" className="mb-3">
                      tecnologías
                    </DetailLabel>
                    <ul className="flex flex-wrap gap-1.5">
                      {technologies.map((t) => (
                        <li key={t}>
                          <Badge tone="neutral" className="font-mono lowercase">
                            {t}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </Reveal>
          )}
        </div>

        <aside
          aria-label="Detalles"
          className="min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
        >
          <Reveal delay={0.06} className="space-y-4">
            <DetailsCard rows={detailRows} />
            <LinksCard links={links} entry={trackedEntry} />
          </Reveal>
        </aside>
      </div>

      <Reveal className="mt-14 md:mt-20">
        <WhatsAppCta
          surface={WHATSAPP_SURFACE.entryDetail}
          titleId="whatsapp-cta-title"
        />
      </Reveal>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <section aria-labelledby="mira-mas" className="mt-14 md:mt-20">
          <SectionHeader
            id="mira-mas"
            icon={Sparkles}
            title="Mira más"
            href={`/${config.slug}`}
            linkLabel={`Ver ${config.labelPlural.toLowerCase()}`}
          />
          <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((s) => (
              <StaggerItem key={String(s.id)} className="h-full">
                <EntryCard
                  slug={s.slug as string}
                  name={s.name as string}
                  tagline={s.tagline as string | undefined}
                  entryType={s.entryType as AtlasEntryType}
                  logo={s.logo as { url: string; alt?: string } | null}
                  coverImage={
                    s.coverImage as { url: string; alt?: string } | null
                  }
                  city={s.city as string}
                  surface={ENTRY_SURFACE.related}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </article>
  )
}
