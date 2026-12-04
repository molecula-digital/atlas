import { ArrowRight, Sparkles } from 'lucide-react'
import { FeaturedEntryTile } from '@/components/entries/FeaturedEntryTile'
import { DirectoryCtaLink } from '@/components/entries/DirectoryCtaLink'
import { type AtlasEntryType } from '@/config'
import {
  SECTION_LINK_CLASS,
  SectionHeader,
} from '@/components/ui/SectionHeader'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { DIRECTORY_CTA, ENTRY_SURFACE } from '@/lib/analytics-events'

export interface HomeEntry {
  slug: string
  name: string
  tagline?: string | null
  entryType: AtlasEntryType
  logo?: { url: string; alt?: string } | null
  coverImage?: { url: string; alt?: string } | null
  city: string
}

/**
 * Featured entries as a grid of list cards. The "Ver todo" link reports
 * itself (DirectoryCtaLink) so it can be compared with the card clicks.
 */
export function FeaturedSection({ entries }: { entries: HomeEntry[] }) {
  if (entries.length === 0) return null

  const displayEntries = entries.slice(0, 6)

  return (
    <section aria-labelledby="destacados-title" className="mt-14 md:mt-20">
      <SectionHeader
        id="destacados-title"
        icon={Sparkles}
        title="Destacados"
        description="Registros destacados del directorio."
        action={
          <DirectoryCtaLink
            cta={DIRECTORY_CTA.featuredHeader}
            className={SECTION_LINK_CLASS}
          >
            Ver todo
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </DirectoryCtaLink>
        }
      />

      {/* Three across only from xl: with the sidebar, the lg content column
          is ~700px and a third of it cannot hold a logo, name and badge. */}
      <Stagger className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {displayEntries.map((entry) => (
          <StaggerItem key={entry.slug} className="min-w-0">
            <FeaturedEntryTile
              slug={entry.slug}
              name={entry.name}
              tagline={entry.tagline}
              entryType={entry.entryType}
              logo={entry.logo}
              coverImage={entry.coverImage}
              city={entry.city}
              surface={ENTRY_SURFACE.homeFeatured}
            />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  )
}
