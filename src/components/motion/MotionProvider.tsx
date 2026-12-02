'use client'

import type { ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

/**
 * Site-wide motion settings. With the OS "reduce motion" setting on, Motion
 * drops transform animations (movement, scale) and keeps simple fades.
 * Components keep the same `initial` state on server and client, so there is
 * no hydration mismatch to strand content at opacity 0.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
