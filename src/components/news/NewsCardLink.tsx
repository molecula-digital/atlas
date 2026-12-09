'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { captureNewsCardClicked } from '@/lib/analytics'
import type { NewsSurface } from '@/lib/analytics-events'

/** Link for a news card: logs the click with its category and placement. */
export function NewsCardLink({
  category,
  surface,
  onClick,
  ...props
}: ComponentProps<typeof Link> & {
  category: string | null | undefined
  surface: NewsSurface
}) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        captureNewsCardClicked(category, surface)
        onClick?.(event)
      }}
    />
  )
}
