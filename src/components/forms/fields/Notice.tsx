import { AlertCircle, CheckCircle, Info } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const NOTICE_TONES = {
  error: {
    icon: AlertCircle,
    className: 'border-red-500/30 bg-red-500/8 text-red-700 dark:text-red-300',
  },
  success: {
    icon: CheckCircle,
    className: 'border-accent/30 bg-accent/8 text-accent',
  },
  info: {
    icon: Info,
    className: 'border-border bg-card text-secondary',
  },
} as const

/** Inline status message (moderation notes, save confirmations, errors). */
export function Notice({
  tone,
  title,
  children,
  icon,
  className,
  role,
}: {
  tone: keyof typeof NOTICE_TONES
  title?: ReactNode
  children?: ReactNode
  icon?: LucideIcon
  className?: string
  role?: 'status' | 'alert'
}) {
  const config = NOTICE_TONES[tone]
  const Icon = icon ?? config.icon
  return (
    <div
      role={role}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
        config.className,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-medium">{title}</p>}
        {children && (
          <div className="leading-relaxed opacity-90">{children}</div>
        )}
      </div>
    </div>
  )
}
