'use client'

import { useSession } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

interface AuthGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function AuthGuard({ children, fallback }: AuthGuardProps) {
  const { data: session, isPending } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (!isPending && !session) {
      router.push(
        '/auth/sign-in?redirect=' +
          encodeURIComponent(window.location.pathname),
      )
    }
  }, [session, isPending, router])

  if (isPending) {
    return (
      fallback || (
        <div className="flex items-center justify-center py-20">
          <div
            role="status"
            aria-label="Cargando"
            className="size-5 animate-spin rounded-full border-2 border-border border-t-accent"
          />
        </div>
      )
    )
  }

  if (!session) return null

  return <>{children}</>
}
