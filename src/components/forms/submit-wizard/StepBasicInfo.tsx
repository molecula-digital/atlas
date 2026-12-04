import { TYPE_COPY, type StepProps, type CityOption } from './types'
import { Field, INPUT_CLASS, Select, TEXTAREA_CLASS } from '../fields'
import { StepHeading } from './StepHeading'

interface Props extends StepProps {
  cities: CityOption[]
}

export default function StepBasicInfo({ state, setField, cities }: Props) {
  const copy = state.entryType ? TYPE_COPY[state.entryType] : null

  return (
    <div>
      <StepHeading
        title="Información"
        description="Lo esencial para que la comunidad te encuentre."
      />
      <div className="space-y-5">
        <Field label="Nombre" required>
          <input
            type="text"
            value={state.name}
            onChange={(e) => setField('name', e.target.value)}
            required
            placeholder={copy?.namePlaceholder ?? 'Nombre'}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Tagline" optional>
          <input
            type="text"
            value={state.tagline}
            onChange={(e) => setField('tagline', e.target.value)}
            placeholder={
              copy?.taglinePlaceholder ?? 'Una frase corta descriptiva'
            }
            className={INPUT_CLASS}
          />
        </Field>
        <Field
          label="Acerca de"
          required
          hint="Este texto será el contenido principal de tu entrada en el directorio."
        >
          <textarea
            value={state.description}
            onChange={(e) => setField('description', e.target.value)}
            required
            rows={5}
            placeholder={copy?.descriptionPlaceholder ?? 'Describe en detalle'}
            className={TEXTAREA_CLASS}
          />
        </Field>
        <Field label="Municipio" required>
          <Select
            value={state.city}
            onChange={(e) => setField('city', e.target.value)}
            required
          >
            <option value="">Selecciona un municipio</option>
            {cities.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  )
}
