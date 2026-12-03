'use client'

import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Event } from '@/payload-types'
import { cn } from '@/lib/utils'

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
        'prose dark:prose-invert max-w-none text-[15px] leading-relaxed',
        'prose-p:text-secondary prose-li:text-secondary prose-strong:text-primary marker:text-muted',
        'prose-headings:text-primary prose-headings:font-sans prose-headings:font-semibold prose-headings:tracking-[-0.02em]',
        'prose-a:text-accent prose-a:underline-offset-4 prose-a:no-underline hover:prose-a:underline',
        'prose-p:my-3 prose-ul:my-3 prose-ol:my-3',
        'prose-h1:text-xl prose-h2:text-lg prose-h3:text-base prose-h4:text-[15px]',
        'prose-hr:border-border prose-blockquote:border-border prose-code:text-primary',
        className,
      )}
    >
      <RichText data={data} />
    </div>
  )
}
