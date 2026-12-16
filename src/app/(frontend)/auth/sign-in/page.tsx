import type { Metadata } from 'next'
import Link from 'next/link'
import { AtlasLogo } from '@/components/layout/AtlasLogo'
import { SignInButton } from '@/components/auth/SignInButton'

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description: 'Inicia sesión en Tech Atlas para administrar tus registros.',
  robots: { index: false },
}

const legalLinkClass =
  'underline decoration-muted/50 underline-offset-2 transition-colors hover:text-accent hover:decoration-accent'

export default function SignInPage() {
  return (
    <div className="flex flex-col items-center text-center">
      <AtlasLogo className="mx-auto mb-6 h-8 w-auto" priority />

      <h1 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
        Iniciar sesión
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-secondary">
        Inicia sesión para administrar tus registros.
      </p>

      <div className="mt-8 w-full">
        <SignInButton />
      </div>

      <p className="mt-6 font-mono text-xs lowercase text-muted">
        Al iniciar sesión, aceptas nuestros{' '}
        <Link href="/terminos" className={legalLinkClass}>
          Términos de uso
        </Link>{' '}
        y nuestro{' '}
        <Link href="/privacidad" className={legalLinkClass}>
          Aviso de privacidad
        </Link>
        .
      </p>
    </div>
  )
}
