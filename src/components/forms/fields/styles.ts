import { cn } from '@/lib/utils'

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
