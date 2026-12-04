import Image from 'next/image'
import { Briefcase, Building } from 'lucide-react'
import type { PublicProfile } from '@/lib/public-profile'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { buttonVariants } from '@/components/ui/button-variants'
import { Reveal } from '@/components/motion/Reveal'
import { EntryBadge } from './EntryBadge'
import { ProfileEditButton } from './ProfileEditButton'
import {
  DetailsCard,
  LinksCard,
  SocialIconLinks,
  type DetailLink,
  type DetailRow,
} from '@/app/(frontend)/[category]/[slug]/_components/DetailParts'

function normalizeHref(
  value: string,
  kind: 'url' | 'linkedin' | 'x' | 'github',
): string {
  if (/^https?:\/\//i.test(value)) return value
  switch (kind) {
    case 'linkedin':
      return value.includes('linkedin.com')
        ? `https://${value}`
        : `https://linkedin.com/in/${value.replace(/^\/+/, '')}`
    case 'x':
      return `https://x.com/${value.replace(/^@/, '')}`
    case 'github':
      return `https://github.com/${value.replace(/^@/, '')}`
    default:
      return `https://${value}`
  }
}

/**
 * Detail view for a public user profile. Lives under `/personas/[slug]`, sharing
 * that URL space with Payload `person` entries — the entry wins on a slug tie.
 * Same layout as an entry page: header with the photo, name and actions, then
 * the bio next to a details aside.
 */
export function PublicProfileDetail({ profile }: { profile: PublicProfile }) {
  const photo = profile.photo?.trim() || null
  const subtitle = [profile.title, profile.company].filter(Boolean).join(' · ')
  const websiteHref = profile.website
    ? normalizeHref(profile.website, 'url')
    : null
  const links: DetailLink[] = [
    websiteHref
      ? { url: websiteHref, label: 'Sitio web', icon: 'globe' }
      : null,
    profile.linkedin
      ? {
          url: normalizeHref(profile.linkedin, 'linkedin'),
          label: 'LinkedIn',
          icon: 'linkedin',
        }
      : null,
    profile.x
      ? { url: normalizeHref(profile.x, 'x'), label: 'X', icon: 'x' }
      : null,
    profile.github
      ? {
          url: normalizeHref(profile.github, 'github'),
          label: 'GitHub',
          icon: 'github',
        }
      : null,
  ].filter((link): link is DetailLink => link !== null)
  const socialLinks = links.filter((l) => l.label !== 'Sitio web')

  const detailRows: DetailRow[] = []
  if (profile.title) {
    detailRows.push({ label: 'Rol', value: profile.title, icon: Briefcase })
  }
  if (profile.company) {
    detailRows.push({
      label: 'Empresa',
      value: profile.company,
      icon: Building,
    })
  }

  const hasAside = detailRows.length > 0 || links.length > 0

  return (
    <article>
      <Breadcrumb
        className="mb-8"
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Personas', href: '/personas' },
          { label: profile.name },
        ]}
      />

      <Reveal>
        <header className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 md:p-8 sm:flex-row sm:items-start sm:gap-7">
          <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-elevated text-3xl font-semibold uppercase text-secondary md:size-24">
            {photo ? (
              <Image
                src={photo}
                alt={profile.name}
                width={96}
                height={96}
                className="size-full object-cover"
                priority
              />
            ) : (
              <span aria-hidden="true">{profile.name.charAt(0)}</span>
            )}
          </span>

          <div className="min-w-0 flex-1">
            <EntryBadge entryType="person" />
            <h1 className="mt-3 font-sans text-4xl font-semibold leading-[1.05] tracking-[-0.035em] break-words text-primary md:text-5xl">
              {profile.name}
            </h1>
            {subtitle && (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
                {subtitle}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {websiteHref && (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: 'primary', size: 'lg' })}
                >
                  Visitar sitio
                  <ArrowChip external />
                </a>
              )}
              <SocialIconLinks links={socialLinks} />
              <ProfileEditButton userId={profile.userId} />
            </div>
          </div>
        </header>
      </Reveal>

      <div
        className={
          hasAside
            ? 'mt-10 grid gap-10 md:mt-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12'
            : 'mt-10 md:mt-12'
        }
      >
        <Reveal className="min-w-0">
          <section
            aria-labelledby="sobre-mi"
            className="rounded-2xl border border-border bg-card p-5 md:p-8"
          >
            <h2
              id="sobre-mi"
              className="mb-4 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
            >
              Sobre mí
            </h2>
            {profile.bio ? (
              <MarkdownContent>{profile.bio}</MarkdownContent>
            ) : (
              <p className="text-[15px] text-muted">
                Este perfil todavía no tiene una descripción.
              </p>
            )}
          </section>
        </Reveal>

        {hasAside && (
          <aside
            aria-label="Detalles"
            className="min-w-0 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
          >
            <Reveal delay={0.06} className="space-y-4">
              <DetailsCard rows={detailRows} />
              <LinksCard links={links} />
            </Reveal>
          </aside>
        )}
      </div>
    </article>
  )
}
