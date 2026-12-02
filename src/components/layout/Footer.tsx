import Image from 'next/image'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import {
  ENTRY_TYPE_CONFIG,
  ENTRY_TYPES,
  NEWSLETTER,
  SITE_TITLE,
  SOCIAL_LINKS,
} from '@/config'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { Eyebrow } from '@/components/design/Eyebrow'
import { Mosaic } from '@/components/design/Mosaic'
import { StatusPill } from '@/components/design/StatusPill'
import { Watermark } from '@/components/design/Watermark'

const EXPLORE_LINKS = [
  { href: '/directorio', label: 'Explorar' },
  { href: '/#map', label: 'Mapa' },
  { href: '/eventos', label: 'Eventos' },
  { href: '/noticias', label: 'Noticias' },
  { href: '/empleos', label: 'Empleos' },
]

const linkClass =
  'text-sm text-primary/85 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function Column({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div>
      <Eyebrow className="mb-4">{title}</Eyebrow>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 mt-16">
      <Mosaic className="h-20 sm:h-28 lg:h-36" />

      <div className="sheet-dark dark relative -mt-6 overflow-hidden rounded-t-[2rem] sm:-mt-8 sm:rounded-t-[2.5rem]">
        <SiteFrame className="pt-14 pb-8 md:pt-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="min-w-0">
              <Link
                href="/"
                aria-label={`${SITE_TITLE} — inicio`}
                className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <Image
                  src="/atlas-dark-bg.png"
                  alt={SITE_TITLE}
                  width={393}
                  height={109}
                  className="h-9 w-auto"
                />
              </Link>
              <p className="mt-8 max-w-md font-display text-3xl font-bold leading-[1.05] tracking-tight text-primary md:text-4xl">
                El ecosistema tech de Sinaloa, hecho por su comunidad.
              </p>
              <StatusPill className="mt-6">
                Directorio abierto · código abierto
              </StatusPill>

              <div className="mt-10 max-w-sm">
                <Eyebrow className="mb-1">{NEWSLETTER.title}</Eyebrow>
                <p className="mb-3 text-sm leading-relaxed text-secondary">
                  {NEWSLETTER.description}
                </p>
                <NewsletterSignup source="footer" variant="compact" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
              <Column title="directorio">
                {ENTRY_TYPES.map((type) => (
                  <li key={type}>
                    <Link
                      href={`/${ENTRY_TYPE_CONFIG[type].slug}`}
                      className={linkClass}
                    >
                      {ENTRY_TYPE_CONFIG[type].labelPlural}
                    </Link>
                  </li>
                ))}
              </Column>
              <Column title="explora">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </Column>
              <Column title="comunidad">
                <li>
                  <WhatsAppJoinLink
                    surface={WHATSAPP_SURFACE.footer}
                    className={linkClass}
                  >
                    Grupo de WhatsApp
                  </WhatsAppJoinLink>
                </li>
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.platform}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      GitHub
                    </a>
                  </li>
                ))}
                <li>
                  <Link href="/comunidad" className={linkClass}>
                    Fotos
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className={linkClass}>
                    Agrega tu perfil
                  </Link>
                </li>
              </Column>
            </div>
          </div>

          <Watermark className="mt-16 text-[clamp(5rem,24vw,19rem)]">
            atlas
          </Watermark>

          <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} {SITE_TITLE} · Hecho en Sinaloa
            </p>
            <a
              href="https://molecula.digital"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
            >
              Sitio desarrollado por molecula.digital
              <Heart
                className="size-3 text-red-500"
                fill="currentColor"
                aria-hidden="true"
              />
            </a>
          </div>
        </SiteFrame>
      </div>
    </footer>
  )
}
