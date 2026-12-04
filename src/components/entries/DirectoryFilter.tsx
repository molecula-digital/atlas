'use client'

import { WHATSAPP_SURFACE } from '@/lib/analytics-events'
import { WhatsAppCta } from '@/components/sections/WhatsAppCta'
import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { DirectoryHeading } from './DirectoryHeading'
import { DirectoryListing } from './DirectoryListing'
import { DirectoryToolbar } from './DirectoryToolbar'
import { useDirectoryFilters, type CityInfo } from './useDirectoryFilters'

interface Props {
  cities: CityInfo[]
  typeCounts?: Record<string, number>
  totalCount?: number
  initialType?: string
  initialCity?: string
  pageSize?: number
}

/**
 * Calls `onChange` whenever the query string changes. It lives in its own
 * Suspense boundary because `useSearchParams` opts its component out of static
 * rendering; the listing itself stays in the server HTML.
 */
function DirectoryUrlWatcher({ onChange }: { onChange: () => void }) {
  const key = useSearchParams().toString()
  useEffect(() => {
    onChange()
  }, [key, onChange])
  return null
}

export default function DirectoryFilter({
  cities,
  typeCounts = {},
  totalCount = 0,
  initialType = '',
  initialCity = '',
  pageSize = 18,
}: Props) {
  const filters = useDirectoryFilters({
    cities,
    activeType: initialType,
    activeCity: initialCity,
  })

  return (
    <div id="directory-top">
      <Suspense fallback={null}>
        <DirectoryUrlWatcher onChange={filters.syncFromURL} />
      </Suspense>
      <DirectoryHeading
        activeType={initialType}
        activeCity={initialCity}
        activeCityName={filters.activeCityName}
        activeTypeName={filters.activeTypeName}
        cities={cities}
        typeCounts={typeCounts}
        totalCount={totalCount}
      />
      <DirectoryToolbar
        filters={filters}
        typeCounts={typeCounts}
        totalCount={totalCount}
        activeType={initialType}
        activeCity={initialCity}
      />
      <DirectoryListing
        filters={filters}
        activeType={initialType}
        pageSize={pageSize}
      />
      <WhatsAppCta
        className="mt-14 md:mt-20"
        surface={WHATSAPP_SURFACE.directory}
        titleId="whatsapp-cta-title"
      />
    </div>
  )
}
