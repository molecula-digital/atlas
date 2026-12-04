'use client'

import { useId, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchFieldBaseProps {
  placeholder?: string
  /** Accessible label; also used as the placeholder when none is given. */
  label?: string
  className?: string
  inputClassName?: string
  /** Query-string name of the input (form mode) and the input's `name`. */
  name?: string
  /** Longest value the input accepts. */
  maxLength?: number
}

interface ControlledSearchFieldProps extends SearchFieldBaseProps {
  value: string
  onChange: (value: string) => void
  /** Called on Enter. */
  onSubmit?: (value: string) => void
  action?: never
  defaultValue?: never
}

interface FormSearchFieldProps extends SearchFieldBaseProps {
  /** Form mode: submits a GET form to this path (`?name=value`). */
  action: string
  defaultValue?: string
  value?: never
  onChange?: never
  onSubmit?: never
}

export type SearchFieldProps = ControlledSearchFieldProps | FormSearchFieldProps

/**
 * Full-width `rounded-xl` search input with the icon on the right.
 *
 * Controlled: `<SearchField value={q} onChange={setQ} />`.
 * Form submit: `<SearchField action="/directorio" name="q" />` renders a GET
 * form, so it works without JavaScript.
 */
export function SearchField(props: SearchFieldProps) {
  const {
    placeholder,
    label = 'Buscar',
    className,
    inputClassName,
    name = 'q',
    maxLength,
  } = props
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const isForm = typeof props.action === 'string'
  const [uncontrolled, setUncontrolled] = useState(
    isForm ? (props.defaultValue ?? '') : '',
  )
  const value = isForm ? uncontrolled : (props.value ?? '')
  const setValue = (next: string) =>
    isForm ? setUncontrolled(next) : props.onChange?.(next)

  const field = (
    <div className={cn('relative w-full', !isForm && className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        ref={inputRef}
        type="search"
        name={name}
        value={value}
        maxLength={maxLength}
        autoComplete="off"
        placeholder={placeholder ?? label}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (!isForm && e.key === 'Enter') {
            e.preventDefault()
            props.onSubmit?.(value)
          }
        }}
        className={cn(
          'h-12 w-full appearance-none rounded-xl border border-border bg-card pl-4 pr-20 text-[15px] text-primary transition-colors placeholder:text-muted focus:border-accent focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 [&::-webkit-search-cancel-button]:appearance-none',
          inputClassName,
        )}
      />
      <div className="absolute inset-y-0 right-2 flex items-center gap-1">
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue('')
              inputRef.current?.focus()
            }}
            aria-label="Borrar búsqueda"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-primary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
        {isForm ? (
          <button
            type="submit"
            aria-label={label}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-primary"
          >
            <Search className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <span className="flex size-8 items-center justify-center text-muted">
            <Search className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  )

  if (!isForm) return field

  return (
    <form
      role="search"
      action={props.action}
      method="get"
      className={cn('w-full', className)}
    >
      {field}
    </form>
  )
}
