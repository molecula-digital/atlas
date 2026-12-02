import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { Eyebrow } from '@/components/design/Eyebrow'
import { Mosaic } from '@/components/design/Mosaic'

interface PageHeroProps {
  /** Small lowercase label above the title, e.g. "agenda". */
  eyebrow: string
  title: React.ReactNode
  description: string
  breadcrumb: BreadcrumbItem[]
}

/**
 * Header shared by the listing routes (eventos, noticias, empleos,
 * comunidad), in the footer's language: a lowercase label over a large
 * display title, and a band of accent squares that closes the header.
 * Bottom padding only — top spacing comes from the layout.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumb,
}: PageHeroProps) {
  return (
    <section className="pb-8">
      <Breadcrumb items={breadcrumb} />

      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-tight text-primary md:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-secondary md:text-lg">
          {description}
        </p>
      </div>

      {/* 90 columns keep the band wider than any header (30:1), so `slice`
          scales by height and trims the sparse left edge, never a row. */}
      <Mosaic
        cols={90}
        rows={3}
        fade="left"
        seed={11}
        anchor="top"
        className="mt-8 h-8 sm:h-10"
      />
    </section>
  )
}
