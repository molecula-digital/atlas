'use client'

import { Check, Share2, X } from 'lucide-react'
import {
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/ui/button-variants'
import { useShare } from '@/hooks/useShare'
import { cn } from '@/lib/utils'
import { captureContentShared, type ShareContentType } from '@/lib/analytics'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/Tooltip'

export default function ShareButton({
  title,
  url,
  text,
  size = 'md',
  variant = 'neutral',
  className,
  iconOnly = false,
  contentType,
  contentId,
}: {
  title: string
  url: string
  text?: string
  size?: ButtonSize
  /** Pill style; defaults to the hairline `neutral` pill. */
  variant?: ButtonVariant
  className?: string
  iconOnly?: boolean
  /** What is being shared, so shares can be attributed to a content type. */
  contentType?: ShareContentType
  /** Slug or ID of the shared item. */
  contentId?: string
}) {
  const { share, status } = useShare({ title, text, url, copyText: url })
  const completed = status === 'copied' || status === 'shared'
  const feedbackLabel =
    status === 'copied'
      ? 'Link copiado'
      : status === 'shared'
        ? 'Compartido'
        : status === 'error'
          ? 'No se pudo copiar'
          : 'Compartir'

  const iconClass = size === 'lg' || size === 'icon-lg' ? 'size-4' : 'size-3.5'

  const handleShare = async () => {
    const result = await share()
    if (result === 'shared' || result === 'copied') {
      captureContentShared(result, contentType, contentId)
    }
  }

  const button = (
    <button
      type="button"
      onClick={() => void handleShare()}
      className={cn(buttonVariants({ variant, size }), className)}
      aria-label={feedbackLabel}
    >
      {completed ? (
        <>
          <Check className={cn(iconClass, 'text-accent')} />
          {!iconOnly && (
            <span className="text-accent" aria-live="polite">
              {feedbackLabel}
            </span>
          )}
        </>
      ) : status === 'error' ? (
        <>
          <X className={cn(iconClass, 'text-red-500')} />
          {!iconOnly && (
            <span className="text-red-500" aria-live="polite">
              {feedbackLabel}
            </span>
          )}
        </>
      ) : (
        <>
          <Share2 className={iconClass} />
          {!iconOnly && <span>Compartir</span>}
        </>
      )}
      {iconOnly && (
        <span className="sr-only" aria-live="polite">
          {feedbackLabel}
        </span>
      )}
    </button>
  )

  if (!iconOnly) return button

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="top">{feedbackLabel}</TooltipContent>
    </Tooltip>
  )
}
