'use client'

import { useEffect, useState, type FormEvent, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Loader2,
  MailX,
} from 'lucide-react'
import { NEWSLETTER } from '@/config'
import { captureNewsletterUnsubscribed } from '@/lib/analytics'
import { buttonVariants } from '@/components/ui/button-variants'

function UnsubscribeForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >(token ? 'loading' : 'idle')
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return

    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/newsletter/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        })
        if (!res.ok) throw new Error('failed')
        captureNewsletterUnsubscribed('token')
        // Captured even when the effect was cancelled: the unsubscribe already
        // took effect server-side, and dropping it would overstate list growth.
        if (!cancelled) {
          setStatus('success')
          setMessage(NEWSLETTER.unsubscribeSuccess)
        }
      } catch {
        if (!cancelled) {
          setStatus('error')
          setMessage(NEWSLETTER.error)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [token])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setMessage(null)

    try {
      const res = await fetch('/api/newsletter/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (!res.ok) throw new Error('failed')
      captureNewsletterUnsubscribed('form')
      setStatus('success')
      setMessage(NEWSLETTER.unsubscribeSuccess)
      setEmail('')
    } catch {
      setStatus('error')
      setMessage(NEWSLETTER.error)
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      <span className="mb-5 flex size-12 items-center justify-center rounded-xl border border-border bg-elevated">
        <MailX className="size-5 text-accent" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] text-primary">
        {NEWSLETTER.unsubscribeTitle}
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-secondary">
        {NEWSLETTER.unsubscribeDescription}
      </p>

      <div className="mt-8">
        {status === 'success' ? (
          <div>
            <p
              className="flex items-start gap-2 text-sm text-accent"
              role="status"
            >
              <CheckCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {message}
            </p>
            <Link
              href="/"
              className={buttonVariants({
                variant: 'secondary',
                size: 'md',
                className: 'mt-6',
              })}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Volver al inicio
            </Link>
          </div>
        ) : (
          <>
            {token && status === 'loading' && (
              <p className="mb-6 flex items-center gap-2 font-mono text-xs lowercase text-muted">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Cancelando suscripción…
              </p>
            )}

            {(!token || status === 'error') && (
              <form onSubmit={handleSubmit}>
                <label
                  className="mb-2 block font-mono text-xs lowercase text-muted"
                  htmlFor="unsub-email"
                >
                  Email
                </label>
                <input
                  id="unsub-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={NEWSLETTER.unsubscribeEmailPlaceholder}
                  className="h-11 w-full rounded-xl border border-border bg-elevated px-4 text-[15px] text-primary transition-colors placeholder:text-muted focus:border-accent focus:outline-hidden disabled:opacity-60"
                  disabled={status === 'loading'}
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className={buttonVariants({
                    variant: 'primary',
                    size: 'lg',
                    className: 'mt-4 w-full',
                  })}
                >
                  {status === 'loading' ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : null}
                  {NEWSLETTER.unsubscribeCta}
                </button>
              </form>
            )}

            {message && status === 'error' && (
              <p
                className="mt-4 flex items-center gap-1.5 font-mono text-xs text-red-600 dark:text-red-400"
                role="status"
              >
                <AlertCircle className="size-3.5" aria-hidden="true" />
                {message}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function UnsubscribePage() {
  // Centered on the page like the auth shell — the form is short enough that
  // top-aligning it under the header leaves it stranded. The wrapper sits
  // outside Suspense so the fallback occupies the same box and nothing jumps.
  return (
    <section className="flex min-h-[calc(100vh-12rem)] items-center justify-center py-6">
      <div className="w-full max-w-md">
        <Suspense
          fallback={
            <p className="font-mono text-xs lowercase text-muted">Cargando…</p>
          }
        >
          <UnsubscribeForm />
        </Suspense>
      </div>
    </section>
  )
}
