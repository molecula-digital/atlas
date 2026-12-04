import type { ReactNode } from 'react'

/** Title and muted description at the top of each wizard step. */
export function StepHeading({
  title,
  description,
  as: Heading = 'h2',
}: {
  title: ReactNode
  description?: ReactNode
  as?: 'h2' | 'h3'
}) {
  return (
    <div className="mb-6">
      <Heading
        className={
          Heading === 'h2'
            ? 'text-2xl font-semibold leading-[1.1] tracking-[-0.03em] text-primary md:text-[1.75rem]'
            : 'text-lg font-semibold tracking-[-0.02em] text-primary'
        }
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-2 text-[15px] leading-relaxed text-secondary">
          {description}
        </p>
      )}
    </div>
  )
}
