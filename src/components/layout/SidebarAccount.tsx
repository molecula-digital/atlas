'use client'

import Link from 'next/link'
import { LayoutDashboard, Plus } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'
import { NAV_ROW } from './NavRow'

export function SidebarAccount({
  mounted,
  isPending,
  name,
  email,
  signedIn,
  onNavigate,
}: {
  mounted: boolean
  isPending: boolean
  name?: string | null
  email?: string | null
  signedIn: boolean
  onNavigate?: () => void
}) {
  const label = name || email

  return (
    <div className="shrink-0 space-y-3 border-t border-border p-3">
      <div className="flex items-center justify-between px-3">
        <span className="font-mono text-xs lowercase text-muted">tema</span>
        <ThemeToggle />
      </div>
      {!mounted || isPending ? (
        <div
          aria-hidden="true"
          className="h-12 animate-pulse rounded-xl bg-elevated"
        />
      ) : signedIn ? (
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className={cn(
            NAV_ROW,
            'h-auto py-2 text-secondary hover:bg-elevated hover:text-primary',
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-elevated text-sm font-semibold uppercase text-primary"
          >
            {(label || '?').charAt(0)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-primary">
              {label}
            </span>
            <span className="flex items-center gap-1 font-mono text-xs lowercase text-muted">
              <LayoutDashboard className="size-3" aria-hidden="true" />
              Dashboard
            </span>
          </span>
        </Link>
      ) : (
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className={buttonVariants({
            variant: 'secondary',
            size: 'md',
            className: 'w-full',
          })}
        >
          <Plus className="size-4" aria-hidden="true" />
          Agrega tu perfil
        </Link>
      )}
    </div>
  )
}
