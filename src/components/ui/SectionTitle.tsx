import { Eyebrow } from '@/components/design/Eyebrow'

interface SectionTitleProps {
  children: React.ReactNode
  /** Small lowercase mono label above the title ("agenda", "directorio"). */
  eyebrow: string
  /** Optional subtitle rendered under the heading. */
  description?: string
  /** Wrapper classes — use for section spacing. */
  className?: string
}

/**
 * Standard section headline in the footer's language: a lowercase eyebrow
 * over a large display h2, with an optional subtitle.
 */
export function SectionTitle({
  children,
  eyebrow,
  description,
  className,
}: SectionTitleProps) {
  return (
    <div className={className}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-2 font-display text-3xl font-bold leading-[1.05] tracking-tight text-primary md:text-4xl">
        {children}
      </h2>
      {description && (
        <p className="mt-3 max-w-2xl text-secondary">{description}</p>
      )}
    </div>
  )
}
