import Link from 'next/link'
import { WHATSAPP_URL } from '@/config'

/** Slim notice strip above the content (currently not mounted anywhere). */
export function InfoBanner() {
  return (
    <div className="w-full border-b border-border bg-card px-4 py-2 text-center">
      <p className="font-mono text-xs lowercase text-muted">
        Estás visitando la nueva versión del Atlas
        <span className="hidden md:inline">{' · '}</span>
        <br className="md:hidden" />
        <Link
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          Únete a la comunidad
        </Link>
      </p>
    </div>
  )
}
