import type { AdminViewServerProps } from 'payload'
import { Gutter } from '@payloadcms/ui'
import { FileClock } from 'lucide-react'
import { DASHBOARD_COLLECTIONS } from './dashboardCollections'
import { DraftsTable, type DraftItem } from './DraftsTable'
import { QuickActions } from './QuickActions'

const DRAFTS_SHOWN = 15

export default async function Dashboard({
  payload,
  user,
}: AdminViewServerProps) {
  const [drafts, published] = await Promise.all([
    Promise.all(
      DASHBOARD_COLLECTIONS.map(({ slug }) =>
        payload.find({
          collection: slug,
          where: { _status: { equals: 'draft' } },
          sort: '-updatedAt',
          limit: DRAFTS_SHOWN,
          depth: 0,
        }),
      ),
    ),
    Promise.all(
      DASHBOARD_COLLECTIONS.map(({ slug }) =>
        payload.count({
          collection: slug,
          where: { _status: { equals: 'published' } },
        }),
      ),
    ),
  ])

  const recentDrafts: DraftItem[] = DASHBOARD_COLLECTIONS.flatMap(
    ({ slug }, i) =>
      drafts[i].docs.map((doc) => {
        const d = doc as unknown as Record<string, unknown>
        return {
          id: d.id as number | string,
          collection: slug,
          title: (d.title as string) || (d.name as string) || `#${d.id}`,
          updatedAt: d.updatedAt as string,
        }
      }),
  )
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, DRAFTS_SHOWN)

  const totalDrafts = drafts.reduce((sum, result) => sum + result.totalDocs, 0)
  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'usuario'

  return (
    <Gutter>
      <div className="atlas-view">
        <header className="atlas-header">
          <div className="atlas-header__text">
            <p className="atlas-label">panel de tech atlas</p>
            <h1 className="atlas-title">Hola, {displayName}</h1>
            <p className="atlas-description">
              {totalDrafts === 0
                ? 'No hay borradores esperando revisión.'
                : `${totalDrafts} ${totalDrafts === 1 ? 'borrador espera' : 'borradores esperan'} revisión.`}
            </p>
          </div>
          <QuickActions />
        </header>

        <div className="atlas-stats">
          {DASHBOARD_COLLECTIONS.map(({ slug, plural, Icon }, i) => (
            <a
              key={slug}
              href={`/admin/collections/${slug}`}
              className="atlas-stat"
            >
              <span className="atlas-stat__top">
                <span className="atlas-meta">{plural}</span>
                <span className="atlas-icon-tile">
                  <Icon size={16} aria-hidden="true" />
                </span>
              </span>
              <span>
                <span className="atlas-stat__value">
                  {published[i].totalDocs}
                </span>
                <span className="atlas-stat__hint">
                  {drafts[i].totalDocs > 0
                    ? `publicados · ${drafts[i].totalDocs} en borrador`
                    : 'publicados'}
                </span>
              </span>
            </a>
          ))}
        </div>

        <section>
          <div className="atlas-section-header">
            <span className="atlas-icon-tile">
              <FileClock size={16} aria-hidden="true" />
            </span>
            <h2 className="atlas-section-title">Borradores pendientes</h2>
          </div>
          <DraftsTable drafts={recentDrafts} />
        </section>
      </div>
    </Gutter>
  )
}
