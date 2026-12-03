import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/**
 * The one button styling source in the app: pills (see docs/design-system.md).
 *
 * - `primary`: light pill on dark (`bg-primary text-background`), the
 *   neutral high-emphasis action.
 * - `accent` / `accent-filled`: green fill for the main CTA. Both names map to
 *   the same look; `accent-filled` is kept so older callers compile.
 * - `secondary`: `bg-elevated` fill for secondary actions.
 * - `outline`: hairline border, transparent fill.
 * - `neutral`: hairline border on a `bg-card` fill (legacy name, reads as an
 *   outline that stays opaque over images).
 * - `ghost`: no chrome until hover.
 * - `danger`: destructive actions.
 *
 * Lives apart from Button.tsx on purpose: server components style links with
 * buttonVariants(), and Button.tsx pulls in Radix Slot, which is client-only.
 *
 *   <Link className={buttonVariants({ variant: 'accent', size: 'md' })}>
 *
 * Icons are sized at the call site (`size-4`), not by the variants. Add the
 * round arrow chip with `<ArrowChip />` as the last child.
 *
 * Backgrounds live on each variant (not the base) so filled CTAs are not
 * cancelled by a leftover `bg-transparent` when callers skip `cn`/`twMerge`.
 */
const buttonVariantsConfig = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-full border font-sans font-medium whitespace-nowrap transition-colors cursor-pointer select-none outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'border-transparent bg-primary text-background hover:bg-primary/85',
        accent:
          'border-transparent bg-accent text-accent-foreground hover:bg-accent-hover',
        'accent-filled':
          'border-transparent bg-accent text-accent-foreground hover:bg-accent-hover',
        secondary:
          'border-transparent bg-elevated text-primary hover:bg-border',
        outline: 'border-border bg-transparent text-primary hover:bg-elevated',
        neutral: 'border-border bg-card text-primary hover:bg-elevated',
        ghost:
          'border-transparent bg-transparent text-secondary hover:bg-elevated hover:text-primary',
        danger:
          'border-red-500/40 bg-transparent text-red-600 hover:bg-red-500/10 dark:text-red-400',
      },
      size: {
        xs: 'h-7 gap-1 px-2.5 text-xs',
        sm: 'h-8 px-3 text-[13px]',
        md: 'h-9 px-4 text-sm',
        lg: 'h-11 gap-2 px-5 text-[15px]',
        // Round icon-only buttons, sized to match the text variants.
        'icon-xs': 'size-7 p-0',
        'icon-sm': 'size-8 p-0',
        'icon-md': 'size-9 p-0',
        'icon-lg': 'size-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'neutral',
      size: 'sm',
    },
  },
)

type ButtonVariantsProps = VariantProps<typeof buttonVariantsConfig> & {
  className?: string
}

/** Resolve variant classes and merge any `className` overrides via twMerge. */
export function buttonVariants({
  className,
  ...variants
}: ButtonVariantsProps = {}) {
  return cn(buttonVariantsConfig(variants), className)
}

export type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariantsConfig>['variant']
>
export type ButtonSize = NonNullable<
  VariantProps<typeof buttonVariantsConfig>['size']
>
