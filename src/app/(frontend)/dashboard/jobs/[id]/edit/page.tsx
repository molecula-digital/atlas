'use client'

import { useParams, useRouter } from 'next/navigation'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  CITY_SELECT_OPTIONS,
  JOB_TYPE_OPTIONS,
  MODALITY_OPTIONS,
} from '@/config'
import { XCircle, Save, Loader2 } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  Field,
  FormActions,
  INPUT_CLASS,
  Notice,
  Select,
  TEXTAREA_CLASS,
} from '@/components/forms/fields'
import { useJobEditor } from './useJobEditor'

const BREADCRUMB = [
  { label: 'Tu panel', href: '/dashboard' },
  { label: 'Mis empleos', href: '/dashboard' },
  { label: 'Editar' },
]

export default function EditJobPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const {
    job,
    values,
    setField,
    loading,
    loadError,
    saveError,
    saving,
    saved,
    save,
  } = useJobEditor(id)

  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl pb-16">
        {loading && (
          <div className="animate-pulse space-y-6" aria-hidden="true">
            <div className="h-3 w-48 rounded-full bg-elevated" />
            <div className="h-10 w-72 max-w-full rounded-xl bg-elevated" />
            <div className="h-64 rounded-2xl bg-elevated" />
          </div>
        )}

        {loadError && !loading && (
          <>
            <PageHeader breadcrumb={BREADCRUMB} title="Editar empleo" />
            <EmptyState
              icon={XCircle}
              title="No pudimos cargar el empleo"
              subtitle={loadError}
              className="rounded-2xl border border-border bg-card py-14"
              action={
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className={buttonVariants({ variant: 'primary', size: 'md' })}
                >
                  Volver a tu panel
                </button>
              }
            />
          </>
        )}

        {!loading && !loadError && job && (
          <>
            <PageHeader
              breadcrumb={BREADCRUMB}
              label="editar empleo"
              title={job.title || 'Editar empleo'}
              description={
                <span className="font-mono text-xs lowercase text-muted">
                  /empleos/{job.slug}
                </span>
              }
              className="pb-8 md:pb-10"
            />

            {(job.moderationNote && job._status === 'draft') || saved ? (
              <div className="mb-8 space-y-3">
                {job.moderationNote && job._status === 'draft' && (
                  <Notice
                    tone="error"
                    icon={XCircle}
                    title="Nota de moderación"
                  >
                    {job.moderationNote}
                  </Notice>
                )}
                {saved && (
                  <Notice
                    tone="success"
                    title="Cambios guardados"
                    role="status"
                  >
                    {job._status === 'published'
                      ? 'Tu empleo ha sido actualizado y los cambios ya están publicados.'
                      : 'Tu empleo ha sido actualizado y será revisado por el equipo de moderación antes de publicarse.'}
                  </Notice>
                )}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                save()
              }}
              className="space-y-5 rounded-2xl border border-border bg-card p-5 md:p-8"
            >
              <Field htmlFor="title" label="Título" required>
                <input
                  id="title"
                  required
                  value={values.title}
                  onChange={(e) => setField('title', e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="Ej: Frontend Developer"
                />
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field htmlFor="type" label="Tipo" required>
                  <Select
                    id="type"
                    required
                    value={values.type}
                    onChange={(e) => setField('type', e.target.value)}
                  >
                    {JOB_TYPE_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field htmlFor="modality" label="Modalidad" required>
                  <Select
                    id="modality"
                    required
                    value={values.modality}
                    onChange={(e) => setField('modality', e.target.value)}
                  >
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
                  <Select
                    id="city"
                    value={values.city}
                    onChange={(e) => setField('city', e.target.value)}
                  >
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
                    value={values.compensation}
                    onChange={(e) => setField('compensation', e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="Ej: $15k/mo, Equity, Voluntario"
                  />
                </Field>
              </div>

              <Field
                htmlFor="contactUrl"
                label="URL o email de contacto"
                required
              >
                <input
                  id="contactUrl"
                  required
                  value={values.contactUrl}
                  onChange={(e) => setField('contactUrl', e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="https://... o email@..."
                />
              </Field>

              <Field htmlFor="description" label="Descripción" required>
                <textarea
                  id="description"
                  required
                  rows={6}
                  value={values.description}
                  onChange={(e) => setField('description', e.target.value)}
                  className={TEXTAREA_CLASS}
                  placeholder="Describe el puesto, requisitos, beneficios..."
                />
              </Field>

              {saveError && (
                <Notice tone="error" role="status">
                  {saveError}
                </Notice>
              )}

              <FormActions>
                <button
                  type="button"
                  onClick={() => router.push('/dashboard')}
                  className={buttonVariants({ variant: 'ghost', size: 'md' })}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={
                    saving ||
                    !values.title.trim() ||
                    !values.type ||
                    !values.modality ||
                    !values.contactUrl.trim()
                  }
                  className={buttonVariants({
                    variant: 'accent',
                    size: 'md',
                  })}
                >
                  {saving ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Save className="size-4" aria-hidden="true" />
                  )}
                  {saving ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </FormActions>
            </form>
          </>
        )}
      </div>
    </AuthGuard>
  )
}
