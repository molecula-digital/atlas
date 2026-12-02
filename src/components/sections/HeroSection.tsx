import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { ENTRY_TYPES, ENTRY_TYPE_CONFIG } from '@/config'
import type { AtlasEntryType } from '@/config'
import { HeroMap } from '@/components/maps/HeroMap'
import { CountUp } from '@/components/motion/CountUp'
import { StatusPill } from '@/components/design/StatusPill'
import { Stagger, StaggerItem } from '@/components/motion/Reveal'
import { buildCityStats } from '@/lib/city-stats'
import type { EntryCounts } from '@/lib/entry-counts'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { DirectoryCtaLink } from '@/components/entries/DirectoryCtaLink'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { buttonVariants } from '@/components/ui/button-variants'
import { DIRECTORY_CTA, WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { cn } from '@/lib/utils'
import styles from './bands.module.css'

export function HeroSection({ counts }: { counts: EntryCounts }) {
  const typeCounts = counts.byType
  const cities = buildCityStats(counts)
  const ecosystemStats = ENTRY_TYPES.map((type: AtlasEntryType) => ({
    type,
    label: ENTRY_TYPE_CONFIG[type].labelPlural,
    description: ENTRY_TYPE_CONFIG[type].description,
    slug: ENTRY_TYPE_CONFIG[type].slug,
    Icon: ENTRY_TYPE_ICON_MAP[ENTRY_TYPE_CONFIG[type].icon],
    count: typeCounts[type] || 0,
  }))

  return (
    // -mt-4 cancels main's top padding so the band meets the header.
    <section id="hero" className={cn(styles.bleed, styles.heroBand, '-mt-4')}>
      <SiteFrame className="pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)] lg:gap-12">
          <Stagger>
            <StaggerItem>
              <StatusPill>
                Directorio y comunidad · {counts.total.toLocaleString('es-MX')}{' '}
                {counts.total === 1 ? 'registro' : 'registros'}
              </StatusPill>
            </StaggerItem>
            {/* The title stays out of the animation so it paints with the
                server HTML (largest contentful paint). */}
            <h1 className="mt-3 max-w-xl font-display text-[2.1rem] font-bold leading-[1.05] tracking-[-0.04em] text-primary sm:text-5xl lg:text-[3.4rem]">
              El directorio tech de <span className="text-accent">Sinaloa</span>
            </h1>
            <StaggerItem>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-secondary md:text-base">
                Startups, consultoras, comunidades y personas del estado.
                También el grupo donde se habla de tecnología, IA y software.
              </p>
            </StaggerItem>
            <StaggerItem className="mt-6 flex flex-col items-start gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <WhatsAppJoinLink
                  surface={WHATSAPP_SURFACE.hero}
                  className={buttonVariants({
                    variant: 'accent-filled',
                    size: 'lg',
                    className: 'px-4 py-2.5',
                  })}
                >
                  <WhatsAppIcon className="size-4" />
                  Grupo de WhatsApp
                </WhatsAppJoinLink>
                <Link
                  href="/dashboard"
                  className={buttonVariants({
                    variant: 'neutral',
                    size: 'lg',
                    className: 'px-4 py-2.5',
                  })}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Agrega tu perfil
                </Link>
              </div>
              <DirectoryCtaLink
                cta={DIRECTORY_CTA.hero}
                className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
              >
                Ver el directorio completo
                <ArrowRight className="size-3.5" />
              </DirectoryCtaLink>
            </StaggerItem>

            <Stagger
              as="ul"
              delay={0.1}
              className="mt-9 grid max-w-xl grid-cols-2 gap-x-6 border-t border-border sm:grid-cols-3"
            >
              {ecosystemStats.map(
                ({ type, label, description, slug, Icon, count }) => (
                  <StaggerItem
                    as="li"
                    key={type}
                    className="border-b border-border"
                  >
                    <Link
                      href={`/${slug}`}
                      title={description}
                      className="group flex items-end justify-between gap-2 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span className="min-w-0">
                        <CountUp
                          value={count}
                          className="block font-display text-3xl font-bold tabular-nums tracking-tight text-primary transition-colors group-hover:text-accent"
                        />
                        <span className="mt-0.5 flex items-start gap-1.5 text-xs leading-tight text-secondary">
                          {Icon && (
                            <Icon
                              className="size-3.5 shrink-0 text-accent"
                              aria-hidden="true"
                            />
                          )}
                          {label}
                        </span>
                      </span>
                      <ArrowRight
                        className="mb-1 size-3.5 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </StaggerItem>
                ),
              )}
            </Stagger>
          </Stagger>

          <HeroMap cities={cities} total={counts.total} />
        </div>
      </SiteFrame>
    </section>
  )
}
