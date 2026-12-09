'use client'

import { useState, useCallback, useRef, type FormEvent } from 'react'
import { NEWSLETTER } from '@/config'
import { useFormSubmission } from '@/hooks/useFormSubmission'
import { ANALYTICS_EVENTS } from '@/lib/analytics-events'
import {
  captureNewsletterFormStarted,
  captureNewsletterSubscribed,
  captureRequestFailed,
  readErrorReason,
} from '@/lib/analytics'

export type NewsletterSignupSource = 'homepage' | 'footer'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Email state and the subscribe request. The three visual variants stay in the component. */
export function useNewsletterSignup(source: NewsletterSignupSource) {
  const [email, setEmailValue] = useState('')
  const startedRef = useRef(false)
  const submission = useFormSubmission({
    getErrorMessage: (err) =>
      err instanceof Error ? err.message : NEWSLETTER.error,
  })

  // Typing again clears a settled result so the old message doesn't linger.
  const setEmail = useCallback(
    (value: string) => {
      if (!startedRef.current && value) {
        startedRef.current = true
        captureNewsletterFormStarted(source)
      }
      setEmailValue(value)
      if (submission.status === 'success' || submission.status === 'error') {
        submission.reset()
      }
    },
    [source, submission],
  )

  const submit = useCallback(
    async (event: FormEvent) => {
      event.preventDefault()
      const trimmed = email.trim()
      if (!EMAIL_RE.test(trimmed)) {
        // Rejected before any request, so it never reaches the server and
        // would otherwise be invisible — signup drop-off caused by a typo
        // looks identical to nobody trying.
        captureRequestFailed(
          ANALYTICS_EVENTS.newsletterSubscriptionFailed,
          { status: null, reason: 'invalid_email', kind: 'validation' },
          { source },
        )
        submission.fail(NEWSLETTER.invalidEmail)
        return
      }

      await submission.run(async () => {
        let res: Response
        try {
          res = await fetch('/api/newsletter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: trimmed, source }),
          })
        } catch (err) {
          // The request never landed, so no status exists to report.
          captureRequestFailed(
            ANALYTICS_EVENTS.newsletterSubscriptionFailed,
            { status: null },
            { source },
          )
          throw err
        }

        if (!res.ok) {
          const reason = await readErrorReason(res)
          captureRequestFailed(
            ANALYTICS_EVENTS.newsletterSubscriptionFailed,
            { status: res.status, reason },
            { source },
          )
          throw new Error(reason || NEWSLETTER.error)
        }
        captureNewsletterSubscribed(source)
        setEmailValue('')
      })
    },
    [email, source, submission],
  )

  return {
    email,
    setEmail,
    submit,
    submitting: submission.submitting,
    succeeded: submission.succeeded,
    message: submission.succeeded ? NEWSLETTER.success : submission.error,
  }
}
