'use client'

import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Faq {
  question: string
  answer: string
}

/** Same curve the site uses for its CSS motion (logo wink, theme toggle). */
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Numbered accordion. Answers stay in the DOM while closed (height 0, inert)
 * so their text is still in the server-rendered HTML.
 */
export function FaqAccordion({ faqs }: { faqs: readonly Faq[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set())
  const reduceMotion = useReducedMotion()
  const baseId = useId()

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  const duration = reduceMotion ? 0 : 0.22

  return (
    <ul className="space-y-3">
      {faqs.map((faq, index) => {
        const isOpen = open.has(index)
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`

        return (
          <li
            key={faq.question}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="group flex w-full cursor-pointer items-start gap-4 px-5 py-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <span
                  aria-hidden="true"
                  className="mt-1 w-6 shrink-0 font-mono text-xs tabular-nums text-muted"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 font-sans text-base font-semibold leading-snug tracking-[-0.01em] text-primary md:text-lg">
                  {faq.question}
                </span>
                <motion.span
                  aria-hidden="true"
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200',
                    isOpen
                      ? 'bg-primary text-background'
                      : 'bg-elevated text-secondary group-hover:text-primary',
                  )}
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration, ease: EASE }}
                >
                  <Plus className="size-4" />
                </motion.span>
              </button>
            </h3>
            <motion.div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!isOpen}
              initial={false}
              animate={{
                height: isOpen ? 'auto' : 0,
                opacity: isOpen ? 1 : 0,
              }}
              transition={{
                height: { duration, ease: EASE },
                opacity: { duration: duration * 0.8, ease: 'easeOut' },
              }}
              className="overflow-hidden"
            >
              <motion.p
                initial={false}
                animate={{ y: isOpen ? 0 : -6 }}
                transition={{ duration, ease: EASE }}
                className="pr-5 pb-6 pl-5 sm:pr-16 sm:pl-[3.75rem] text-[15px] leading-relaxed text-secondary"
              >
                {faq.answer}
              </motion.p>
            </motion.div>
          </li>
        )
      })}
    </ul>
  )
}
