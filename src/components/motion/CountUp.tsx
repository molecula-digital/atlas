'use client'

import { useEffect, useRef } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { EASE } from './Reveal'

/**
 * A number that counts up from 0 the first time it scrolls into view. The
 * server renders the final value, so the figure is right without JavaScript
 * and under reduced motion.
 */
export function CountUp({
  value,
  className,
  duration = 0.5,
}: {
  value: number
  className?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (reduce || value === 0) {
      node.textContent = String(value)
      return
    }
    if (!inView) return
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [inView, reduce, value, duration])

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  )
}
