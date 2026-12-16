import type { CSSProperties } from 'react'

export const ADMIN_TIMEZONE = 'America/Mazatlan'

const dateFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeZone: ADMIN_TIMEZONE,
})

const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: ADMIN_TIMEZONE,
})

export function formatDate(value: Date | string | null | undefined): string {
  return value ? dateFormat.format(new Date(value)) : '—'
}

export function formatDateTime(
  value: Date | string | null | undefined,
): string {
  return value ? dateTimeFormat.format(new Date(value)) : '—'
}

export const card: CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: '10px',
  overflow: 'hidden',
}

export const table: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.875rem',
}

export const headRow: CSSProperties = {
  background: 'var(--theme-elevation-50)',
  borderBottom: '1px solid var(--theme-elevation-150)',
}

export const th: CSSProperties = {
  textAlign: 'left',
  padding: '10px 14px',
  fontWeight: 600,
  color: 'var(--theme-elevation-600)',
  whiteSpace: 'nowrap',
}

export const row: CSSProperties = {
  borderBottom: '1px solid var(--theme-elevation-100)',
}

export const td: CSSProperties = {
  padding: '10px 14px',
  verticalAlign: 'middle',
}

export const muted: CSSProperties = {
  color: 'var(--theme-elevation-500)',
}

export const link: CSSProperties = {
  color: 'var(--theme-text)',
  textDecoration: 'none',
  fontWeight: 500,
}

export const sectionTitle: CSSProperties = {
  fontSize: '1rem',
  fontWeight: 600,
  margin: '0 0 12px',
}

export function tag(tone: 'neutral' | 'success' | 'warning'): CSSProperties {
  const tones = {
    neutral: {
      background: 'var(--theme-elevation-100)',
      color: 'var(--theme-elevation-800)',
    },
    success: {
      background: 'var(--theme-success-100)',
      color: 'var(--theme-success-800)',
    },
    warning: {
      background: 'var(--theme-warning-100)',
      color: 'var(--theme-warning-800)',
    },
  }
  return {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    whiteSpace: 'nowrap',
    ...tones[tone],
  }
}
