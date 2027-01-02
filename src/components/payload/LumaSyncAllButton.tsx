'use client'

import { Button } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Totals = {
  created: number
  updated: number
  skipped: number
  failed: number
}

/**
 * Above the Luma calendars list: runs the same sync as the cron for every
 * enabled calendar, then refreshes the list so each row shows its new status.
 */
export function LumaSyncAllButton() {
  const router = useRouter()
  const [running, setRunning] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function syncAll() {
    setRunning(true)
    setMessage(null)
    try {
      const res = await fetch('/api/luma-calendars/sync-all', {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await res.json().catch(() => ({}))) as {
        calendars?: unknown[]
        totals?: Totals
        error?: string
      }
      if (!res.ok || !data.totals) {
        setMessage(data.error ?? `Error ${res.status}`)
        return
      }
      const t = data.totals
      setMessage(
        `${data.calendars?.length ?? 0} calendarios: ${t.created} nuevos, ${t.updated} actualizados, ${t.skipped} bloqueados` +
          (t.failed ? `, ${t.failed} con error (revisa "Estado de sync")` : ''),
      )
      router.refresh()
    } catch {
      setMessage('No se pudo conectar con el servidor')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        flexWrap: 'wrap',
        marginBottom: '1rem',
      }}
    >
      <Button
        buttonStyle="secondary"
        disabled={running}
        margin={false}
        onClick={syncAll}
        size="medium"
      >
        {running ? 'Sincronizando…' : 'Sincronizar todos'}
      </Button>
      {message && <span className="field-description">{message}</span>}
    </div>
  )
}
