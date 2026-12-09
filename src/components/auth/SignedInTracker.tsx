'use client'

import { useEffect } from 'react'
import { useSession } from '@/lib/auth-client'
import { captureSignedIn } from '@/lib/analytics'

const FLAG = 'atlas:signed-in-tracked'
/** A session younger than this just came back from the Google redirect. */
const FRESH_SESSION_MS = 60_000
/** A user created this close to their session is signing up right now. */
const NEW_USER_MS = 10_000

/** Logs `signed_in` once per browser session, right after a fresh login. */
export function SignedInTracker() {
  const { data } = useSession()
  const sessionCreated = data?.session?.createdAt
  const userCreated = data?.user?.createdAt

  useEffect(() => {
    if (!sessionCreated) return
    const sessionAt = new Date(sessionCreated).getTime()
    if (Number.isNaN(sessionAt) || Date.now() - sessionAt > FRESH_SESSION_MS) {
      return
    }
    try {
      if (sessionStorage.getItem(FLAG)) return
      sessionStorage.setItem(FLAG, '1')
    } catch {
      // Storage blocked: skip rather than risk a duplicate on every render.
      return
    }
    const userAt = userCreated ? new Date(userCreated).getTime() : NaN
    captureSignedIn(
      !Number.isNaN(userAt) && Math.abs(sessionAt - userAt) <= NEW_USER_MS,
    )
  }, [sessionCreated, userCreated])

  return null
}
