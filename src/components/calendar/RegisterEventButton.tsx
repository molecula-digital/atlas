'use client'

import { ArrowUpRight, CircleCheck, Ticket } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TechEvent } from '@/lib/events'
import { isPastEventDate } from '@/lib/events'
import {
  captureEventRegistrationStarted,
  type EventSurface,
} from '@/lib/analytics'

/**
 * Primary Registrarse CTA on event pages: a big accent pill shaped like an
 * admission ticket, with a dashed tear line before a round arrow stub.
 *
 * Takes the whole event rather than a URL, and reports the click itself. An
 * earlier version left reporting to the caller through an optional callback,
 * and the event page — which renders this twice for its responsive layout and
 * lets CSS pick one — wired up only the copy that mobile sees. Desktop
 * registrations went uncounted, and the metric looked healthy the whole time.
 * Requiring the identity here is what makes an untracked instance impossible
 * to write.
 */
export function RegisterEventButton({
  event,
  surface,
  className,
}: {
  event: TechEvent
  /** Where this button is mounted, for discovery-path attribution. */
  surface: EventSurface
  className?: string
}) {
  const url = event.registerUrl
  const disabled = isPastEventDate(event.date)

  if (!url) return null

  const content = (
    <>
      <span
        aria-hidden
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          disabled ? 'bg-border/60' : 'bg-accent-foreground/10',
        )}
      >
        {disabled ? (
          <CircleCheck className="size-5" />
        ) : (
          <Ticket className="size-5" />
        )}
      </span>

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-base font-semibold leading-tight tracking-[-0.01em]">
          {disabled ? 'Evento finalizado' : 'Registrarse'}
        </span>
        <span className="mt-0.5 truncate font-mono text-[11px] lowercase leading-tight opacity-70">
          {disabled ? 'registro cerrado' : 'reserva tu lugar'}
        </span>
      </span>

      {!disabled && (
        <>
          <span
            aria-hidden
            className="h-9 w-0 shrink-0 border-l border-dashed border-current opacity-25"
          />
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-foreground/10 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            <ArrowUpRight className="size-5" />
          </span>
        </>
      )}
    </>
  )

  const classes = cn(
    'group flex h-16 w-full items-center gap-3 rounded-full border pr-2.5 pl-3 text-left select-none transition-colors outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    disabled
      ? 'cursor-default border-border bg-elevated text-muted'
      : 'cursor-pointer border-transparent bg-accent text-accent-foreground hover:bg-accent-hover',
    className,
  )

  if (disabled) {
    return (
      <div className={classes} aria-disabled="true">
        {content}
      </div>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => captureEventRegistrationStarted(event, surface)}
      className={classes}
    >
      {content}
    </a>
  )
}
