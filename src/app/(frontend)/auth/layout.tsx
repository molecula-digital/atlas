import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

/** Shared shell for the auth routes (sign in / sign up) — a centered card on the page background. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <section className="flex min-h-[calc(100vh-12rem)] items-center justify-center py-6">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          {children}
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-1.5 font-mono text-xs lowercase text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Volver al inicio
        </Link>
      </div>
    </section>
  )
}
