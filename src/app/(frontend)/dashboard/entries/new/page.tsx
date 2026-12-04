import type { Metadata } from 'next'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { SINALOA_CITIES } from '@/config'
import { PageHeader } from '@/components/ui/PageHeader'
import SubmitWizard from '@/components/forms/submit-wizard'

export const metadata: Metadata = {
  title: 'Agregar Registro',
  robots: { index: false },
}

export default function NewEntryPage() {
  const cities = [
    { id: 'global', name: 'Global (sin ubicación específica)' },
    ...SINALOA_CITIES.map((m) => ({ id: m.id, name: m.name })),
  ]

  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl pb-16">
        <PageHeader
          breadcrumb={[
            { label: 'Tu panel', href: '/dashboard' },
            { label: 'Mis registros', href: '/dashboard' },
            { label: 'Agregar registro' },
          ]}
          title="Agregar registro"
          description="Startup, empresa, consultora, comunidad, centro de investigación o perfil. Lo revisamos antes de publicarlo."
          className="pb-8 md:pb-10"
        />
        <SubmitWizard cities={cities} />
      </div>
    </AuthGuard>
  )
}
