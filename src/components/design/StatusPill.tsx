import { cn } from '@/lib/utils'

/** Rounded mono pill with an accent dot, for live or status information. */
export function StatusPill({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 font-mono text-xs text-secondary',
        className,
      )}
    >
      <span
        className="size-1.5 shrink-0 rounded-full bg-accent"
        aria-hidden="true"
      />
      {children}
    </span>
  )
}
