import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * Small chip for entry types, tags, and event modality: `rounded-md`,
 * 11px, tinted background. The site keeps two tones: Atlas green for the
 * active/accent state and a neutral chip for metadata (types, tags, labels).
 * Tones set their own border color — Tailwind v4's bare `border` would
 * otherwise fall back to currentColor.
 */
const badgeVariants = cva(
  'inline-flex items-center gap-1 border text-[11px] leading-4 font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        accent: 'border-transparent bg-accent/12 text-accent',
        neutral: 'border-border bg-elevated text-secondary',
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
