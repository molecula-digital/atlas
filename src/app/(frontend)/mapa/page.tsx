import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Map as MapIcon } from 'lucide-react'
import { MapExplorer } from '@/components/maps/MapExplorer'
import { PageHeader } from '@/components/ui/PageHeader'
import { buttonVariants } from '@/components/ui/button-variants'
import { SITE_URL } from '@/config'
import { buildCityStats } from '@/lib/city-stats'
import { getEntryCounts } from '@/lib/entry-counts'

export const revalidate = 3600

const TITLE = 'Mapa de Sinaloa'
const DESCRIPTION =
  'Explora el ecosistema tech de Sinaloa municipio por municipio: cuántos registros hay, qué tipos de proyecto concentra cada uno y su directorio local.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/mapa` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/mapa`,
  },
  twitter: { card: 'summary_large_image' },
}

export default async function MapPage() {
  const counts = await getEntryCounts()
  const cities = buildCityStats(counts)
  const located = cities.reduce((sum, city) => sum + city.total, 0)
  const unlocated = Math.max(0, counts.total - located)
  const total = counts.total.toLocaleString('es-MX')

  return (
    <section className="mx-auto max-w-4xl">
      <PageHeader
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Mapa' }]}
        icon={MapIcon}
        label={`(${cities.length}) municipios`}
        title="Mapa de Sinaloa"
        description={`Explora dónde se concentran los ${total} registros del directorio, mira qué tipos de proyecto forman cada municipio y salta a su directorio local.`}
        actions={
          <Link
            href="/directorio"
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            Ver el directorio completo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />
      <MapExplorer cities={cities} total={counts.total} unlocated={unlocated} />
    </section>
  )
}
