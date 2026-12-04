import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { CHECKBOX_CLASS, HINT_CLASS, INPUT_CLASS, LABEL_CLASS } from './styles'

/** The label text with an optional muted required marker. */
export function LabelText({
  children,
  required,
  optional,
}: {
  children: ReactNode
  required?: boolean
  optional?: boolean
}) {
  return (
    <>
      {children}
      {required && (
        <span className="ml-0.5 text-muted" aria-hidden="true">
          *
        </span>
      )}
      {optional && (
        <span className="ml-1.5 font-mono text-xs font-normal lowercase text-muted">
          opcional
        </span>
      )}
    </>
  )
}

/**
 * A labelled control. With `htmlFor`, the label points at the control's id;
 * without it, the label wraps the control.
 */
export function Field({
  label,
  required,
  optional,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: ReactNode
  required?: boolean
  optional?: boolean
  hint?: ReactNode
  htmlFor?: string
  className?: string
  children: ReactNode
}) {
  const labelText = (
    <LabelText required={required} optional={optional}>
      {label}
    </LabelText>
  )
  const hintNode = hint ? (
    <span className={cn(HINT_CLASS, 'block')}>{hint}</span>
  ) : null

  if (htmlFor) {
    return (
      <div className={cn('min-w-0', className)}>
        <label htmlFor={htmlFor} className={cn(LABEL_CLASS, 'mb-1.5')}>
          {labelText}
        </label>
        {children}
        {hintNode}
      </div>
    )
  }

  return (
    <label className={cn('block min-w-0', className)}>
      <span className={cn(LABEL_CLASS, 'mb-1.5')}>{labelText}</span>
      {children}
      {hintNode}
    </label>
  )
}

/** Native select with a calm chevron; takes every `<select>` prop. */
export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<'select'>) {
  return (
    <span className="relative block">
      <select
        className={cn(
          INPUT_CLASS,
          'cursor-pointer appearance-none pr-10',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </span>
  )
}

/** A checkbox row: control, title and optional description in a quiet box. */
export function CheckboxRow({
  id,
  checked,
  onChange,
  title,
  description,
  className,
}: {
  id?: string
  checked: boolean
  onChange: (checked: boolean) => void
  title: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-start gap-3 rounded-xl border border-input-border bg-background px-4 py-3 transition-colors hover:bg-elevated',
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={CHECKBOX_CLASS}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-primary">{title}</span>
        {description && (
          <span className="mt-0.5 block text-[13px] leading-5 text-muted">
            {description}
          </span>
        )}
      </span>
    </label>
  )
}
