'use client'

import type { ComponentProps } from 'react'
import { captureNewsSourceClicked } from '@/lib/analytics'

/** External link to the original article: logs the click with its category. */
export function NewsSourceLink({
  category,
  onClick,
  ...props
}: ComponentProps<'a'> & { category: string | null | undefined }) {
  return (
    <a
      {...props}
      onClick={(event) => {
        captureNewsSourceClicked(category)
        onClick?.(event)
      }}
    />
  )
}
