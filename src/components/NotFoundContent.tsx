import Link from 'next/link'
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  FolderOpen,
  Newspaper,
} from 'lucide-react'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'

const NAV_LINKS = [
  {
    href: '/directorio',
    label: 'Directorio',
    hint: 'startups, comunidades y personas',
    icon: FolderOpen,
  },
  {
    href: '/eventos',
    label: 'Eventos',
    hint: 'meetups, talleres y conferencias',
    icon: CalendarDays,
  },
  {
    href: '/noticias',
    label: 'Noticias',
    hint: 'lo último del ecosistema',
    icon: Newspaper,
  },
  {
    href: '/empleos',
    label: 'Empleos',
    hint: 'vacantes tech en sinaloa',
    icon: Briefcase,
  },
]

/**
 * The 404 body, shared by the frontend route group and the root not-found
 * page. A calm big number, one line of copy, two pill actions and a
 * hairline-ruled grid of the main sections.
 */
export function NotFoundContent() {
  return (
    <div className="flex flex-1 flex-col justify-center py-8 md:py-16">
      <p className="font-mono text-xs lowercase text-muted">error / 404</p>
      <p
        aria-hidden="true"
        className="mt-4 font-sans text-[6.5rem] font-semibold leading-[0.9] tracking-[-0.06em] text-primary sm:text-[9rem] md:text-[11rem]"
      >
        404
      </p>
      <h1 className="mt-6 max-w-2xl text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-4xl">
        No encontramos esta página
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-secondary">
        Es posible que el enlace esté roto o que la página se haya movido.
        Vuelve al inicio o sigue explorando el ecosistema tech de Sinaloa.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className={buttonVariants({ variant: 'primary', size: 'lg' })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver al inicio
        </Link>
        <Link
          href="/directorio"
          className={buttonVariants({ variant: 'secondary', size: 'lg' })}
        >
          Explorar el directorio
          <ArrowChip />
        </Link>
      </div>

      <nav aria-label="Secciones del sitio" className="mt-14 md:mt-20">
        <p className="mb-4 font-mono text-xs lowercase text-muted">
          te puede interesar /
        </p>
        <ul className="grid overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 lg:grid-cols-4">
          {NAV_LINKS.map(({ href, label, hint, icon: Icon }, index) => (
            <li
              key={href}
              className={
                index === 0
                  ? undefined
                  : 'border-t border-border sm:[&:nth-child(2)]:border-t-0 sm:[&:nth-child(even)]:border-l lg:border-t-0 lg:border-l'
              }
            >
              <Link
                href={href}
                className="group flex h-full items-center gap-3 bg-card p-4 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-primary">
                    {label}
                  </span>
                  <span className="block truncate font-mono text-xs lowercase text-muted">
                    {hint}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
