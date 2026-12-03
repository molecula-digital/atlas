import { TYPE_COPY, type StepProps } from './types'
import { Field, INPUT_CLASS, TagEditor } from '../fields'
import { StepHeading } from './StepHeading'

export default function StepLinks({ state, setField }: StepProps) {
  const copy = state.entryType ? TYPE_COPY[state.entryType] : null

  function addTag() {
    const t = state.tagInput.trim().toLowerCase()
    if (t && !state.tags.includes(t) && state.tags.length < 10) {
      setField('tags', [...state.tags, t])
      setField('tagInput', '')
    }
  }

  function removeTag(tag: string) {
    setField(
      'tags',
      state.tags.filter((t: string) => t !== tag),
    )
  }

  return (
    <div className="space-y-10">
      <div>
        <StepHeading
          title="Enlaces"
          description="Todos los campos son opcionales."
        />
        <div className="space-y-5">
          <Field label="Sitio web">
            <input
              type="url"
              value={state.website}
              onChange={(e) => setField('website', e.target.value)}
              placeholder="https://tu-sitio.com"
              className={INPUT_CLASS}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="X">
              <input
                type="text"
                value={state.x}
                onChange={(e) => setField('x', e.target.value)}
                placeholder="@usuario"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Instagram">
              <input
                type="text"
                value={state.instagram}
                onChange={(e) => setField('instagram', e.target.value)}
                placeholder="@usuario"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="LinkedIn">
              <input
                type="url"
                value={state.linkedin}
                onChange={(e) => setField('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/usuario"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="GitHub">
              <input
                type="text"
                value={state.github}
                onChange={(e) => setField('github', e.target.value)}
                placeholder="usuario"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="YouTube">
              <input
                type="url"
                value={state.youtube}
                onChange={(e) => setField('youtube', e.target.value)}
                placeholder="https://youtube.com/@canal"
                className={INPUT_CLASS}
              />
            </Field>
            {state.entryType === 'community' && (
              <>
                <Field label="Discord">
                  <input
                    type="url"
                    value={state.discord}
                    onChange={(e) => setField('discord', e.target.value)}
                    placeholder="https://discord.gg/..."
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Telegram">
                  <input
                    type="url"
                    value={state.telegram}
                    onChange={(e) => setField('telegram', e.target.value)}
                    placeholder="https://t.me/..."
                    className={INPUT_CLASS}
                  />
                </Field>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-8">
        <StepHeading
          as="h3"
          title="Etiquetas"
          description={`Agrega hasta 10 etiquetas que describan tu ${copy?.entityName ?? 'registro'}.`}
        />
        <TagEditor
          tags={state.tags}
          input={state.tagInput}
          onInputChange={(value) => setField('tagInput', value)}
          onAdd={addTag}
          onRemove={removeTag}
        />
      </div>
    </div>
  )
}
