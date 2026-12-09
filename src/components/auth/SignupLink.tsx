'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'
import { captureSignupCtaClicked, type SignupSurface } from '@/lib/analytics'

/**
 * Every "Agrega tu perfil" style link into the dashboard goes through here, so
 * the start of the sign-up funnel is logged with the placement it came from.
 * Server components can render it: it is the client boundary for the click.
 */
export function SignupLink({
  surface,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & {
  /** Required: an unnamed placement cannot be told apart later. */
  surface: SignupSurface
  href?: string
}) {
  return (
    <Link
      {...props}
      href={props.href ?? '/dashboard'}
      onClick={(event) => {
        captureSignupCtaClicked(surface)
        onClick?.(event)
      }}
    />
  )
}
