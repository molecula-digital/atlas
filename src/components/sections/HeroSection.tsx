import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { HeroMap } from '@/components/maps/HeroMap'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { buildCityStats } from '@/lib/city-stats'
import type { EntryCounts } from '@/lib/entry-counts'
import { DirectoryCtaLink } from '@/components/entries/DirectoryCtaLink'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { SearchField } from '@/components/ui/SearchField'
import { buttonVariants } from '@/components/ui/button-variants'
import { DIRECTORY_CTA, WHATSAPP_SURFACE } from '@/lib/analytics-events'

/**
 * Home hero, after toolhub's: app-icon tile, a big tight headline, a muted
 * subtitle, pill buttons and a full-width search. From xl up the Sinaloa map
 * sits on the right as a captioned card; below xl it follows the search.
 */
export function HeroSection({ counts }: { counts: EntryCounts }) {
  const cities = buildCityStats(counts)
  const total = counts.total.toLocaleString('es-MX')

  return (
    <section id="hero" aria-labelledby="hero-title">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start xl:gap-12">
        <div className="min-w-0 xl:pt-2">
          <Stagger>
            <StaggerItem className="flex items-center gap-3">
              <span className="relative block size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-black">
                <Image
                  src="/web-app-manifest-192x192.png"
                  alt=""
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              <span className="min-w-0 font-mono text-xs leading-5 lowercase text-muted">
                <span className="block text-secondary">tech atlas</span>
                directorio y comunidad · {total}{' '}
                {counts.total === 1 ? 'registro' : 'registros'}
              </span>
            </StaggerItem>
          </Stagger>

          {/* The title stays out of the animation so it paints with the
              server HTML (largest contentful paint). */}
          <h1
            id="hero-title"
            className="mt-7 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.035em] text-balance text-primary md:text-6xl lg:text-7xl"
          >
            El directorio tech de <span className="text-accent">Sinaloa</span>
          </h1>

          <Stagger delay={0.05}>
            <StaggerItem>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary md:text-lg">
                Startups, consultoras, comunidades y personas del estado.
                También el grupo donde se habla de tecnología, IA y software.
              </p>
            </StaggerItem>

            <StaggerItem className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className={buttonVariants({ variant: 'primary', size: 'lg' })}
              >
                <Plus className="size-4" aria-hidden="true" />
                Agrega tu perfil
                <ArrowChip />
              </Link>
              <WhatsAppJoinLink
                surface={WHATSAPP_SURFACE.hero}
                className={buttonVariants({ variant: 'secondary', size: 'lg' })}
              >
                <WhatsAppIcon className="size-4" />
                Grupo de WhatsApp
              </WhatsAppJoinLink>
            </StaggerItem>

            <StaggerItem className="mt-8">
              <SearchField
                action="/directorio"
                name="q"
                label="Buscar en el directorio"
                placeholder="Busca startups, consultoras, comunidades o personas…"
              />
              <DirectoryCtaLink
                cta={DIRECTORY_CTA.hero}
                className="group mt-3 inline-flex items-center gap-1.5 font-mono text-xs lowercase text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                o explora el directorio completo
                <ArrowRight
                  className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </DirectoryCtaLink>
            </StaggerItem>
          </Stagger>
        </div>

        <HeroMap cities={cities} total={counts.total} />
      </div>
    </section>
  )
}
