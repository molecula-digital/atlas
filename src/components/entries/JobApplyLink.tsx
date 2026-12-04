'use client'

import { ArrowChip } from '@/components/ui/ArrowChip'
import {
  buttonVariants,
  type ButtonSize,
} from '@/components/ui/button-variants'
import { captureJobApplicationStarted } from '@/lib/analytics'

/**
 * The apply CTA on a job page. A client component purely so the click can be
 * reported — leaving the external hand-off untracked would mean the job board
 * has no conversion event at all.
 */
export function JobApplyLink({
  href,
  slug,
  title,
  company,
  modality,
  size = 'md',
  className,
}: {
  href: string
  slug: string
  title: string
  company?: string | null
  modality?: string | null
  size?: Extract<ButtonSize, 'sm' | 'md' | 'lg'>
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        captureJobApplicationStarted({ slug, title, company, modality })
      }
      className={buttonVariants({ variant: 'accent', size, className })}
    >
      Aplicar
      <ArrowChip external />
    </a>
  )
}
