import { Plus, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'
import { INPUT_CLASS } from './styles'

/** Tag input + chips + counter, shared by the wizard and the entry editor. */
export function TagEditor({
  tags,
  input,
  onInputChange,
  onAdd,
  onRemove,
  max = 10,
  id,
}: {
  tags: string[]
  input: string
  onInputChange: (value: string) => void
  onAdd: () => void
  onRemove: (tag: string) => void
  max?: number
  id?: string
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onAdd()
            }
          }}
          placeholder="Escribe y presiona Enter"
          className={cn(INPUT_CLASS, 'flex-1')}
        />
        <button
          type="button"
          onClick={onAdd}
          disabled={tags.length >= max}
          aria-label="Agregar etiqueta"
          className={buttonVariants({
            variant: 'outline',
            size: 'icon-lg',
            className: 'self-center',
          })}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
      {tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-elevated py-1 pr-1 pl-3 text-[13px] text-primary">
                {tag}
                <button
                  type="button"
                  onClick={() => onRemove(tag)}
                  aria-label={`Quitar ${tag}`}
                  className="flex size-5 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-border hover:text-primary"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="font-mono text-xs lowercase text-muted">
        {tags.length}/{max} etiquetas
      </p>
    </div>
  )
}
