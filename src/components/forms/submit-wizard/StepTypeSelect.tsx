import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ENTRY_TYPE_ICON_CLASS } from '@/lib/entry-type-style'
import { ENTRY_TYPES, type StepProps } from './types'
import { StepHeading } from './StepHeading'

export default function StepTypeSelect({ state, setField }: StepProps) {
  return (
    <div>
      <StepHeading
        title="Tipo de registro"
        description="Selecciona la categoría que mejor te describe."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {ENTRY_TYPES.map(({ type, label, desc, icon: Icon }) => {
          const selected = state.entryType === type
          return (
            <button
              key={type}
              type="button"
              aria-pressed={selected}
              onClick={() => setField('entryType', type)}
              className={cn(
                'group relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                selected
                  ? 'border-accent bg-accent/6'
                  : 'border-border bg-card hover:bg-elevated',
              )}
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated">
                <Icon
                  className={cn('size-5', ENTRY_TYPE_ICON_CLASS[type])}
                  aria-hidden="true"
                />
              </span>
              <span className="min-w-0 flex-1 pr-6">
                <span className="block text-base font-semibold tracking-[-0.01em] text-primary">
                  {label}
                </span>
                <span className="mt-1 line-clamp-2 block text-sm leading-5 text-secondary">
                  {desc}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-4 right-4 flex size-5 items-center justify-center rounded-full border transition-colors',
                  selected
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border text-transparent',
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
