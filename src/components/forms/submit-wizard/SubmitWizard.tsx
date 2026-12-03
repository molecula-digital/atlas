'use client'

import {
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import Link from 'next/link'
import { useWizardState } from './useWizardState'
import { STEPS, TYPE_COPY, type CityOption } from './types'
import StepTypeSelect from './StepTypeSelect'
import StepBasicInfo from './StepBasicInfo'
import StepDetails from './StepDetails'
import StepLinks from './StepLinks'
import StepReview from './StepReview'
import { buttonVariants } from '@/components/ui/button-variants'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { FormActions } from '../fields'

interface Props {
  cities: CityOption[]
}

export default function SubmitWizard({ cities }: Props) {
  const {
    state,
    setField,
    nextStep,
    prevStep,
    canAdvance,
    submit,
    clearResult,
    logoRef,
    coverRef,
  } = useWizardState()

  const copy = state.entryType ? TYPE_COPY[state.entryType] : null

  if (state.result === 'success') {
    return (
      <div className="flex flex-col items-center py-12 text-center md:py-16">
        <span className="mb-6 flex size-14 items-center justify-center rounded-xl border border-border bg-card">
          <CheckCircle className="size-6 text-accent" aria-hidden="true" />
        </span>
        <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
          {copy?.successTitle ?? 'Registro enviado'}
        </h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-secondary">
          {copy?.successMessage ??
            'Tu registro ha sido recibido. Lo revisaremos y lo agregaremos al directorio pronto.'}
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

  if (state.result === 'error') {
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
          onClick={clearResult}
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

  const total = STEPS.length
  const current = STEPS[state.step]
  const progress = ((state.step + 1) / total) * 100
  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
      {/* Step indicator: "01 / 05" + progress bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 font-mono text-xs lowercase text-muted">
          <p>
            <span className="text-primary">{pad(state.step + 1)}</span> /{' '}
            {pad(total)} · {current.label}
          </p>
          {state.step < total - 1 && (
            <p className="hidden sm:block">
              sigue: {STEPS[state.step + 1].label}
            </p>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={`Paso ${state.step + 1} de ${total}: ${current.label}`}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={state.step + 1}
          className="h-1 overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step content */}
      {state.step === 0 && <StepTypeSelect state={state} setField={setField} />}
      {state.step >= 1 && state.step <= 3 && (
        <div className="rounded-2xl border border-border bg-card p-5 md:p-8">
          {state.step === 1 && (
            <StepBasicInfo state={state} setField={setField} cities={cities} />
          )}
          {state.step === 2 && (
            <StepDetails state={state} setField={setField} />
          )}
          {state.step === 3 && <StepLinks state={state} setField={setField} />}
        </div>
      )}
      {state.step === 4 && (
        <StepReview
          state={state}
          setField={setField}
          cities={cities}
          logoRef={logoRef}
          coverRef={coverRef}
        />
      )}

      {/* Navigation */}
      <FormActions>
        {state.step > 0 ? (
          <button
            type="button"
            onClick={prevStep}
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Anterior
          </button>
        ) : (
          <div />
        )}

        {state.step < total - 1 ? (
          <button
            type="button"
            onClick={nextStep}
            disabled={!canAdvance}
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Siguiente
            <ArrowChip />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={state.submitting}
            className={buttonVariants({ variant: 'accent', size: 'md' })}
          >
            {state.uploadingImages ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Subiendo imágenes…
              </>
            ) : state.submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Enviando…
              </>
            ) : (
              <>
                <Send className="size-4" aria-hidden="true" />
                Enviar
              </>
            )}
          </button>
        )}
      </FormActions>
    </form>
  )
}
