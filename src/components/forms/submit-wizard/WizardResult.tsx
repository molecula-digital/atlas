import { AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button-variants'
import { ArrowChip } from '@/components/ui/ArrowChip'

export function WizardSuccess({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div className="flex flex-col items-center py-12 text-center md:py-16">
      <span className="mb-6 flex size-14 items-center justify-center rounded-xl border border-border bg-card">
        <CheckCircle className="size-6 text-accent" aria-hidden="true" />
      </span>
      <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
        {title}
      </h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-secondary">
        {message}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/directorio"
          className={buttonVariants({ variant: 'primary', size: 'lg' })}
        >
          Ver directorio
          <ArrowChip />
        </Link>
        <Link
          href="/dashboard"
          className={buttonVariants({ variant: 'outline', size: 'lg' })}
        >
          Volver a tu panel
        </Link>
      </div>
    </div>
  )
}

export function WizardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center py-12 text-center md:py-16">
      <span className="mb-6 flex size-14 items-center justify-center rounded-xl border border-border bg-card">
        <AlertCircle
          className="size-6 text-red-600 dark:text-red-400"
          aria-hidden="true"
        />
      </span>
      <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
        Error al enviar
      </h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-secondary">
        Hubo un problema al enviar tu registro. Por favor intenta de nuevo.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={buttonVariants({
          variant: 'primary',
          size: 'lg',
          className: 'mt-8',
        })}
      >
        Intentar de nuevo
      </button>
    </div>
  )
}
