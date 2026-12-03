import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { FaqAccordion } from './FaqAccordion'
import {
  SECTION_LINK_CLASS,
  SectionHeader,
} from '@/components/ui/SectionHeader'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import { Reveal } from '@/components/motion/Reveal'
import { FAQS } from '@/config'

/**
 * FAQ and the closing call to action share one section: the questions people
 * ask before adding themselves sit next to the card that adds them.
 */
export function FaqCtaSection({ total }: { total: number }) {
  return (
    <section aria-labelledby="faq-title" className="mt-14 md:mt-20">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-12">
        <Reveal className="min-w-0">
          <SectionHeader
            id="faq-title"
            label="05 / preguntas"
            title="Preguntas frecuentes"
            description="Sobre el directorio y cómo aparecer en él."
          />
          <FaqAccordion faqs={FAQS} />
        </Reveal>

        <Reveal delay={0.06} className="self-start xl:sticky xl:top-20">
          <aside
            aria-labelledby="cta-title"
            className="rounded-2xl border border-border bg-card p-6 md:p-8"
          >
            <span className="flex size-12 items-center justify-center rounded-xl border border-border bg-elevated text-accent">
              <Plus className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-6 font-mono text-xs lowercase text-muted">
              súmate
            </p>
            <h2
              id="cta-title"
              className="mt-2 font-sans text-2xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-[1.75rem]"
            >
              ¿Construyes desde Sinaloa?
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-secondary">
              Agrega tu startup, consultora, comunidad o perfil y aparece junto
              a los {total} registros que ya están. Es gratis y el directorio es
              abierto.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link
                href="/dashboard"
                className={buttonVariants({ variant: 'accent', size: 'lg' })}
              >
                Agregar registro
                <ArrowChip />
              </Link>
              <Link href="/directorio" className={SECTION_LINK_CLASS}>
                Ver quién ya está
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
