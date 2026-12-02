'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'

/** Same curve the site uses for its CSS motion (logo wink, theme toggle). */
export const EASE = [0.22, 1, 0.36, 1] as const

/** Plays once, a little before the element is fully on screen. */
const VIEWPORT = { once: true, margin: '0px 0px -12% 0px' } as const

const TAGS = { div: motion.div, ul: motion.ul, li: motion.li } as const
type Tag = keyof typeof TAGS

/**
 * Fades and lifts its content into place the first time it scrolls into
 * view. With reduced motion the content is simply shown.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 6,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.3, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

const container: Variants = {
  hidden: {},
  show: (delay: number = 0) => ({
    transition: { staggerChildren: 0.03, delayChildren: delay },
  }),
}

const item: Variants = {
  hidden: { opacity: 0, y: 4 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE } },
}

/** Reveals its `StaggerItem` children one after another. */
export function Stagger({
  children,
  className,
  as = 'div',
  delay = 0,
  'aria-label': ariaLabel,
}: {
  children: ReactNode
  className?: string
  as?: Tag
  delay?: number
  'aria-label'?: string
}) {
  const reduce = useReducedMotion()
  const Component = TAGS[as]
  return (
    <Component
      className={className}
      aria-label={ariaLabel}
      variants={container}
      custom={delay}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </Component>
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  as?: Tag
}) {
  const Component = TAGS[as]
  return (
    <Component className={className} variants={item}>
      {children}
    </Component>
  )
}
