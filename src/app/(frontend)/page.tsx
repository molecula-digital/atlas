import type { Metadata } from 'next'
import {
  getFeaturedEntries,
  getLatestEntries,
  getLogoWallEntries,
} from '@/lib/payload'
import { getEntryCounts } from '@/lib/entry-counts'
import {
  FAQS,
  SITE_URL,
  SITE_DESCRIPTION,
  getEntryUrl,
  type AtlasEntryType,
} from '@/config'
import { toPublicMediaUrl } from '@/lib/media-url'

import { HeroSection } from '@/components/sections/HeroSection'
import {
  LogoWallSection,
  type WallLogo,
} from '@/components/sections/LogoWallSection'
import { StatsSection } from '@/components/sections/StatsSection'
import {
  FeaturedSection,
  type HomeEntry,
} from '@/components/sections/FeaturedSection'
import { CommunitySection } from '@/components/sections/CommunitySection'
import { LatestSection } from '@/components/sections/LatestSection'
import { FaqCtaSection } from '@/components/sections/FaqCtaSection'
import UpcomingEventsStrip from '@/components/calendar/UpcomingEventsStrip'

export const revalidate = 3600

type EntryDoc = Awaited<ReturnType<typeof getLatestEntries>>['docs'][number]

/** The plain props the home's entry cards take. */
function toHomeEntry(entry: EntryDoc): HomeEntry {
  return {
    slug: entry.slug,
    name: entry.name,
    tagline: entry.tagline,
    entryType: entry.entryType,
    city: entry.city,
    logo:
      typeof entry.logo === 'object' && entry.logo?.url
        ? { url: entry.logo.url, alt: entry.logo.alt ?? undefined }
        : null,
  }
}

export const metadata: Metadata = {
  title: 'Tech Atlas — Ecosistema Tech de Sinaloa',
  description: SITE_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: 'Tech Atlas — Ecosistema Tech de Sinaloa',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [{ url: `${SITE_URL}/og.jpg` }],
  },
  twitter: { card: 'summary_large_image' },
}

export default async function HomePage() {
  const [counts, featuredResult, logoResult] = await Promise.all([
    getEntryCounts(),
    getFeaturedEntries(),
    // The logo wall is decoration: if its query fails, the page goes
    // without it rather than taking the home page down.
    getLogoWallEntries().catch((error: unknown) => {
      console.error('[home] logo wall query failed', error)
      return { docs: [] }
    }),
  ])

  const logos = logoResult.docs.flatMap((entry): WallLogo[] => {
    const logo = typeof entry.logo === 'object' ? entry.logo : null
    const src = logo?.url ? toPublicMediaUrl(logo.url) : null
    if (!src || !logo?.width || !logo.height) return []
    return [
      {
        slug: entry.slug,
        name: entry.name,
        entryType: entry.entryType,
        href: getEntryUrl(entry.entryType as AtlasEntryType, entry.slug),
        src,
        width: logo.width,
        height: logo.height,
      },
    ]
  })

  const featured = featuredResult.docs
  const latestResult = await getLatestEntries(
    5,
    featured.map((entry) => entry.slug),
  )
  const latest = latestResult.docs
  const totalEntries = Math.floor(counts.total / 5) * 5
  const homeDescription = `Explora ${totalEntries}+ startups, consultoras, comunidades y talento tech en Sinaloa.`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Tech Atlas',
            url: SITE_URL,
            logo: `${SITE_URL}/atlas-light-bg.png`,
            description: homeDescription,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SiteNavigationElement',
            name: [
              'Startups',
              'Consultorías',
              'Comunidades',
              'Centros de Investigación',
              'Personas',
              'Eventos',
              'Directorio',
            ],
            url: [
              `${SITE_URL}/startups`,
              `${SITE_URL}/consultoras`,
              `${SITE_URL}/comunidades`,
              `${SITE_URL}/centros-de-investigacion`,
              `${SITE_URL}/personas`,
              `${SITE_URL}/eventos`,
              `${SITE_URL}/directorio`,
            ],
          }),
        }}
      />

      <HeroSection counts={counts} />
      <StatsSection counts={counts} />
      <UpcomingEventsStrip className="mt-14 md:mt-20" />
      <FeaturedSection entries={featured.map(toHomeEntry)} />
      <CommunitySection />
      <LatestSection entries={latest.map(toHomeEntry)} />
      <FaqCtaSection total={counts.total} />
      <LogoWallSection logos={logos} total={counts.total} />
    </>
  )
}
