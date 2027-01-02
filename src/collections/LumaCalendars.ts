import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../access/roles'
import { LumaApiError, resolveCalendarId } from '../lib/luma/client'
import { syncAllEnabledLumaCalendars, syncLumaCalendar } from '../lib/luma/sync'
import type { LumaCalendar } from '../payload-types'

const CALENDAR_ID_PATTERN = /^cal-[A-Za-z0-9]+$/

/**
 * A calendar that was just added (or pointed at another Luma calendar) is
 * imported right away instead of waiting for the next cron run. It runs in the
 * background: a calendar with many past events takes a while, and the save
 * should not wait for it. The result lands in `lastSyncStatus`.
 */
const syncNewCalendar: CollectionAfterChangeHook<LumaCalendar> = ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  const changedCalendar =
    operation === 'create' || previousDoc?.calendarId !== doc.calendarId
  if (!changedCalendar || !doc.enabled) return doc

  void syncLumaCalendar(req.payload, {
    id: doc.id,
    name: doc.name,
    calendarId: doc.calendarId,
    enabled: doc.enabled,
    syncPast: doc.syncPast,
    autoPublish: doc.autoPublish,
  }).catch((err) =>
    req.payload.logger.error({ err, msg: `Luma sync failed for ${doc.name}` }),
  )
  return doc
}

export const LumaCalendars: CollectionConfig = {
  slug: 'luma-calendars',
  labels: { singular: 'Calendario Luma', plural: 'Calendarios Luma' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: [
      'name',
      'calendarId',
      'enabled',
      'lastSyncedAt',
      'lastSyncStatus',
    ],
    listSearchableFields: ['name', 'calendarId'],
    description:
      'Calendarios públicos de Luma a sincronizar con Eventos. Puedes conectar varios; cada uno se importa por su calendar id (cal-…).',
    group: 'Integraciones',
    components: {
      beforeListTable: [
        '/src/components/payload/LumaSyncAllButton#LumaSyncAllButton',
      ],
    },
  },
  hooks: {
    afterChange: [syncNewCalendar],
  },
  access: {
    create: isAdminOrEditor,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  endpoints: [
    {
      // Same run as the Coolify cron, but from a CMS session instead of
      // CRON_SECRET, for the "Sincronizar todos" button on the list.
      path: '/sync-all',
      method: 'post',
      handler: async (req) => {
        const role = (req.user as { role?: string } | null)?.role
        if (role !== 'admin' && role !== 'editor') {
          return Response.json({ error: 'Forbidden' }, { status: 403 })
        }
        const result = await syncAllEnabledLumaCalendars(req.payload)
        return Response.json({ ok: result.totals.failed === 0, ...result })
      },
    },
    {
      path: '/:id/sync',
      method: 'post',
      handler: async (req) => {
        if (!req.user) {
          return Response.json({ error: 'Forbidden' }, { status: 403 })
        }

        const rawId = req.routeParams?.id
        const id = Array.isArray(rawId) ? rawId[0] : rawId
        if (id == null || id === '') {
          return Response.json({ error: 'Missing id' }, { status: 400 })
        }

        const doc = await req.payload.findByID({
          collection: 'luma-calendars',
          id,
          depth: 0,
        })

        if (!doc) {
          return Response.json({ error: 'Not found' }, { status: 404 })
        }

        const result = await syncLumaCalendar(req.payload, {
          id: doc.id,
          name: doc.name,
          calendarId: doc.calendarId,
          enabled: doc.enabled,
          syncPast: doc.syncPast,
          autoPublish: doc.autoPublish,
        })

        return Response.json({ ok: true, result })
      },
    },
  ],
  fields: [
    {
      name: 'name',
      label: 'Nombre',
      type: 'text',
      required: true,
      admin: {
        description: 'Nombre interno (ej. Gina, Atlas Culiacán).',
      },
    },
    {
      name: 'calendarId',
      label: 'Calendario de Luma',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          'Pega el enlace del calendario en Luma (luma.com/tu-calendario) o su ID cal-…. Al guardar se convierte en el ID.',
      },
      validate: (value: unknown) => {
        if (typeof value !== 'string' || !value.trim()) {
          return 'El calendario es obligatorio'
        }
        if (!CALENDAR_ID_PATTERN.test(value.trim())) {
          return 'No encontramos ese calendario en Luma. Revisa el enlace (luma.com/…) o usa su ID cal-…'
        }
        return true
      },
      hooks: {
        // Runs before validate, so a pasted URL or slug is already the
        // cal-… id when the pattern check above sees it.
        beforeValidate: [
          async ({ value }) => {
            if (typeof value !== 'string' || !value.trim()) return value
            const trimmed = value.trim()
            if (CALENDAR_ID_PATTERN.test(trimmed)) return trimmed
            try {
              return (await resolveCalendarId(trimmed))?.calendarId ?? trimmed
            } catch (err) {
              // Luma unreachable: keep the input so validation explains it.
              if (err instanceof LumaApiError) return trimmed
              throw err
            }
          },
        ],
      },
    },
    {
      name: 'enabled',
      label: 'Activo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Si está apagado, el cron y la sync global lo omiten.',
      },
    },
    {
      name: 'syncPast',
      label: 'Sincronizar pasados',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Incluye eventos pasados del calendario además de los próximos.',
      },
    },
    {
      name: 'autoPublish',
      label: 'Publicar automáticamente',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description:
          'Los eventos importados quedan publicados. Desactiva para crear borradores.',
      },
    },
    {
      name: 'lastSyncedAt',
      label: 'Última sincronización',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'lastSyncStatus',
      label: 'Estado de sync',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Resumen de la última corrida.',
      },
    },
    {
      name: 'syncNow',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '/src/components/payload/LumaSyncButton#LumaSyncButton',
        },
      },
    },
    {
      name: 'notes',
      label: 'Notas',
      type: 'textarea',
      admin: {
        description: 'Notas internas (opcional).',
      },
    },
  ],
}
