'use client'

import type { ReactNode } from 'react'
import { WHATSAPP_URL } from '@/config'
import {
  captureWhatsAppJoinStarted,
  type WhatsAppSurface,
} from '@/lib/analytics'

/**
 * The one way to link to the WhatsApp community.
 *
 * The link is scattered across the site — the hero, the invite toast, the
 * footer, and the CTA block on several page types. Routing every placement
 * through here means the URL and the reported surface cannot drift, and a
 * new placement has to name itself.
 */
export function WhatsAppJoinLink({
  surface,
  className,
  onClick,
  children,
}: {
  /** Required: an unnamed placement is one we cannot tell apart later. */
  surface: WhatsAppSurface
  className?: string
  /** Runs after the join is reported. */
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        captureWhatsAppJoinStarted(surface)
        onClick?.()
      }}
      className={className}
    >
      {children}
    </a>
  )
}
