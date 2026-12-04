import type { AdminViewServerProps } from 'payload'
import { Gutter } from '@payloadcms/ui'
import { DraftsTable, type DraftItem } from './DraftsTable'
import { QuickActions } from './QuickActions'

const COLLECTIONS = ['news', 'entries', 'jobs', 'events'] as const

export default async function Dashboard({
  payload,
  user,
}: AdminViewServerProps) {
  const results = await Promise.all(
    COLLECTIONS.map((slug) =>
      payload.find({
        collection: slug,
        where: { _status: { equals: 'draft' } },
        sort: '-updatedAt',
        limit: 15,
        depth: 0,
      }),
    ),
  )

  const drafts: DraftItem[] = COLLECTIONS.flatMap((slug, i) =>
    results[i].docs.map((doc) => {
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
    .slice(0, 15)

  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'usuario'

  return (
    <Gutter>
      <div style={{ paddingTop: 'var(--gutter-h)' }}>
        <div
          style={{
            background: 'var(--theme-elevation-50)',
            borderRadius: '10px',
            padding: '28px 32px',
            marginBottom: '28px',
          }}
        >
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>
            Bienvenido, {displayName}
          </h1>
          <p
            style={{
              margin: '6px 0 0',
              color: 'var(--theme-elevation-600)',
              fontSize: '0.9rem',
            }}
          >
            Panel de administración de Atlas Tech
          </p>
        </div>

        <QuickActions />

        <div>
          <h2
            style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}
          >
            Borradores pendientes
          </h2>
          <DraftsTable drafts={drafts} />
        </div>
      </div>
    </Gutter>
  )
}
