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
import { cn } from '@/lib/utils'
import styles from './footer.module.css'

const COLS = 72
const ROWS = 8
const CELL = 20
const SIZE = 16

/**
 * Band of accent squares above the footer, dense on the left and thinning out
 * to the right. Built once per server process from a fixed seed, as one path
 * per shade, so it is a few KB of static SVG and no client code.
 */
const MOSAIC = (() => {
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const shades = ['', '', '']
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      // Lower rows sit closer to the sheet, so they stay a little denser.
      const fade = Math.pow(1 - col / COLS, 1.6) * (0.75 + (row / ROWS) * 0.35)
      if (random() > fade) continue
      const x = col * CELL
      const y = row * CELL
      shades[Math.floor(random() * 3)] += `M${x} ${y}h${SIZE}v${SIZE}h-${SIZE}z`
    }
  }
  return shades
})()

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
      <p className="mb-4 font-mono text-xs lowercase text-muted">{title}</p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative z-10 mt-16">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
        preserveAspectRatio="xMinYMax slice"
        className={cn(styles.mosaic, 'h-20 sm:h-28 lg:h-36')}
      >
        <path d={MOSAIC[0]} fill="currentColor" fillOpacity={0.3} />
        <path d={MOSAIC[1]} fill="currentColor" fillOpacity={0.55} />
        <path d={MOSAIC[2]} fill="currentColor" fillOpacity={0.85} />
      </svg>

      <div
        className={cn(
          styles.sheet,
          'dark relative -mt-6 overflow-hidden rounded-t-[2rem] sm:-mt-8 sm:rounded-t-[2.5rem]',
        )}
      >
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
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-xs text-secondary">
                <span
                  className="size-1.5 rounded-full bg-accent"
                  aria-hidden="true"
                />
                Directorio abierto · código abierto
              </p>

              <div className="mt-10 max-w-sm">
                <p className="mb-1 font-mono text-xs lowercase text-muted">
                  {NEWSLETTER.title.toLowerCase()}
                </p>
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

          <p
            aria-hidden="true"
            className={cn(
              styles.watermark,
              'pointer-events-none mt-16 select-none font-display font-bold',
            )}
          >
            atlas
          </p>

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
