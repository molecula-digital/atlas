'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { captureNavLinkClicked } from '@/lib/analytics'
import type { NavLocation } from '@/lib/analytics-events'

/**
 * A `<Link>` or external `<a>` that logs a nav click with a short destination
 * key. Lets server components (the footer) keep their markup.
 */
export function TrackedNavLink({
  location,
  destination,
  external = false,
  onClick,
  ...props
}: Omit<ComponentProps<'a'>, 'href'> & {
  href: string
  location: NavLocation
  destination: string
  external?: boolean
}) {
  const handleClick: ComponentProps<'a'>['onClick'] = (event) => {
    captureNavLinkClicked(location, destination)
    onClick?.(event)
  }
  if (external) return <a {...props} onClick={handleClick} />
  return <Link {...props} onClick={handleClick} />
}
