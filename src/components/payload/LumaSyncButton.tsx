'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type SyncResult = {
  created: number
  updated: number
  skipped: number
  failed: number
  errors: string[]
}

/**
 * Sidebar button on a Luma calendar: imports its events now and refreshes the
 * form so "Última sincronización" and "Estado de sync" show the new run.
 */
export function LumaSyncButton() {
  const { id } = useDocumentInfo()
  const router = useRouter()
  const [running, setRunning] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (!id) {
    return (
      <p className="field-description">
        Se sincroniza automáticamente al guardar.
      </p>
    )
  }

  async function sync() {
    setRunning(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/luma-calendars/${id}/sync`, {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await res.json().catch(() => ({}))) as {
        result?: SyncResult
        error?: string
      }
      if (!res.ok || !data.result) {
        setMessage(data.error ?? `Error ${res.status}`)
        return
      }
      const r = data.result
      setMessage(
        `${r.created} nuevos, ${r.updated} actualizados, ${r.skipped} bloqueados` +
          (r.failed ? `, ${r.failed} con error` : ''),
      )
      router.refresh()
    } catch {
      setMessage('No se pudo conectar con el servidor')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="field-type">
      <Button
        buttonStyle="secondary"
        disabled={running}
        onClick={sync}
        size="medium"
      >
        {running ? 'Sincronizando…' : 'Sincronizar ahora'}
      </Button>
      {message && <p className="field-description">{message}</p>}
    </div>
  )
}
