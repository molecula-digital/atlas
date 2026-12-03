'use client'

import { useState, useEffect } from 'react'
import { fetchPaginated } from '@/lib/api'
import { EntryCard } from './EntryCard'
import { EntryCardSkeleton } from './EntryCardSkeleton'
import type { Entry, Media } from '@/payload-types'

export function RandomEntries() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPaginated<Entry>('/api/directory/entries', {
      limit: '3',
      sort: 'random',
    })
      .then((res) => setEntries(res.docs))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <EntryCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (entries.length === 0) return null

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => {
        const logo =
          typeof entry.logo === 'object' && entry.logo !== null
            ? (entry.logo as Media)
            : null

        return (
          <EntryCard
            key={entry.id}
            slug={entry.slug}
            name={entry.name}
            tagline={entry.tagline ?? undefined}
            entryType={entry.entryType}
            logo={logo && logo.url ? { url: logo.url, alt: logo.alt } : null}
            coverImage={
              typeof entry.coverImage === 'object' && entry.coverImage?.url
                ? { url: entry.coverImage.url, alt: entry.coverImage.alt }
                : null
            }
            city={entry.city}
          />
        )
      })}
    </div>
  )
}
