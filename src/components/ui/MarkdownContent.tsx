import type { ReactNode } from 'react'
import Markdown from 'react-markdown'
import { toExternalHref } from '@/lib/external-url'
import { cn } from '@/lib/utils'

type MarkdownContentProps = {
  children: string
  className?: string
}

/**
 * Headings in user markdown sit two levels below where they are authored: the
 * page owns the h1 and the surrounding card owns the h2, so `#`/`##` render as
 * h3, `###` as h4 and so on (capped at h6). The prose sizes below follow.
 */
function shifted(Tag: 'h3' | 'h4' | 'h5' | 'h6') {
  return function ShiftedHeading({ children }: { children?: ReactNode }) {
    return <Tag>{children}</Tag>
  }
}

/**
 * Shared markdown renderer for public content (profiles, directory entries):
 * calm secondary body text at 15px, tight sans headings, accent links.
 */
export function MarkdownContent({ children, className }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        'prose dark:prose-invert max-w-none text-[15px] leading-7 [overflow-wrap:anywhere]',
        'prose-p:text-secondary prose-li:text-secondary prose-strong:text-primary prose-strong:font-semibold',
        'prose-headings:font-sans prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-primary',
        'prose-h3:text-lg prose-h4:text-base prose-h5:text-[15px] prose-h6:text-[15px]',
        'prose-headings:mt-6 prose-headings:mb-2',
        'prose-p:my-3 prose-ul:my-3 prose-ol:my-3 prose-li:my-1 prose-li:marker:text-muted',
        'prose-a:font-medium prose-a:text-accent prose-a:underline prose-a:decoration-accent/40 prose-a:underline-offset-2 hover:prose-a:decoration-accent',
        'prose-code:rounded-md prose-code:bg-elevated prose-code:px-1 prose-code:py-0.5 prose-code:font-mono prose-code:text-[13px] prose-code:font-normal prose-code:text-primary prose-code:before:content-none prose-code:after:content-none',
        'prose-pre:rounded-xl prose-pre:border prose-pre:border-border prose-pre:bg-elevated prose-pre:text-primary [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[13px]',
        'prose-blockquote:border-l-border prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-secondary',
        'prose-hr:border-border',
        '[&>:first-child]:mt-0 [&>:last-child]:mb-0',
        className,
      )}
    >
      <Markdown
        components={{
          h1: shifted('h3'),
          h2: shifted('h3'),
          h3: shifted('h4'),
          h4: shifted('h5'),
          h5: shifted('h6'),
          a: ({ href, children: linkChildren }) => {
            const external = toExternalHref(href)
            const safe =
              external ?? (href && /^(\/|#)/.test(href) ? href : undefined)
            if (!safe) return <span>{linkChildren}</span>
            const leavesSite = /^https?:/i.test(safe)
            return (
              <a
                href={safe}
                {...(leavesSite
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {linkChildren}
              </a>
            )
          },
        }}
      >
        {children}
      </Markdown>
    </div>
  )
}
