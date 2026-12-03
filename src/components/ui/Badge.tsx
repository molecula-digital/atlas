import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * Small chip for entry types, tags, and event modality: `rounded-md`,
 * 11px, tinted background. Entry types use the hue tones (see
 * `lib/entry-type-style.ts`); everything else uses accent, success, info, or
 * neutral. Tones set their own border color — Tailwind v4's bare `border`
 * would otherwise fall back to currentColor.
 */
const badgeVariants = cva(
  'inline-flex items-center gap-1 border text-[11px] leading-4 font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        accent: 'border-transparent bg-accent/12 text-accent',
        success:
          'border-transparent bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
        info: 'border-transparent bg-blue-500/12 text-blue-700 dark:text-blue-300',
        neutral: 'border-border bg-elevated text-secondary',
        violet:
          'border-transparent bg-violet-500/12 text-violet-700 dark:bg-violet-400/12 dark:text-violet-300',
        sky: 'border-transparent bg-sky-500/12 text-sky-700 dark:bg-sky-400/12 dark:text-sky-300',
        amber:
          'border-transparent bg-amber-500/14 text-amber-800 dark:bg-amber-400/12 dark:text-amber-300',
        orange:
          'border-transparent bg-orange-500/12 text-orange-700 dark:bg-orange-400/12 dark:text-orange-300',
        cyan: 'border-transparent bg-cyan-500/12 text-cyan-800 dark:bg-cyan-400/12 dark:text-cyan-300',
        rose: 'border-transparent bg-rose-500/12 text-rose-700 dark:bg-rose-400/12 dark:text-rose-300',
      },
      shape: {
        /** The default chip. */
        chip: 'rounded-md px-1.5 py-0.5',
        pill: 'rounded-full px-2 py-0.5',
        square: 'rounded-xs px-1.5 py-0.5',
      },
    },
    defaultVariants: {
      tone: 'accent',
      shape: 'chip',
    },
  },
)

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>

type BadgeProps = React.ComponentPropsWithoutRef<'span'> &
  VariantProps<typeof badgeVariants>

export function Badge({ className, tone, shape, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ tone, shape, className }))}
      {...props}
    />
  )
}

export { badgeVariants }
