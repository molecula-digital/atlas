import type { Metadata } from 'next'
import Image from 'next/image'
import { SignInButton } from '@/components/auth/SignInButton'

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description:
    'Inicia sesión en Tech Atlas para administrar tus registros y publicar empleos.',
  robots: { index: false },
}

export default function SignInPage() {
  return (
    <div className="flex flex-col items-center text-center">
      {/* App-icon tile: the Atlas globe mark. */}
      <Image
        src="/web-app-manifest-192x192.png"
        alt=""
        width={56}
        height={56}
        priority
        className="mb-6 size-14 rounded-xl border border-border"
      />

      <p className="mb-2 font-mono text-xs lowercase text-muted">
        tech atlas / cuenta
      </p>
      <h1 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
        Iniciar sesión
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-secondary">
        Inicia sesión para administrar tus registros y publicar empleos.
      </p>

      <div className="mt-8 w-full">
        <SignInButton />
      </div>

      <p className="mt-6 font-mono text-xs lowercase text-muted">
        Al iniciar sesión, aceptas nuestros términos de uso.
      </p>
    </div>
  )
}
