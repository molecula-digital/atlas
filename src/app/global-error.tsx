'use client'

import { useEffect, type CSSProperties } from 'react'
import * as Sentry from '@sentry/nextjs'
import Link from 'next/link'

// global-error replaces the root layout, so globals.css and the theme tokens
// are not loaded. These mirror the dark theme in docs/design-system.md.
const COLORS = {
  background: '#111111',
  card: '#1a1a1a',
  elevated: '#222222',
  border: '#2a2a2a',
  primary: '#f5f5f2',
  secondary: '#a9a9a4',
  muted: '#8a8a85',
  accent: '#7dd181',
}

const SANS =
  'Geist, "Geist Fallback", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
const MONO =
  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

const pill: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: 44,
  padding: '0 20px',
  fontSize: 15,
  fontWeight: 500,
  fontFamily: SANS,
  borderRadius: 9999,
  border: '1px solid transparent',
  cursor: 'pointer',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="es-MX">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: COLORS.background,
          fontFamily: SANS,
          color: COLORS.primary,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <div
          style={{
            maxWidth: 440,
            width: '100%',
            textAlign: 'center',
            padding: '0 16px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              margin: '0 auto 24px',
              borderRadius: 12,
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.card,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={COLORS.accent}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          </div>

          <p
            style={{
              fontSize: 12,
              fontFamily: MONO,
              color: COLORS.muted,
              margin: '0 0 12px',
            }}
          >
            error / inesperado
          </p>

          <h1
            style={{
              fontSize: 36,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: '-0.035em',
              margin: '0 0 12px',
            }}
          >
            Algo salió mal
          </h1>

          <p
            style={{
              fontSize: 15,
              color: COLORS.secondary,
              margin: '0 0 24px',
              lineHeight: 1.6,
            }}
          >
            Ocurrió un error inesperado. Por favor intenta de nuevo.
          </p>

          {error.digest && (
            <p
              style={{
                fontSize: 12,
                color: COLORS.muted,
                fontFamily: MONO,
                margin: '0 0 24px',
              }}
            >
              referencia: {error.digest}
            </p>
          )}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                ...pill,
                backgroundColor: COLORS.primary,
                color: COLORS.background,
              }}
            >
              Reintentar
            </button>
            <Link
              href="/"
              style={{
                ...pill,
                backgroundColor: COLORS.elevated,
                color: COLORS.primary,
              }}
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
