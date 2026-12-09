import Image from 'next/image'
import { Briefcase, Building } from 'lucide-react'
import { socialProfileUrl, toExternalHref } from '@/lib/external-url'
import type { PublicProfile } from '@/lib/public-profile'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { buttonVariants } from '@/components/ui/button-variants'
import { Reveal } from '@/components/motion/Reveal'
import { EntryBadge } from './EntryBadge'
import { EntryExternalLink } from './EntryExternalLink'
import { ProfileEditButton } from './ProfileEditButton'
import {
  DetailsCard,
  LinksCard,
  SocialIconLinks,
  type DetailLink,
  type DetailRow,
} from '@/app/(frontend)/[category]/[slug]/_components/DetailParts'

/**
 * Detail view for a public user profile. Lives under `/personas/[slug]`, sharing
 * that URL space with Payload `person` entries — the entry wins on a slug tie.
 * Same layout as an entry page: header with the photo, name and actions, then
 * the bio next to a details aside.
 */
export function PublicProfileDetail({ profile }: { profile: PublicProfile }) {
  const photo = profile.photo?.trim() || null
  const subtitle = [profile.title, profile.company].filter(Boolean).join(' · ')
  const websiteHref = toExternalHref(profile.website)
  const trackedEntry = { slug: profile.slug, entryType: 'person' }
  const links = (
    [
      [websiteHref, 'Sitio web', 'globe'],
      [socialProfileUrl('linkedin', profile.linkedin), 'LinkedIn', 'linkedin'],
      [socialProfileUrl('x', profile.x), 'X', 'x'],
      [socialProfileUrl('github', profile.github), 'GitHub', 'github'],
    ] as const
  ).flatMap(([url, label, icon]): DetailLink[] =>
    url ? [{ url, label, icon }] : [],
  )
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
                <EntryExternalLink
                  href={websiteHref}
                  entry={trackedEntry}
                  linkType="website"
                  className={buttonVariants({ variant: 'accent', size: 'lg' })}
                >
                  Visitar sitio
                  <ArrowChip external />
                </EntryExternalLink>
              )}
              <SocialIconLinks links={socialLinks} entry={trackedEntry} />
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
              <LinksCard links={links} entry={trackedEntry} />
            </Reveal>
          </aside>
        )}
      </div>
    </article>
  )
}
