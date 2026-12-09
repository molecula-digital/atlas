'use client'

import type { ReactNode } from 'react'
import { captureEntryLinkClicked, type EntryLinkType } from '@/lib/analytics'

const HOST_LINK_TYPES: [RegExp, EntryLinkType][] = [
  [/(^|\.)linkedin\.com$/, 'linkedin'],
  [/(^|\.)github\.com$/, 'github'],
  [/(^|\.)(x|twitter)\.com$/, 'x'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
]

/** Maps a known social host to its link type; anything else is `other`. */
export function linkTypeFromHref(href: string): EntryLinkType {
  try {
    const host = new URL(href).hostname.toLowerCase()
    return HOST_LINK_TYPES.find(([re]) => re.test(host))?.[1] ?? 'other'
  } catch {
    return 'other'
  }
}

/**
 * Outbound link on an entry page. Client boundary so server pages can log the
 * click; it never blocks navigation. Without `linkType` it is derived from the
 * host (a plain website URL is `other`, so pass `website` / `hiring`).
 */
export function EntryExternalLink({
  href,
  entry,
  linkType,
  className,
  children,
  ...aria
}: {
  href: string
  entry: { slug: string; entryType: string }
  linkType?: EntryLinkType
  className?: string
  children: ReactNode
  'aria-label'?: string
  title?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...aria}
      onClick={() =>
        captureEntryLinkClicked(linkType ?? linkTypeFromHref(href), entry)
      }
    >
      {children}
    </a>
  )
}
