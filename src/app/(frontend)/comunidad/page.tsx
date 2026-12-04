import type { Metadata } from 'next'
import { Camera, ImageOff } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { CommunityPhotoGrid } from '@/components/community/CommunityPhotoGrid'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { getCommunityPhotosOrdered } from '@/lib/community-photos'
import { safeJsonLd } from '@/lib/utils'
import { SITE_URL } from '@/config'

const TITLE = 'La comunidad en fotos'
const DESCRIPTION =
  'Meetups, talleres y hackatones del ecosistema tech de Sinaloa. La comunidad, tal como se ve.'

const PAGE_SIZE = 42

export const revalidate = 3600

type PageProps = { searchParams: Promise<{ page?: string }> }

export async function generateMetadata({
  searchParams,
}: PageProps): Promise<Metadata> {
  const [{ page }, photos] = await Promise.all([
    searchParams,
    getCommunityPhotosOrdered(),
  ])
  // Same clamp as the page body, so `?page=99` canonicalizes to the page it actually
  // renders instead of self-canonicalizing a duplicate.
  const pageNumber = clampPage(parsePage(page), photos.length)
  const canonical = pageUrl(pageNumber, SITE_URL)

  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical },
    openGraph: { title: TITLE, description: DESCRIPTION, url: canonical },
    twitter: { card: 'summary_large_image' },
  }
}

/** `?page=` is user input — anything that isn't a positive integer means page 1. */
function parsePage(value: string | undefined): number {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) return 1
  return parsed
}

function totalPagesFor(photoCount: number): number {
  return Math.max(1, Math.ceil(photoCount / PAGE_SIZE))
}

/** Clamp rather than 404 so a stale deep link still lands on real photos. */
function clampPage(page: number, photoCount: number): number {
  return Math.min(page, totalPagesFor(photoCount))
}

function pageUrl(page: number, base = ''): string {
  return page > 1 ? `${base}/comunidad?page=${page}` : `${base}/comunidad`
}

export default async function ComunidadPage({ searchParams }: PageProps) {
  const [{ page }, photos] = await Promise.all([
    searchParams,
    getCommunityPhotosOrdered(),
  ])

  const totalPages = totalPagesFor(photos.length)
  const currentPage = clampPage(parsePage(page), photos.length)
  const start = (currentPage - 1) * PAGE_SIZE
  const pagePhotos = photos.slice(start, start + PAGE_SIZE)

  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: TITLE,
            description: DESCRIPTION,
            url: `${SITE_URL}/comunidad`,
          }),
        }}
      />
      <PageHeader
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Comunidad' }]}
        icon={Camera}
        title={TITLE}
        description={DESCRIPTION}
      />

      {pagePhotos.length === 0 ? (
        <EmptyState icon={ImageOff} title="Todavía no hay fotos por aquí" />
      ) : (
        <>
          <p className="mb-4 font-mono text-xs lowercase text-muted">
            {photos.length} {photos.length === 1 ? 'foto' : 'fotos'}
            {totalPages > 1 && (
              <>
                {' · '}página {currentPage} de {totalPages}
              </>
            )}
          </p>
          <CommunityPhotoGrid photos={pagePhotos} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hrefFor={(target) => pageUrl(target)}
          />
        </>
      )}

      <WhatsAppCta
        className="mt-14 md:mt-20"
        surface={WHATSAPP_SURFACE.communityPage}
        titleId="whatsapp-cta-title"
      />
    </section>
  )
}
