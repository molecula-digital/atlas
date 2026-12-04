'use client'

import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Event } from '@/payload-types'
import { cn } from '@/lib/utils'
import { shiftedHeadings } from '@/lib/rich-text'

type EventRichDescriptionProps = {
  data: NonNullable<Event['description']>
  className?: string
}

/** Renders a Payload Lexical event description with shared prose styles. */
export function EventRichDescription({
  data,
  className,
}: EventRichDescriptionProps) {
  return (
    <div
      className={cn(
        'prose dark:prose-invert max-w-none text-[15px] leading-relaxed [overflow-wrap:anywhere]',
        'prose-p:text-secondary prose-li:text-secondary prose-strong:text-primary marker:text-muted',
        'prose-headings:text-primary prose-headings:font-sans prose-headings:font-semibold prose-headings:tracking-[-0.02em]',
        'prose-a:text-accent prose-a:underline prose-a:decoration-accent/40 prose-a:underline-offset-2 hover:prose-a:decoration-accent',
        'prose-p:my-3 prose-ul:my-3 prose-ol:my-3',
        // Content headings render two levels down (the card owns the h2).
        'prose-h3:text-xl prose-h4:text-lg prose-h5:text-base prose-h6:text-[15px]',
        'prose-hr:border-border prose-blockquote:border-border prose-code:text-primary',
        'prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-elevated prose-pre:text-primary [&_pre_code]:bg-transparent [&_pre_code]:p-0',
        className,
      )}
    >
      <RichText data={data} converters={shiftedHeadings(2)} />
    </div>
  )
}
