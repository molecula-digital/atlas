import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { Mosaic } from '@/components/design/Mosaic'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CommunityPhotoMosaic } from '@/components/community/CommunityPhotoMosaic'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { getCommunityPhotos } from '@/lib/community-photos'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'

/**
 * Community band in the footer's language: a dark sheet with large rounded
 * corners over a band of accent squares. It sits a little wider than the
 * content instead of full-bleed, so a classic scrollbar never clips its right
 * corners. Photo-first, with the "Únete a la conversación" WhatsApp block
 * under the photos.
 */
export async function CommunitySection() {
  // A pool for the mosaic to pick from on each visit (see CommunityPhotoMosaic).
  const photos = await getCommunityPhotos(24)
  const isStub = photos[0]?.src.startsWith('/preview/') ?? true

  return (
    <section
      id="comunidad"
      aria-labelledby="comunidad-title"
      className="my-12 -mx-2 sm:-mx-4 lg:-mx-8"
    >
      <Mosaic className="h-14 sm:h-20 lg:h-24" seed={23} />
      <div className="sheet-dark dark relative -mt-5 rounded-[2rem] sm:-mt-6 sm:rounded-[2.5rem]">
        <div className="px-5 py-12 sm:px-8 md:py-16 lg:px-12">
          <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <SectionTitle
              eyebrow="comunidad"
              description="Meetups, talleres y la gente del ecosistema. La conversación sigue todos los días en el grupo de WhatsApp."
            >
              <span id="comunidad-title">La comunidad</span>
            </SectionTitle>
            {!isStub && (
              <Link
                href="/comunidad"
                className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-secondary transition-colors hover:text-accent"
              >
                Ver todas las fotos
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </Reveal>

          {photos.length > 0 && (
            <div className="mt-8">
              <CommunityPhotoMosaic photos={photos} />
            </div>
          )}

          <Reveal className="mt-6">
            <WhatsAppCta surface={WHATSAPP_SURFACE.communitySection} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
