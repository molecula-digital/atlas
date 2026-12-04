import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'
import { Reveal } from '@/components/motion/Reveal'
import { CommunityPhotoMosaic } from '@/components/community/CommunityPhotoMosaic'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import { SECTION_LINK_CLASS } from '@/components/ui/SectionHeader'
import { NEWSLETTER } from '@/config'
import { getCommunityPhotos } from '@/lib/community-photos'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { cn } from '@/lib/utils'

/**
 * toolhub's "Join our community" card: photos from the meetups on one side;
 * the WhatsApp group and the newsletter on the other.
 */
export async function CommunitySection() {
  // A pool for the mosaic to pick from on each visit (see CommunityPhotoMosaic).
  const photos = await getCommunityPhotos(24)
  const isStub = photos[0]?.src.startsWith('/preview/') ?? true
  const hasPhotos = photos.length > 0

  return (
    <section
      id="comunidad"
      aria-labelledby="comunidad-title"
      className="mt-14 md:mt-20"
    >
      <Reveal>
        <div
          className={cn(
            'grid gap-2 overflow-hidden rounded-2xl border border-border bg-card p-2',
            hasPhotos && 'xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]',
          )}
        >
          {hasPhotos && (
            <CommunityPhotoMosaic
              photos={photos}
              className="aspect-[4/3] sm:aspect-[16/9] xl:aspect-auto xl:min-h-[26rem]"
            />
          )}

          <div className="flex min-w-0 flex-col p-4 sm:p-6 xl:p-8">
            <h2
              id="comunidad-title"
              className="flex items-center gap-3 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-accent">
                <Users className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">Únete a la comunidad</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-secondary">
              Meetups, talleres y la gente del ecosistema. La conversación sigue
              todos los días en el grupo de WhatsApp: comparte ideas, encuentra
              colaboradores y entérate de lo que pasa.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <WhatsAppJoinLink
                surface={WHATSAPP_SURFACE.communitySection}
                className={buttonVariants({ variant: 'accent', size: 'lg' })}
              >
                <WhatsAppIcon className="size-4" />
                Grupo de WhatsApp
                <ArrowChip external />
              </WhatsAppJoinLink>
              {!isStub && (
                <Link href="/comunidad" className={SECTION_LINK_CLASS}>
                  Ver todas las fotos
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            <div className="mt-8 border-t border-border pt-6 xl:mt-auto">
              <p className="max-w-md text-sm leading-relaxed text-secondary">
                {NEWSLETTER.description}
              </p>
              <NewsletterSignup
                source="homepage"
                variant="section"
                className="mt-4 max-w-md"
              />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
