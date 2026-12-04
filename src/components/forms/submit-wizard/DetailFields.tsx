import {
  BUSINESS_MODEL_OPTIONS,
  MEETUP_FREQUENCY_OPTIONS,
  SECTOR_OPTIONS,
  STAGE_OPTIONS,
  TEAM_SIZE_OPTIONS,
} from '@/config'
import { CheckboxRow, Field, INPUT_CLASS, Select } from '../fields'
import type { StepProps } from './types'

function OptionSelect({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
}) {
  return (
    <Select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Selecciona</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  )
}

export function SectorField({ state, setField }: StepProps) {
  return (
    <Field label="Sector">
      <OptionSelect
        value={state.sector}
        onChange={(value) => setField('sector', value)}
        options={SECTOR_OPTIONS}
      />
    </Field>
  )
}

export function StartupDetailFields({ state, setField }: StepProps) {
  return (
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
          <OptionSelect
            value={state.teamSize}
            onChange={(value) => setField('teamSize', value)}
            options={TEAM_SIZE_OPTIONS}
          />
        </Field>
        {state.entryType === 'startup' && (
          <Field label="Etapa">
            <OptionSelect
              value={state.stage}
              onChange={(value) => setField('stage', value)}
              options={STAGE_OPTIONS}
            />
          </Field>
        )}
        <Field label="Modelo de negocio">
          <OptionSelect
            value={state.businessModel}
            onChange={(value) => setField('businessModel', value)}
            options={BUSINESS_MODEL_OPTIONS}
          />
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
  )
}

export function CommunityDetailFields({ state, setField }: StepProps) {
  return (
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
        <OptionSelect
          value={state.meetupFrequency}
          onChange={(value) => setField('meetupFrequency', value)}
          options={MEETUP_FREQUENCY_OPTIONS}
        />
      </Field>
    </div>
  )
}

export function PersonDetailFields({ state, setField }: StepProps) {
  return (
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
          onChange={(checked) => setField('availableForMentoring', checked)}
          title="Disponible para mentoría"
        />
      </div>
    </>
  )
}
