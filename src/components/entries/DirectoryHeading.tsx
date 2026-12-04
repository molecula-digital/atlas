'use client'

import { FolderOpen, MapPin, type LucideIcon } from 'lucide-react'
import { ENTRY_TYPE_CONFIG, type AtlasEntryType } from '@/config'
import { ENTRY_TYPE_ICON_MAP } from '@/lib/icons'
import { PageHeader } from '@/components/ui/PageHeader'
import type { CityInfo } from './useDirectoryFilters'

export function DirectoryHeading({
  activeType,
  activeCity,
  activeCityName,
  activeTypeName,
  cities,
  typeCounts,
  totalCount,
}: {
  activeType: string
  activeCity: string
  activeCityName?: string
  activeTypeName?: string
  cities: CityInfo[]
  typeCounts: Record<string, number>
  totalCount: number
}) {
  const typeConfig = activeType
    ? ENTRY_TYPE_CONFIG[activeType as AtlasEntryType]
    : undefined
  const cityCount = cities.find((c) => c.id === activeCity)?.count

  let headerIcon: LucideIcon = FolderOpen
  let title = 'Ecosistema tech de Sinaloa'
  let description =
    'Startups, empresas, consultoras, comunidades y talento que construyen tecnología desde Sinaloa.'
  let headerCount = totalCount
  if (typeConfig) {
    headerIcon = ENTRY_TYPE_ICON_MAP[typeConfig.icon] ?? FolderOpen
    title = typeConfig.labelPlural
    description = `${typeConfig.description}.`
    headerCount = typeCounts[activeType] ?? 0
  } else if (activeCityName) {
    headerIcon = MapPin
    title = activeCityName
    description = `Empresas, startups, comunidades y talento tech en ${activeCityName}, Sinaloa.`
    headerCount = cityCount ?? 0
  }

  return (
    <PageHeader
      breadcrumb={
        activeCityName || activeTypeName
          ? [
              { label: 'Inicio', href: '/' },
              { label: 'Directorio', href: '/directorio' },
              { label: activeCityName || activeTypeName || '' },
            ]
          : [{ label: 'Inicio', href: '/' }, { label: 'Directorio' }]
      }
      icon={headerIcon}
      label={`(${headerCount}) ${headerCount === 1 ? 'perfil' : 'perfiles'}`}
      title={title}
      description={description}
      className="pb-8 md:pb-10"
    />
  )
}
