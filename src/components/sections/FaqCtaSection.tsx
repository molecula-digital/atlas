import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { FaqAccordion } from './FaqAccordion'
import { SectionBlock } from '@/components/layout/SectionBlock'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Reveal } from '@/components/motion/Reveal'
import { FAQS } from '@/config'
import { Mosaic } from '@/components/design/Mosaic'

/**
 * FAQ and the closing call to action share one section: the questions people
 * ask before adding themselves sit next to the button that adds them.
 */
export function FaqCtaSection({ total }: { total: number }) {
  return (
    <SectionBlock aria-labelledby="faq-title" className="py-10 md:py-14">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <Reveal className="min-w-0">
          <SectionTitle
            eyebrow="preguntas"
            description="Sobre el directorio y cómo aparecer en él."
          >
            <span id="faq-title">Preguntas frecuentes</span>
          </SectionTitle>
          <div className="mt-6">
            <FaqAccordion faqs={FAQS} />
          </div>
        </Reveal>

        <Reveal delay={0.06} className="self-start lg:sticky lg:top-24">
          <aside
            aria-labelledby="cta-title"
            className="relative isolate overflow-hidden rounded-xl bg-accent p-7 text-accent-foreground md:p-9"
          >
            <Mosaic
              cols={24}
              rows={5}
              fade="left"
              seed={5}
              anchor="top"
              className="absolute top-0 right-0 -z-10 h-20 w-1/2 text-accent-foreground opacity-20"
            />
            <p className="font-mono text-[11px] font-semibold lowercase opacity-80">
              Súmate
            </p>
            <h2
              id="cta-title"
              className="mt-3 font-display text-3xl font-bold leading-[1.05] tracking-tight md:text-4xl"
            >
              ¿Construyes desde Sinaloa?
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-90 md:text-base">
              Agrega tu startup, consultora, comunidad o perfil y aparece junto
              a los {total} registros que ya están. Es gratis y el directorio es
              abierto.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded border border-accent-foreground bg-accent-foreground px-3 py-2 font-mono text-sm font-semibold text-accent transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-foreground"
              >
                <Plus className="size-4" aria-hidden="true" />
                Agregar registro
              </Link>
              <Link
                href="/directorio"
                className="inline-flex items-center gap-1 font-mono text-sm font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-foreground"
              >
                Ver quién ya está
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </Reveal>
      </div>
    </SectionBlock>
  )
}
