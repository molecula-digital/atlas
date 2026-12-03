import type { RefObject } from 'react'
import { Loader2 } from 'lucide-react'
import { ENTRY_TYPES, type StepProps, type CityOption } from './types'
import { replaceObjectUrl } from '@/lib/object-url'
import { FILE_INPUT_CLASS, Field, ImagePreview, Notice } from '../fields'
import { StepHeading } from './StepHeading'

interface Props extends StepProps {
  cities: CityOption[]
  logoRef: RefObject<HTMLInputElement | null>
  coverRef: RefObject<HTMLInputElement | null>
}

function handleFilePreview(
  file: File | undefined,
  setField: (field: string, value: unknown) => void,
  field: string,
  current: string | null,
) {
  setField(field, replaceObjectUrl(current, file))
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 px-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="font-mono text-xs lowercase text-muted">{label}</dt>
      <dd className="min-w-0 text-sm break-words text-primary">{value}</dd>
    </div>
  )
}

export default function StepReview({
  state,
  setField,
  cities,
  logoRef,
  coverRef,
}: Props) {
  return (
    <div className="space-y-8">
      <div>
        <StepHeading
          title="Imágenes y envío"
          description="Agrega un logo y una portada, revisa el resumen y envía tu registro."
        />

        <div className="space-y-6">
          <Field label="Logo" optional>
            <input
              ref={logoRef}
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleFilePreview(
                  e.target.files?.[0],
                  setField,
                  'logoPreview',
                  state.logoPreview,
                )
              }
              className={FILE_INPUT_CLASS}
            />
          </Field>
          {state.logoPreview && (
            <ImagePreview
              src={state.logoPreview}
              alt="Vista previa del logo"
              variant="logo"
              unoptimized
              removeLabel="Quitar logo"
              onRemove={() => {
                setField('logoPreview', null)
                if (logoRef.current) logoRef.current.value = ''
              }}
            />
          )}
          <Field label="Imagen de portada" optional>
            <input
              ref={coverRef}
              type="file"
              accept="image/*"
              onChange={(e) =>
                handleFilePreview(
                  e.target.files?.[0],
                  setField,
                  'coverPreview',
                  state.coverPreview,
                )
              }
              className={FILE_INPUT_CLASS}
            />
          </Field>
          {state.coverPreview && (
            <ImagePreview
              src={state.coverPreview}
              alt="Vista previa de la portada"
              variant="cover"
              unoptimized
              removeLabel="Quitar portada"
              onRemove={() => {
                setField('coverPreview', null)
                if (coverRef.current) coverRef.current.value = ''
              }}
            />
          )}
        </div>
      </div>

      {/* Upload status */}
      {state.uploadingImages && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/8 px-4 py-3 text-sm text-accent"
        >
          <Loader2
            className="size-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          Subiendo imágenes…
        </div>
      )}

      {state.uploadError && (
        <Notice tone="error" title="Error al subir imágenes" role="alert">
          {state.uploadError}
        </Notice>
      )}

      {/* Review summary */}
      <div>
        <p className="mb-3 font-mono text-xs lowercase text-muted">resumen</p>
        <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          <SummaryRow
            label="Tipo"
            value={ENTRY_TYPES.find((t) => t.type === state.entryType)?.label}
          />
          <SummaryRow label="Nombre" value={state.name} />
          {state.tagline && (
            <SummaryRow label="Tagline" value={state.tagline} />
          )}
          <SummaryRow
            label="Municipio"
            value={cities.find((m) => m.id === state.city)?.name}
          />
          {state.website && <SummaryRow label="Web" value={state.website} />}
          {state.tags.length > 0 && (
            <SummaryRow label="Etiquetas" value={state.tags.join(', ')} />
          )}
        </dl>
      </div>
    </div>
  )
}
