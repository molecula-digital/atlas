'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/auth/AuthGuard'
import {
  CITY_SELECT_OPTIONS,
  JOB_TYPE_OPTIONS,
  MODALITY_OPTIONS,
} from '@/config'
import Link from 'next/link'
import { Loader2, Send } from 'lucide-react'
import { PageHeader } from '@/components/ui/PageHeader'
import {
  Field,
  FormActions,
  INPUT_CLASS,
  Notice,
  Select,
  TEXTAREA_CLASS,
} from '@/components/forms/fields'
import { buttonVariants } from '@/components/ui/button-variants'
import { ANALYTICS_EVENTS } from '@/lib/analytics-events'
import { captureJobSubmitted, captureRequestFailed } from '@/lib/analytics'

export default function NewJobPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const data = {
      title: formData.get('title'),
      type: formData.get('type'),
      modality: formData.get('modality'),
      city: formData.get('city') || undefined,
      compensation: formData.get('compensation') || undefined,
      contactUrl: formData.get('contactUrl'),
      description: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [
                {
                  type: 'text',
                  text: formData.get('description') as string,
                  version: 1,
                },
              ],
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
    }

    // Reported on both outcomes so the job board has a funnel at all: until
    // now the only signal a posting produced was the pageview that preceded it.
    // `job_` prefix throughout, matching job_application_started — the same
    // concept under two keys cannot be broken down across the funnel.
    const jobProps = {
      job_type: data.type,
      job_modality: data.modality,
      has_city: Boolean(data.city),
      has_compensation: Boolean(data.compensation),
    }

    try {
      let res: Response
      try {
        res = await fetch('/api/submissions/jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      } catch (err) {
        // Never reached the server, so there is no status to report.
        captureRequestFailed(
          ANALYTICS_EVENTS.jobSubmitFailed,
          { status: null },
          jobProps,
        )
        throw err
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        const reason = typeof err.error === 'string' ? err.error : null
        captureRequestFailed(
          ANALYTICS_EVENTS.jobSubmitFailed,
          { status: res.status, reason },
          jobProps,
        )
        throw new Error(reason || 'Submission failed')
      }

      captureJobSubmitted(jobProps)
      router.push('/dashboard?submitted=job')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl pb-16">
        <PageHeader
          breadcrumb={[
            { label: 'Tu panel', href: '/dashboard' },
            { label: 'Publicar empleo' },
          ]}
          title="Publicar empleo"
          description="Tu oferta será revisada antes de publicarse."
          className="pb-8 md:pb-10"
        />

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8"
        >
          <Field htmlFor="title" label="Título" required>
            <input
              id="title"
              name="title"
              required
              className={INPUT_CLASS}
              placeholder="Ej: Frontend Developer"
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field htmlFor="type" label="Tipo" required>
              <Select id="type" name="type" required>
                {JOB_TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field htmlFor="modality" label="Modalidad" required>
              <Select id="modality" name="modality" required>
                {MODALITY_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field htmlFor="city" label="Ciudad (si aplica)">
              <Select id="city" name="city">
                <option value="">No aplica</option>
                {CITY_SELECT_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field htmlFor="compensation" label="Compensación">
              <input
                id="compensation"
                name="compensation"
                className={INPUT_CLASS}
                placeholder="Ej: $15k/mo, Equity, Voluntario"
              />
            </Field>
          </div>

          <Field htmlFor="contactUrl" label="URL o email de contacto" required>
            <input
              id="contactUrl"
              name="contactUrl"
              required
              className={INPUT_CLASS}
              placeholder="https://... o email@..."
            />
          </Field>

          <Field htmlFor="description" label="Descripción" required>
            <textarea
              id="description"
              name="description"
              required
              rows={6}
              className={TEXTAREA_CLASS}
              placeholder="Describe el puesto, requisitos, beneficios..."
            />
          </Field>

          {error && (
            <Notice tone="error" role="alert">
              {error}
            </Notice>
          )}

          <FormActions>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: 'ghost', size: 'md' })}
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className={buttonVariants({ variant: 'accent', size: 'md' })}
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  Enviar para revisión
                </>
              )}
            </button>
          </FormActions>
        </form>
      </div>
    </AuthGuard>
  )
}
