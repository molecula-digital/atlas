'use client'

import {
  Bold,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type WrapOptions = {
  before: string
  after?: string
  placeholder?: string
  block?: boolean
}

const TOOLBAR_TOOLS: Array<{
  label: string
  icon: typeof Bold
  options: WrapOptions
}> = [
  {
    label: 'Negritas',
    icon: Bold,
    options: { before: '**', after: '**', placeholder: 'texto' },
  },
  {
    label: 'Cursiva',
    icon: Italic,
    options: { before: '*', after: '*', placeholder: 'texto' },
  },
  {
    label: 'Encabezado',
    icon: Heading2,
    options: { before: '## ', after: '', placeholder: 'Título', block: true },
  },
  {
    label: 'Lista',
    icon: List,
    options: { before: '- ', after: '', placeholder: 'elemento', block: true },
  },
  {
    label: 'Lista numerada',
    icon: ListOrdered,
    options: { before: '1. ', after: '', placeholder: 'elemento', block: true },
  },
  {
    label: 'Enlace',
    icon: Link2,
    options: { before: '[', after: '](https://)', placeholder: 'enlace' },
  },
]

const MODE_TABS = [
  { id: 'write' as const, label: 'Escribir', icon: Pencil },
  { id: 'preview' as const, label: 'Vista previa', icon: Eye },
]

export function MarkdownToolbar({
  mode,
  onMode,
  onWrap,
}: {
  mode: 'write' | 'preview'
  onMode: (mode: 'write' | 'preview') => void
  onWrap: (options: WrapOptions) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-2 py-1.5">
      <div className="flex items-center gap-0.5 rounded-full bg-elevated p-0.5">
        {MODE_TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={mode === tab.id}
              onClick={() => onMode(tab.id)}
              className={cn(
                'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent',
                mode === tab.id
                  ? 'bg-card text-primary'
                  : 'text-muted hover:text-primary',
              )}
            >
              <Icon className="size-3" aria-hidden="true" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {mode === 'write' && (
        <div className="flex items-center gap-0.5">
          {TOOLBAR_TOOLS.map((tool) => {
            const Icon = tool.icon
            return (
              <button
                key={tool.label}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                onClick={() => onWrap(tool.options)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              >
                <Icon className="size-3.5" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
