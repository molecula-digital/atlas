import Link from 'next/link'
import { Plus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type CreateResourceCardProps = {
  href: string
  title: string
  description: string
  icon?: LucideIcon
  /** Mono label in the top-right corner, e.g. "registro". */
  label?: string
  className?: string
}

/**
 * Action card (toolhub style): an icon tile, a title and a short muted
 * description, with a round arrow chip that lights up on hover. The whole
 * card is the link.
 */
export function CreateResourceCard({
  href,
  title,
  description,
  icon: Icon = Plus,
  label,
  className,
}: CreateResourceCardProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex h-full min-w-0 items-start gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-accent">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="text-base font-semibold leading-6 tracking-[-0.01em] text-primary">
            {title}
          </span>
          {label && (
            <span className="mt-0.5 shrink-0 font-mono text-xs lowercase text-muted">
              {label}
            </span>
          )}
        </span>
        <span className="mt-1 line-clamp-2 block text-sm leading-5 text-secondary">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="mt-3 flex size-7 shrink-0 items-center justify-center rounded-full bg-elevated text-muted transition-colors group-hover:bg-primary group-hover:text-background"
      >
        <Plus className="size-3.5" />
      </span>
    </Link>
  )
}
