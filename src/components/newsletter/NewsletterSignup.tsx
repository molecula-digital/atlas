'use client'

import { Loader2, CheckCircle, Mail } from 'lucide-react'
import { NEWSLETTER } from '@/config'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'
import {
  useNewsletterSignup,
  type NewsletterSignupSource,
} from './useNewsletterSignup'

const FOOTER_BUTTON =
  'inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-1.5 whitespace-nowrap rounded border border-accent/60 bg-transparent px-2 py-1 font-mono text-[11px] font-semibold text-accent outline-hidden transition-colors hover:border-accent hover:bg-accent/10 focus-visible:border-accent disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0'

type NewsletterSignupVariant = 'compact' | 'section' | 'hero'

interface NewsletterSignupProps {
  source: NewsletterSignupSource
  variant?: NewsletterSignupVariant
  className?: string
}

export function NewsletterSignup({
  source,
  variant = 'compact',
  className,
}: NewsletterSignupProps) {
  const { email, setEmail, submit, submitting, succeeded, message } =
    useNewsletterSignup(source)

  // Footer (compact) input only; the footer keeps its original look.
  const inputClass = cn(
    'w-full px-3 py-2 rounded-lg border border-border bg-card text-primary font-mono text-sm',
    'placeholder:text-muted/50 focus:outline-hidden focus:border-accent transition-colors',
  )

  // Shared status line for the section and hero forms. Red is darker in the
  // light theme so the message keeps 4.5:1 on the page background.
  const status = message ? (
    <p
      className={cn(
        'mt-3 flex items-center gap-1.5 font-mono text-xs',
        succeeded ? 'text-accent' : 'text-red-600 dark:text-red-400',
      )}
      role="status"
    >
      {succeeded && <CheckCircle className="size-3.5" aria-hidden="true" />}
      {message}
    </p>
  ) : null

  if (variant === 'section') {
    // toolhub's "join our community" row: a full-width rounded-xl field next
    // to a light pill, stacked on mobile.
    return (
      <form onSubmit={submit} className={cn('w-full', className)}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor={`newsletter-email-${source}`}>
            Email
          </label>
          <input
            id={`newsletter-email-${source}`}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={NEWSLETTER.placeholder}
            className="h-11 w-full min-w-0 flex-1 rounded-xl border border-border bg-elevated px-4 text-[15px] text-primary transition-colors placeholder:text-muted focus:border-accent focus:outline-hidden disabled:opacity-60"
            disabled={submitting}
          />
          <button
            type="submit"
            disabled={submitting}
            className={buttonVariants({
              variant: 'primary',
              size: 'lg',
              className: 'shrink-0',
            })}
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="size-4" aria-hidden="true" />
            )}
            {NEWSLETTER.cta}
            <ArrowChip />
          </button>
        </div>
        {status}
      </form>
    )
  }

  if (variant === 'hero') {
    // One rounded-xl field with the pill tucked inside it.
    return (
      <form onSubmit={submit} className={cn('w-full max-w-md', className)}>
        <label className="sr-only" htmlFor={`newsletter-email-${source}`}>
          Suscríbete al newsletter
        </label>
        <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1 transition-colors focus-within:border-accent">
          <input
            id={`newsletter-email-${source}`}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={NEWSLETTER.placeholder}
            className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm text-primary placeholder:text-muted focus:outline-hidden disabled:opacity-60"
            disabled={submitting}
          />
          <button
            type="submit"
            disabled={submitting}
            className={buttonVariants({
              variant: 'primary',
              size: 'md',
              className: 'shrink-0',
            })}
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            {NEWSLETTER.cta}
          </button>
        </div>
        {status}
      </form>
    )
  }

  return (
    <form onSubmit={submit} className={cn('space-y-2', className)}>
      <label className="sr-only" htmlFor={`newsletter-email-${source}`}>
        Email
      </label>
      <div className="flex gap-1.5">
        <input
          id={`newsletter-email-${source}`}
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={NEWSLETTER.placeholder}
          className={cn(inputClass, 'text-xs py-1.5')}
          disabled={submitting}
        />
        {/* The compact form lives in the footer, which keeps its original
            look: a square mono outline button, not the site's pill buttons. */}
        <button
          type="submit"
          disabled={submitting}
          className={FOOTER_BUTTON}
          aria-label={NEWSLETTER.cta}
        >
          {submitting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            NEWSLETTER.cta
          )}
        </button>
      </div>
      {message && (
        <p
          className={cn(
            'text-2xs font-mono',
            succeeded ? 'text-accent' : 'text-red-400',
          )}
          role="status"
        >
          {message}
        </p>
      )}
    </form>
  )
}
