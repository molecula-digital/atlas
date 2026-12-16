import type { ReactNode } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { cn } from '@/lib/utils'

const proseClassName = cn(
  'prose max-w-none text-[15px] leading-7 [overflow-wrap:anywhere]',
  'dark:prose-invert',
  'prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-[-0.02em] prose-headings:text-primary',
  'prose-h2:mt-10 prose-h2:mb-3 prose-h2:text-xl md:prose-h2:text-2xl',
  'prose-h3:mt-6 prose-h3:mb-2 prose-h3:text-base md:prose-h3:text-lg',
  'prose-p:text-secondary',
  'prose-li:text-secondary',
  'prose-strong:text-primary',
  'prose-a:text-accent prose-a:underline prose-a:decoration-accent/40 prose-a:underline-offset-2 hover:prose-a:decoration-accent',
  'md:text-base',
)

export function LegalDocument({
  title,
  description,
  updatedAt,
  children,
}: {
  title: string
  description: string
  /** Human-readable last-update date, e.g. "16 de diciembre de 2026". */
  updatedAt: string
  children: ReactNode
}) {
  return (
    <article>
      <PageHeader
        title={title}
        description={description}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: title }]}
        label="legal"
      />
      <p className="mb-6 font-mono text-xs lowercase text-muted">
        Última actualización: {updatedAt}
      </p>
      <section className="rounded-2xl border border-border bg-card p-5 md:p-8">
        <div className={proseClassName}>{children}</div>
      </section>
    </article>
  )
}
