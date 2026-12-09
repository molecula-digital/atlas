import { ArrowRight, Plus } from 'lucide-react'
import { AtlasLogo } from '@/components/layout/AtlasLogo'
import { HeroMap } from '@/components/maps/HeroMap'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { buildCityStats } from '@/lib/city-stats'
import type { EntryCounts } from '@/lib/entry-counts'
import { DirectoryCtaLink } from '@/components/entries/DirectoryCtaLink'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WhatsAppInviteToast } from '@/components/community/WhatsAppInviteToast'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { LiveSearch } from '@/components/entries/LiveSearch'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  DIRECTORY_CTA,
  SEARCH_SURFACE,
  SIGNUP_SURFACE,
  WHATSAPP_SURFACE,
} from '@/lib/analytics-events'
import { SignupLink } from '@/components/auth/SignupLink'
import { HeroBlobs } from './HeroBlobs'

/**
 * Home hero, in reading order: wordmark, headline, a directory-only
 * subtitle, search as the main action, then the two pill buttons (add a
 * profile, see the directory). The WhatsApp group gets its own chip that
 * links straight to it, and a corner toast invites first-time visitors
 * as soon as the page loads. Slow accent blobs drift behind it all.
 *
 * From xl up the Sinaloa map card sits on the right, centred against the
 * copy; from sm to xl it follows the column, and phones skip it (it has its
 * own page).
 */
export function HeroSection({ counts }: { counts: EntryCounts }) {
  const cities = buildCityStats(counts)
  const total = counts.total.toLocaleString('es-MX')

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate"
    >
      <HeroBlobs />
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_31rem] xl:items-center xl:gap-10">
        <div className="min-w-0">
          <Stagger>
            <StaggerItem>
              <AtlasLogo className="h-8 w-auto" priority />
              <p className="mt-3 font-mono text-xs leading-5 lowercase text-muted">
                directorio y comunidad · {total}{' '}
                {counts.total === 1 ? 'registro' : 'registros'}
              </p>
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
                Startups, empresas, consultoras, comunidades y personas que
                hacen tecnología en el estado, en un solo lugar.
              </p>
            </StaggerItem>

            <StaggerItem className="mt-7 max-w-2xl">
              <LiveSearch
                surface={SEARCH_SURFACE.hero}
                label="Buscar en el directorio"
                placeholder="Busca startups, consultoras, comunidades o personas…"
                inputClassName="h-14 rounded-2xl pl-5 text-base"
              />
            </StaggerItem>

            <StaggerItem className="mt-8 flex flex-wrap items-center gap-3">
              <SignupLink
                surface={SIGNUP_SURFACE.hero}
                className={buttonVariants({ variant: 'primary', size: 'lg' })}
              >
                <Plus className="size-4" aria-hidden="true" />
                Agrega tu perfil
                <ArrowChip />
              </SignupLink>
              <DirectoryCtaLink
                cta={DIRECTORY_CTA.hero}
                className={buttonVariants({ variant: 'accent', size: 'lg' })}
              >
                Ver directorio
                <ArrowChip />
              </DirectoryCtaLink>
            </StaggerItem>

            <StaggerItem className="mt-5">
              <WhatsAppJoinLink
                surface={WHATSAPP_SURFACE.hero}
                className="group inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-border bg-card py-1 pr-3.5 pl-1 text-left text-sm text-secondary transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
                  <WhatsAppIcon className="size-3.5" />
                </span>
                <span className="min-w-0 truncate font-medium text-primary">
                  Únete a la comunidad en WhatsApp
                </span>
                <ArrowRight
                  className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </WhatsAppJoinLink>
              <WhatsAppInviteToast />
            </StaggerItem>
          </Stagger>
        </div>

        <HeroMap
          cities={cities}
          total={counts.total}
          className="hidden sm:block"
        />
      </div>
    </section>
  )
}
