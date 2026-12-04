'use client'

import { ArrowLeft, Loader2, Send } from 'lucide-react'
import { useWizardState } from './useWizardState'
import { STEPS, TYPE_COPY, type CityOption } from './types'
import StepTypeSelect from './StepTypeSelect'
import StepBasicInfo from './StepBasicInfo'
import StepDetails from './StepDetails'
import StepLinks from './StepLinks'
import StepReview from './StepReview'
import { WizardError, WizardSuccess } from './WizardResult'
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
      <WizardSuccess
        title={copy?.successTitle ?? 'Registro enviado'}
        message={
          copy?.successMessage ??
          'Tu registro ha sido recibido. Lo revisaremos y lo agregaremos al directorio pronto.'
        }
      />
    )
  }

  if (state.result === 'error') {
    return <WizardError onRetry={clearResult} />
  }

  const total = STEPS.length
  const current = STEPS[state.step]
  const progress = ((state.step + 1) / total) * 100

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-8">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 font-mono text-xs lowercase text-muted">
          <p>
            paso <span className="text-primary">{state.step + 1}</span> de{' '}
            {total} · {current.label}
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
