import Image from 'next/image'
import {
  AlertCircle,
  CheckCircle,
  ChevronDown,
  Info,
  Plus,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button-variants'

/**
 * Form kit for the dashboard and submit flows (docs/design-system.md):
 * calm `rounded-xl` inputs on `bg-card`, small sentence-case labels, muted
 * hints, and hairline-separated sections. Presentational only — callers keep
 * their own state and handlers.
 */

/** Text inputs and textareas. `text-base` below sm keeps iOS from zooming. */
export const INPUT_CLASS =
  'block w-full min-w-0 rounded-xl border border-input-border bg-background px-3.5 py-2.5 text-base text-primary transition-colors placeholder:text-muted hover:border-muted focus:border-accent focus:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm'

export const TEXTAREA_CLASS = cn(INPUT_CLASS, 'resize-y leading-relaxed')

export const LABEL_CLASS = 'block text-sm font-medium text-primary'

export const HINT_CLASS = 'mt-1.5 text-[13px] leading-5 text-muted'

/** Native file input whose button renders as a small secondary pill. */
export const FILE_INPUT_CLASS =
  'block w-full min-w-0 text-[13px] text-muted file:mr-3 file:h-8 file:cursor-pointer file:rounded-full file:border-0 file:bg-elevated file:px-3.5 file:text-[13px] file:font-medium file:text-primary file:transition-colors hover:file:bg-border'

export const CHECKBOX_CLASS =
  'mt-0.5 size-4 shrink-0 cursor-pointer rounded border-input-border accent-accent'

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

/**
 * A form section: title and description on the left, fields on the right
 * once the form is wide enough (container query), stacked otherwise.
 * Put the sections inside a `@container` element.
 */
export function FormSection({
  title,
  description,
  label,
  icon: Icon,
  children,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  /** Small mono label above the title, e.g. "01 / imágenes". */
  label?: string
  icon?: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'mb-5 grid gap-5 rounded-2xl border border-border bg-card p-5 last:mb-0 md:p-8 @3xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] @3xl:gap-10',
        className,
      )}
    >
      <div className="min-w-0">
        {label && (
          <p className="mb-2 font-mono text-xs lowercase text-muted">{label}</p>
        )}
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-primary">
          {Icon && <Icon className="size-4 text-muted" aria-hidden="true" />}
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  )
}

const NOTICE_TONES = {
  error: {
    icon: AlertCircle,
    className: 'border-red-500/30 bg-red-500/8 text-red-700 dark:text-red-300',
  },
  success: {
    icon: CheckCircle,
    className: 'border-accent/30 bg-accent/8 text-accent',
  },
  info: {
    icon: Info,
    className: 'border-border bg-card text-secondary',
  },
} as const

/** Inline status message (moderation notes, save confirmations, errors). */
export function Notice({
  tone,
  title,
  children,
  icon,
  className,
  role,
}: {
  tone: keyof typeof NOTICE_TONES
  title?: ReactNode
  children?: ReactNode
  icon?: LucideIcon
  className?: string
  role?: 'status' | 'alert'
}) {
  const config = NOTICE_TONES[tone]
  const Icon = icon ?? config.icon
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
        config.className,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-medium">{title}</p>}
        {children && (
          <div className="leading-relaxed opacity-90">{children}</div>
        )}
      </div>
    </div>
  )
}

/** Image preview tile with an optional round remove button. */
export function ImagePreview({
  src,
  alt,
  variant,
  unoptimized,
  onRemove,
  removeLabel = 'Quitar imagen',
}: {
  src: string
  alt: string
  variant: 'logo' | 'cover'
  unoptimized?: boolean
  onRemove?: () => void
  removeLabel?: string
}) {
  const isLogo = variant === 'logo'
  return (
    <div className={cn('relative', isLogo ? 'size-20' : 'w-full')}>
      <Image
        src={src}
        alt={alt}
        width={isLogo ? 80 : 800}
        height={isLogo ? 80 : 384}
        sizes={isLogo ? undefined : '(max-width: 768px) 100vw, 672px'}
        unoptimized={unoptimized}
        className={cn(
          'rounded-xl border border-border object-cover',
          isLogo ? 'size-20 bg-white' : 'max-h-48 w-full',
        )}
      />
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel}
          className={cn(
            'absolute flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-secondary shadow-sm transition-colors hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400',
            isLogo ? '-top-2 -right-2' : 'top-2 right-2',
          )}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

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

/** Bottom row of a form: secondary action on the left, primary on the right. */
export function FormActions({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6',
        className,
      )}
    >
      {children}
    </div>
  )
}
