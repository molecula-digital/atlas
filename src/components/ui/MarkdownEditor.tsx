'use client'

import {
  useRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { MarkdownContent } from '@/components/ui/MarkdownContent'
import { cn } from '@/lib/utils'
import { MarkdownToolbar, type WrapOptions } from './MarkdownToolbar'

type MarkdownEditorProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  rows?: number
  hint?: ReactNode
  className?: string
  textareaProps?: Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'onChange' | 'id' | 'placeholder' | 'maxLength' | 'rows'
  >
}

type Mode = 'write' | 'preview'

function applyWrap(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  options: WrapOptions,
): { next: string; start: number; end: number } {
  const { before, after = before, placeholder = '', block = false } = options
  const selected = value.slice(selectionStart, selectionEnd)
  const content = selected || placeholder
  const prefix =
    block && selectionStart > 0 && value[selectionStart - 1] !== '\n'
      ? '\n'
      : ''
  const suffix =
    block && selectionEnd < value.length && value[selectionEnd] !== '\n'
      ? '\n'
      : ''
  const insertion = `${prefix}${before}${content}${after}${suffix}`
  const next =
    value.slice(0, selectionStart) + insertion + value.slice(selectionEnd)
  const start = selectionStart + prefix.length + before.length
  const end = start + content.length
  return { next, start, end }
}

export function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
  maxLength,
  rows = 6,
  hint,
  className,
  textareaProps,
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<Mode>('write')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const wrapSelection = (options: WrapOptions) => {
    const el = textareaRef.current
    if (!el) {
      onChange(`${options.before}${value}${options.after ?? options.before}`)
      return
    }

    const { next, start, end } = applyWrap(
      value,
      el.selectionStart,
      el.selectionEnd,
      options,
    )
    if (maxLength != null && next.length > maxLength) return

    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start, end)
    })
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-input-border bg-background transition-colors focus-within:border-accent',
        className,
      )}
    >
      <MarkdownToolbar mode={mode} onMode={setMode} onWrap={wrapSelection} />

      {mode === 'write' ? (
        <textarea
          ref={textareaRef}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          className="block min-h-36 w-full resize-y border-0 bg-transparent px-3.5 py-3 text-base leading-relaxed text-primary placeholder:text-muted focus:outline-hidden sm:text-sm"
          {...textareaProps}
        />
      ) : (
        <div className="min-h-36 px-3.5 py-3">
          {value.trim() ? (
            <MarkdownContent>{value}</MarkdownContent>
          ) : (
            <p className="text-sm text-muted">Nada que previsualizar aún.</p>
          )}
        </div>
      )}

      {(hint != null || maxLength != null) && (
        <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2 font-mono text-xs lowercase text-muted">
          <span>{hint}</span>
          {maxLength != null && (
            <span
              className={cn(
                'tabular-nums',
                value.length >= maxLength && 'text-accent',
              )}
            >
              {value.length}/{maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
