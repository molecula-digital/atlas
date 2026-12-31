import { EVENT_TIMEZONE } from '@/config'

const dateFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeZone: EVENT_TIMEZONE,
})

const dateTimeFormat = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: EVENT_TIMEZONE,
})

export function formatDate(value: Date | string | null | undefined): string {
  return value ? dateFormat.format(new Date(value)) : '—'
}

export function formatDateTime(
  value: Date | string | null | undefined,
): string {
  return value ? dateTimeFormat.format(new Date(value)) : '—'
}
