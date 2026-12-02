import type { Metadata } from 'next'
import { Newspaper } from 'lucide-react'
import { PageHero } from '@/components/ui/PageHero'
import { getPayloadClient } from '@/lib/payload'
import { SITE_URL } from '@/config'
import NoticiasContent from './NoticiasContent'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Noticias del ecosistema tecnológico de Sinaloa.',
  alternates: { canonical: `${SITE_URL}/noticias` },
  openGraph: {
    title: 'Noticias',
    description: 'Noticias del ecosistema tecnológico de Sinaloa.',
    url: `${SITE_URL}/noticias`,
  },
  twitter: { card: 'summary_large_image' },
}

/** Published articles per category, for the filter chips. */
async function getCategoryCounts() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'news',
    where: { _status: { equals: 'published' } },
    select: { category: true },
    pagination: false,
    depth: 0,
  })
  const counts: Record<string, number> = {}
  for (const doc of result.docs) {
    if (doc.category) counts[doc.category] = (counts[doc.category] ?? 0) + 1
  }
  return { counts, total: result.docs.length }
}

export default async function NoticiasPage() {
  const { counts, total } = await getCategoryCounts()

  return (
    <section>
      <PageHero
        icon={Newspaper}
        title={
          <>
            Noticias del
            <br />
            ecosistema tech
          </>
        }
        description="Lanzamientos, convocatorias y movimientos del ecosistema tecnológico de Sinaloa, en un solo lugar."
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Noticias' }]}
      />
      <NoticiasContent counts={counts} total={total} />
    </section>
  )
}
