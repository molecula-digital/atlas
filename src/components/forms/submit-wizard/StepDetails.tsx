import {
  STAGE_OPTIONS,
  TEAM_SIZE_OPTIONS,
  SECTOR_OPTIONS,
  MEETUP_FREQUENCY_OPTIONS,
  BUSINESS_MODEL_OPTIONS,
  isStartupLike,
} from '@/config'
import type { StepProps } from './types'
import { CheckboxRow, Field, INPUT_CLASS, Select } from '../fields'
import { StepHeading } from './StepHeading'

export default function StepDetails({ state, setField }: StepProps) {
  const { entryType } = state

  return (
    <div>
      <StepHeading
        title="Detalles"
        description={
          entryType === 'person'
            ? 'Información sobre tu perfil profesional. Todos opcionales.'
            : entryType === 'community'
              ? 'Información sobre tu comunidad. Todos opcionales.'
              : 'Campos específicos según el tipo de registro. Todos opcionales.'
        }
      />
      <div className="space-y-5">
        <Field label="Sector">
          <Select
            value={state.sector}
            onChange={(e) => setField('sector', e.target.value)}
          >
            <option value="">Selecciona</option>
            {SECTOR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        {isStartupLike(entryType as string) && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Año de fundación">
                <input
                  type="number"
                  value={state.foundedYear}
                  onChange={(e) => setField('foundedYear', e.target.value)}
                  placeholder="2024"
                  min="1900"
                  max="2100"
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Tamaño del equipo">
                <Select
                  value={state.teamSize}
                  onChange={(e) => setField('teamSize', e.target.value)}
                >
                  <option value="">Selecciona</option>
                  {TEAM_SIZE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </Field>
              {entryType === 'startup' && (
                <Field label="Etapa">
                  <Select
                    value={state.stage}
                    onChange={(e) => setField('stage', e.target.value)}
                  >
                    <option value="">Selecciona</option>
                    {STAGE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              <Field label="Modelo de negocio">
                <Select
                  value={state.businessModel}
                  onChange={(e) => setField('businessModel', e.target.value)}
                >
                  <option value="">Selecciona</option>
                  {BUSINESS_MODEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Tecnologías" hint="Separadas por coma.">
              <input
                type="text"
                value={state.technologies}
                onChange={(e) => setField('technologies', e.target.value)}
                placeholder="ej. React, Python, AWS"
                className={INPUT_CLASS}
              />
            </Field>
            <CheckboxRow
              id="hiring"
              checked={state.hiring}
              onChange={(checked) => setField('hiring', checked)}
              title="Está contratando"
              description="Muestra que tienes vacantes abiertas."
            />
            {state.hiring && (
              <Field label="URL de vacantes">
                <input
                  type="url"
                  value={state.hiringUrl}
                  onChange={(e) => setField('hiringUrl', e.target.value)}
                  placeholder="https://tu-empresa.com/careers"
                  className={INPUT_CLASS}
                />
              </Field>
            )}
          </>
        )}
        {entryType === 'community' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Número de miembros">
              <input
                type="number"
                value={state.memberCount}
                onChange={(e) => setField('memberCount', e.target.value)}
                placeholder="100"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Frecuencia de meetups">
              <Select
                value={state.meetupFrequency}
                onChange={(e) => setField('meetupFrequency', e.target.value)}
              >
                <option value="">Selecciona</option>
                {MEETUP_FREQUENCY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
        {entryType === 'person' && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Rol">
                <input
                  type="text"
                  value={state.role}
                  onChange={(e) => setField('role', e.target.value)}
                  placeholder="ej. Frontend Developer, CTO"
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Empresa">
                <input
                  type="text"
                  value={state.company}
                  onChange={(e) => setField('company', e.target.value)}
                  placeholder="Empresa actual"
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Email de contacto">
                <input
                  type="email"
                  value={state.email}
                  onChange={(e) => setField('email', e.target.value)}
                  placeholder="tu@email.com"
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Portafolio">
                <input
                  type="url"
                  value={state.portfolio}
                  onChange={(e) => setField('portfolio', e.target.value)}
                  placeholder="https://tu-portafolio.com"
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <CheckboxRow
                id="availableForHire"
                checked={state.availableForHire}
                onChange={(checked) => setField('availableForHire', checked)}
                title="Disponible para contratación"
              />
              <CheckboxRow
                id="availableForMentoring"
                checked={state.availableForMentoring}
                onChange={(checked) =>
                  setField('availableForMentoring', checked)
                }
                title="Disponible para mentoría"
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
