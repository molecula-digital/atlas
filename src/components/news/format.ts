/**
 * Short es-MX date for news metadata: "22 nov 2026". Pinned to Sinaloa's
 * time zone so the server and the browser print the same day.
 */
export function formatNewsDate(isoDate: string): string {
  return new Date(isoDate)
    .toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'America/Mazatlan',
    })
    .replace(/\./g, '')
}
