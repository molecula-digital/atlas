'use client'

import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button-variants'

interface ErrorFallbackProps {
  error: Error & { digest?: string }
  reset: () => void
  title?: string
  message?: string
}

export function ErrorFallback({
  error,
  reset,
  title = 'Algo salió mal',
  message = 'Ocurrió un error inesperado. Por favor intenta de nuevo.',
}: ErrorFallbackProps) {
  return (
    <div className="flex flex-1 items-center justify-center py-16 md:py-24">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <span className="mb-6 flex size-14 items-center justify-center rounded-xl border border-border bg-card">
          <AlertTriangle className="size-6 text-accent" aria-hidden="true" />
        </span>

        <p className="mb-3 font-mono text-xs lowercase text-muted">
          error / inesperado
        </p>

        <h1 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary md:text-4xl">
          {title}
        </h1>

        <p className="mt-3 text-[15px] leading-relaxed text-secondary">
          {message}
        </p>

        {process.env.NODE_ENV === 'development' && error.message && (
          <pre className="mt-6 w-full overflow-x-auto rounded-xl border border-border bg-card p-4 text-left font-mono text-xs text-muted">
            {error.message}
          </pre>
        )}

        {error.digest && (
          <p className="mt-6 font-mono text-xs lowercase text-muted">
            referencia: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className={buttonVariants({ variant: 'primary', size: 'lg' })}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reintentar
          </button>
          <Link
            href="/"
            className={buttonVariants({ variant: 'secondary', size: 'lg' })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
