import Image from 'next/image'
import { Heart } from 'lucide-react'
import {
  ENTRY_TYPE_CONFIG,
  ENTRY_TYPES,
  NEWSLETTER,
  SITE_TITLE,
  SOCIAL_LINKS,
} from '@/config'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { SIGNUP_SURFACE, WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { SignupLink } from '@/components/auth/SignupLink'
import { TrackedNavLink } from '@/components/layout/TrackedNavLink'
import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup'
import { SiteFrame } from '@/components/layout/SiteFrame'
import { Eyebrow } from '@/components/design/Eyebrow'
import { StatusPill } from '@/components/design/StatusPill'
import { Watermark } from '@/components/design/Watermark'

const EXPLORE_LINKS = [
  { href: '/directorio', label: 'Explorar' },
  { href: '/mapa', label: 'Mapa' },
  { href: '/eventos', label: 'Eventos' },
  { href: '/noticias', label: 'Noticias' },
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
      <Eyebrow className="mb-3">{title}</Eyebrow>
      <ul className="space-y-2">{children}</ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 mt-12">
      <div className="sheet-dark dark relative overflow-hidden rounded-t-[2rem] sm:rounded-t-[2.5rem]">
        <SiteFrame className="pt-8 pb-6 md:pt-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
            <div className="min-w-0">
              <TrackedNavLink
                href="/"
                location="footer"
                destination="inicio"
                aria-label={`${SITE_TITLE} — inicio`}
                className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <Image
                  src="/atlas-dark-bg.png"
                  alt={SITE_TITLE}
                  width={393}
                  height={109}
                  className="h-8 w-auto"
                />
              </TrackedNavLink>
              <p className="mt-6 max-w-md font-footer text-2xl font-bold leading-[1.05] tracking-tight text-primary md:text-3xl">
                El ecosistema tech de Sinaloa, hecho por su comunidad.
              </p>
              <StatusPill className="mt-4">
                Directorio abierto · código abierto
              </StatusPill>

              <div className="mt-8 max-w-sm">
                <Eyebrow className="mb-1">{NEWSLETTER.title}</Eyebrow>
                <p className="mb-3 text-sm leading-relaxed text-secondary">
                  {NEWSLETTER.description}
                </p>
                <NewsletterSignup source="footer" variant="compact" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
              <Column title="directorio">
                {ENTRY_TYPES.map((type) => (
                  <li key={type}>
                    <TrackedNavLink
                      href={`/${ENTRY_TYPE_CONFIG[type].slug}`}
                      location="footer"
                      destination={ENTRY_TYPE_CONFIG[type].slug}
                      className={linkClass}
                    >
                      {ENTRY_TYPE_CONFIG[type].labelPlural}
                    </TrackedNavLink>
                  </li>
                ))}
              </Column>
              <Column title="explora">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    <TrackedNavLink
                      href={link.href}
                      location="footer"
                      destination={link.href.slice(1)}
                      className={linkClass}
                    >
                      {link.label}
                    </TrackedNavLink>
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
                    <TrackedNavLink
                      external
                      href={link.url}
                      location="footer"
                      destination={link.platform}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      GitHub
                    </TrackedNavLink>
                  </li>
                ))}
                <li>
                  <TrackedNavLink
                    href="/comunidad"
                    location="footer"
                    destination="comunidad"
                    className={linkClass}
                  >
                    Fotos
                  </TrackedNavLink>
                </li>
                <li>
                  <SignupLink
                    surface={SIGNUP_SURFACE.footer}
                    className={linkClass}
                  >
                    Agrega tu perfil
                  </SignupLink>
                </li>
              </Column>
            </div>
          </div>

          <Watermark className="mt-6 text-[clamp(2.5rem,7vw,5.5rem)]">
            atlas
          </Watermark>

          <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4 font-mono text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1">
              <p>
                &copy; {new Date().getFullYear()} {SITE_TITLE} · Hecho en
                Sinaloa
              </p>
              <span className="hidden text-border sm:inline" aria-hidden="true">
                ·
              </span>
              <TrackedNavLink
                href="/terminos"
                location="footer"
                destination="terminos"
                className="transition-colors hover:text-accent"
              >
                Términos de uso
              </TrackedNavLink>
              <span className="hidden text-border sm:inline" aria-hidden="true">
                ·
              </span>
              <TrackedNavLink
                href="/privacidad"
                location="footer"
                destination="privacidad"
                className="transition-colors hover:text-accent"
              >
                Aviso de privacidad
              </TrackedNavLink>
            </div>
            <a
              href="https://molecula.digital"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-accent"
            >
              Sitio desarrollado por molecula.digital
              <Heart
                className="size-3 text-accent"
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
