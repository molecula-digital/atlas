import Markdown from 'react-markdown'
import { cn } from '@/lib/utils'

type MarkdownContentProps = {
  children: string
  className?: string
}

/**
 * Shared markdown renderer for public content (profiles, directory entries):
 * calm secondary body text at 15px, tight sans headings, accent links.
 */
export function MarkdownContent({ children, className }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        'prose dark:prose-invert max-w-none text-[15px] leading-7',
        'prose-p:text-secondary prose-li:text-secondary prose-strong:text-primary prose-strong:font-semibold',
        'prose-headings:font-sans prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-primary',
        'prose-h1:text-xl prose-h2:text-lg prose-h3:text-base prose-h4:text-[15px]',
        'prose-headings:mt-6 prose-headings:mb-2',
        'prose-p:my-3 prose-ul:my-3 prose-ol:my-3 prose-li:my-1 prose-li:marker:text-muted',
        'prose-a:font-medium prose-a:text-accent prose-a:no-underline hover:prose-a:underline',
        'prose-code:rounded-md prose-code:bg-elevated prose-code:px-1 prose-code:py-0.5 prose-code:font-mono prose-code:text-[13px] prose-code:font-normal prose-code:text-primary prose-code:before:content-none prose-code:after:content-none',
        'prose-blockquote:border-l-border prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-secondary',
        'prose-hr:border-border',
        '[&>:first-child]:mt-0 [&>:last-child]:mb-0',
        className,
      )}
    >
      <Markdown
        components={{
          a: ({ href, children: linkChildren }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {linkChildren}
            </a>
          ),
        }}
      >
        {children}
      </Markdown>
    </div>
  )
}
