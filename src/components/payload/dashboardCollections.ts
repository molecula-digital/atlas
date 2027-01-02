import { Briefcase, Building2, CalendarDays, Newspaper } from 'lucide-react'

/** Collections the dashboard summarizes, in display order. */
export const DASHBOARD_COLLECTIONS = [
  {
    slug: 'entries',
    singular: 'Registro',
    plural: 'Registros',
    description: 'Startups, empresas, comunidades y personas',
    Icon: Building2,
  },
  {
    slug: 'news',
    singular: 'Noticia',
    plural: 'Noticias',
    description: 'Artículos, noticias y actualizaciones',
    Icon: Newspaper,
  },
  {
    slug: 'events',
    singular: 'Evento',
    plural: 'Eventos',
    description: 'Eventos y meetups de la comunidad',
    Icon: CalendarDays,
  },
  {
    slug: 'jobs',
    singular: 'Empleo',
    plural: 'Empleos',
    description: 'Ofertas de empleo y oportunidades',
    Icon: Briefcase,
  },
] as const

export type DashboardCollectionSlug =
  (typeof DASHBOARD_COLLECTIONS)[number]['slug']

export const COLLECTION_SINGULAR: Record<string, string> = Object.fromEntries(
  DASHBOARD_COLLECTIONS.map((c) => [c.slug, c.singular]),
)
