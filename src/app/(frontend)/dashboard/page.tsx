'use client'

import { useState } from 'react'
import { useSession } from '@/lib/auth-client'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { ProfileForm } from './profile/ProfileForm'
import { MyEntries } from '@/components/dashboard/MyEntries'
import { CreateResourceCard } from '@/components/dashboard/CreateResourceCard'
import { PageHeader } from '@/components/ui/PageHeader'
import { cn } from '@/lib/utils'
import { User, FolderKanban, FolderPlus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type Tab = 'profile' | 'projects'

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'profile', label: 'Mi perfil', icon: User },
  { id: 'projects', label: 'Mis registros', icon: FolderKanban },
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
}

function getMemberSince(createdAt?: Date | string): string {
  if (!createdAt) return ''
  const date = new Date(createdAt)
  return date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
}

function DashboardContent() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState<Tab>('profile')

  const user = session?.user
  const firstName = user?.name?.split(' ')[0] || 'Usuario'

  return (
    <div className="pb-16">
      <PageHeader
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Tu panel' }]}
        label={`hola, ${firstName}`}
        title="Tu panel"
        description="Administra tu perfil y tus registros en el directorio."
        actions={
          <div className="flex max-w-full min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold text-accent"
            >
              {user?.name ? getInitials(user.name) : '?'}
            </span>
            <p className="min-w-0 truncate font-mono text-xs lowercase text-muted">
              {user?.email}
              {user?.createdAt &&
                ` · miembro desde ${getMemberSince(user.createdAt)}`}
            </p>
          </div>
        }
      />

      {/* Quick actions */}
      <section aria-labelledby="dashboard-create">
        <h2 id="dashboard-create" className="sr-only">
          Crear
        </h2>
        <CreateResourceCard
          href="/dashboard/entries/new"
          icon={FolderPlus}
          label="directorio"
          title="Agregar registro"
          description="Comparte un proyecto, comunidad, startup o perfil en el directorio."
        />
      </section>

      {/* Tabs */}
      <div className="mt-12 md:mt-14">
        <div
          role="tablist"
          aria-label="Secciones de tu panel"
          className="mb-8 flex w-full gap-1 rounded-full border border-border bg-card p-1 sm:w-fit"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`dashboard-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`dashboard-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none sm:px-4',
                  selected
                    ? 'bg-elevated text-primary'
                    : 'text-muted hover:text-primary',
                )}
              >
                <Icon className="hidden size-3.5 sm:block" aria-hidden="true" />
                {tab.label}
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`dashboard-panel-${activeTab}`}
          aria-labelledby={`dashboard-tab-${activeTab}`}
          className="@container"
        >
          {activeTab === 'profile' && <ProfileForm />}
          {activeTab === 'projects' && <MyEntries />}
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  )
}
