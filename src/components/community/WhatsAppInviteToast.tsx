'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { EASE } from '@/components/motion/Reveal'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import { WhatsAppJoinLink } from '@/components/community/WhatsAppJoinLink'
import { ArrowChip } from '@/components/ui/ArrowChip'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  captureWhatsAppInviteDismissed,
  captureWhatsAppInviteShown,
  WHATSAPP_SURFACE,
} from '@/lib/analytics'

/** localStorage key holding when the invite last showed, or `joined`. */
const STORE_KEY = 'atlas:whatsapp-invite'

/** After showing, the invite waits this long before showing again. */
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000

function readStore(): string | null {
  try {
    return window.localStorage.getItem(STORE_KEY)
  } catch {
    return null
  }
}

function writeStore(value: string) {
  try {
    window.localStorage.setItem(STORE_KEY, value)
  } catch {
    // Private mode or blocked storage: the invite may show again, that is all.
  }
}

/** Whether this visitor should see the invite now. */
function shouldShow(): boolean {
  // `?invitacion` forces it, to check the toast without clearing storage.
  if (new URLSearchParams(window.location.search).has('invitacion')) return true
  const stored = readStore()
  if (stored === 'joined') return false
  const last = Number(stored)
  return !stored || !Number.isFinite(last) || Date.now() - last > COOLDOWN_MS
}

const subscribe = () => () => {}

/** True on the client after hydration; false on the server and while hydrating. */
function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}

/**
 * A quiet invitation to the WhatsApp group in the bottom corner. It does not
 * block the page: it slides in `delayMs` after mount (right away by default),
 * rendered in a portal on `document.body`. It cannot live inside the hero,
 * whose stacking context would keep it under later sections. At most once every 14
 * days per browser and never after a join, and stays until it is closed or
 * followed. Shown, dismissed and joined are separate events, so the toast's
 * conversion can be read on its own.
 */
export function WhatsAppInviteToast({ delayMs = 0 }: { delayMs?: number }) {
  const [visible, setVisible] = useState(false)
  const isClient = useIsClient()

  useEffect(() => {
    if (!shouldShow()) return
    const timer = window.setTimeout(() => {
      writeStore(String(Date.now()))
      setVisible(true)
      captureWhatsAppInviteShown()
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [delayMs])

  if (!isClient) return null

  return createPortal(
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="status"
          aria-label="Invitación al grupo de WhatsApp"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="fixed inset-x-4 bottom-4 z-40 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[22rem]"
        >
          <div className="relative flex gap-3 rounded-2xl border border-border bg-card p-4 pr-10 shadow-xl">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/12 text-accent">
              <WhatsAppIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">
                Únete a la comunidad en WhatsApp
              </p>
              <p className="mt-1 text-[13px] leading-snug text-secondary">
                Meetups, preguntas y vacantes del ecosistema tech de Sinaloa.
              </p>
              <WhatsAppJoinLink
                surface={WHATSAPP_SURFACE.inviteToast}
                onClick={() => {
                  writeStore('joined')
                  setVisible(false)
                }}
                className={buttonVariants({
                  variant: 'accent',
                  size: 'sm',
                  className: 'mt-3',
                })}
              >
                Unirme al grupo
                <ArrowChip external className="size-5" />
              </WhatsAppJoinLink>
            </div>
            <button
              type="button"
              aria-label="Cerrar invitación"
              onClick={() => {
                setVisible(false)
                captureWhatsAppInviteDismissed()
              }}
              className={buttonVariants({
                variant: 'ghost',
                size: 'icon-sm',
                className: 'absolute top-2 right-2',
              })}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>,
    document.body,
  )
}
