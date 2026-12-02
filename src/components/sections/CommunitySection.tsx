import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { Reveal } from '@/components/motion/Reveal'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { CommunityPhotoMosaic } from '@/components/community/CommunityPhotoMosaic'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { getCommunityPhotos } from '@/lib/community-photos'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { cn } from '@/lib/utils'
import styles from './bands.module.css'

/**
 * Full-bleed community band: the people behind the directory, photo-first,
 * with the "Únete a la conversación" WhatsApp block under the photos.
 */
export async function CommunitySection() {
  // A pool for the mosaic to pick from on each visit (see CommunityPhotoMosaic).
  const photos = await getCommunityPhotos(24)
  const isStub = photos[0]?.src.startsWith('/preview/') ?? true

  return (
    <section
      id="comunidad"
      aria-labelledby="comunidad-title"
      className={cn(styles.bleed, styles.band, 'my-8')}
    >
      <SiteFrame className="py-12 md:py-16">
        <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <SectionTitle description="Meetups, talleres y la gente del ecosistema. La conversación sigue todos los días en el grupo de WhatsApp.">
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
      </SiteFrame>
    </section>
  )
}
