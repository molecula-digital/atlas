'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { getCityName } from '@/config'
import {
  advance,
  duck,
  endJump,
  jump,
  kmOf,
  newRun,
  placeAt,
  type Run,
} from './runner'
import { drawScene, readPalette, SCENE_HEIGHT } from './scene'

const BEST_KEY = 'atlas:404-best-km'
/** Screen pixels per canvas pixel. */
const SCALE = 2
/** Ignores the presses that were meant as one last jump. */
const RESTART_DELAY_MS = 400
/** A tab that comes back from the background must not leap ahead. */
const MAX_FRAME_SECONDS = 0.05

// Storage can be blocked. The game then runs without a record.
function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
function saveBest(km: number) {
  try {
    localStorage.setItem(BEST_KEY, String(km))
  } catch {}
}

const placeName = (id: string | null) => (id ? getCityName(id) : 'Nayarit')

/**
 * An endless runner in the spirit of Chrome's offline dinosaur: a deer crosses
 * Sinaloa, and the score is how far south it got. The loop draws to the canvas
 * and the counter directly; React only hears about the start and the crash.
 */
export function DeerRun() {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Run['phase']>('ready')
  const [reached, setReached] = useState({ km: 0, best: 0 })

  useEffect(() => {
    const button = buttonRef.current!
    const canvas = canvasRef.current!
    const counter = counterRef.current!
    const ctx = canvas.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const listeners = new AbortController()
    const { signal } = listeners

    let palette = readPalette(canvas)
    let run = newRun(300)
    let best = loadBest()
    let crashedAt = -Infinity
    let previous = 0
    let frame = 0

    const draw = () => drawScene(ctx, palette, run, calm)

    function showCounter() {
      const km = kmOf(run)
      const record = best ? `récord ${best} km · ` : ''
      counter.textContent =
        run.phase === 'ready'
          ? record.replace(' · ', '')
          : `${record}${placeName(placeAt(km))} · ${km} km`
    }

    function loop(now: number) {
      advance(run, Math.min((now - previous) / 1000, MAX_FRAME_SECONDS))
      previous = now
      if (run.phase === 'crashed') {
        const km = kmOf(run)
        crashedAt = now
        if (km > best) saveBest((best = km))
        setReached({ km, best })
        setPhase('crashed')
      } else {
        frame = requestAnimationFrame(loop)
      }
      draw()
      showCounter()
    }

    function press() {
      if (run.phase !== 'running') {
        if (performance.now() - crashedAt < RESTART_DELAY_MS) return
        run = newRun(run.width, 'running')
        setPhase('running')
        previous = performance.now()
        frame = requestAnimationFrame(loop)
      }
      jump(run)
    }

    // A tap starts the run but a scroll does not. Once running, a touch on the
    // right half jumps and holding the left half ducks. A mouse always jumps.
    button.addEventListener(
      'pointerdown',
      (event) => {
        if (run.phase !== 'running') return
        const { left, width } = button.getBoundingClientRect()
        const onLeft = event.clientX < left + width / 2
        if (event.pointerType === 'touch' && onLeft) duck(run, true)
        else press()
      },
      { signal },
    )
    button.addEventListener(
      'click',
      (event) => {
        // `detail` is 0 when the click comes from the keyboard.
        if (run.phase !== 'running' || event.detail === 0) press()
      },
      { signal },
    )
    for (const type of ['pointerup', 'pointercancel'] as const) {
      window.addEventListener(
        type,
        (event) => {
          endJump(run)
          if (event.pointerType === 'touch') duck(run, false)
        },
        { signal },
      )
    }
    // Holding a finger down must not open the long-press menu mid-run.
    button.addEventListener(
      'contextmenu',
      (event) => run.phase === 'running' && event.preventDefault(),
      { signal },
    )

    window.addEventListener(
      'keydown',
      (event) => {
        const up = event.code === 'Space' || event.code === 'ArrowUp'
        const down = event.code === 'ArrowDown'
        if (!up && !down) return
        // Never take the keys from a field, a link or another button.
        if (event.target !== document.body && event.target !== button) return
        if (run.phase !== 'running') {
          // Only Space starts it, so the arrows keep scrolling the page.
          const { top, bottom } = button.getBoundingClientRect()
          if (event.code !== 'Space' || bottom < 0 || top > innerHeight) return
        }
        event.preventDefault()
        if (event.repeat) return
        if (down) duck(run, true)
        else press()
      },
      { signal },
    )
    window.addEventListener(
      'keyup',
      (event) => {
        if (event.code === 'ArrowDown') duck(run, false)
        if (event.code === 'Space' || event.code === 'ArrowUp') endJump(run)
        // Space also clicks a focused button on release: that would jump twice.
        if (event.code === 'Space' && event.target === button)
          event.preventDefault()
      },
      { signal },
    )

    const resize = new ResizeObserver(() => {
      run.width = canvas.width = Math.ceil(button.clientWidth / SCALE)
      canvas.height = SCENE_HEIGHT
      canvas.style.width = `${canvas.width * SCALE}px`
      draw()
    })
    resize.observe(button)

    const theme = new MutationObserver(() => {
      palette = readPalette(canvas)
      draw()
    })
    theme.observe(document.documentElement, { attributeFilter: ['class'] })

    showCounter()

    return () => {
      listeners.abort()
      resize.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  const place = placeAt(reached.km)

  return (
    <section aria-label="Juego: cruza Sinaloa" className="relative">
      {/* Over the empty sky, so a new message never moves the game. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col-reverse gap-x-6 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
        <p aria-live="polite" className="text-sm text-secondary">
          {phase === 'ready' && (
            <>
              <span className="pointer-coarse:hidden">
                Presiona espacio para correr y saltar, y ↓ para agacharte.
              </span>
              <span className="hidden pointer-coarse:inline">
                Toca para correr. A la derecha saltas; mantén a la izquierda
                para agacharte.
              </span>
            </>
          )}
          {phase === 'crashed' && (
            <>
              Llegaste a{' '}
              {place ? (
                <Link
                  href={`/directorio/${place}`}
                  className="pointer-events-auto font-medium text-primary underline decoration-accent underline-offset-4 hover:text-accent"
                >
                  {placeName(place)}
                </Link>
              ) : (
                <span className="font-medium text-primary">
                  {placeName(place)}
                </span>
              )}
              , {reached.km} km. Presiona espacio o toca para volver a correr.
            </>
          )}
        </p>
        <span
          ref={counterRef}
          aria-hidden="true"
          className="min-h-4 shrink-0 text-right font-mono text-xs text-muted lowercase tabular-nums"
        />
      </div>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Correr y saltar"
        // A finger that drifts during a run must duck, not scroll the page.
        style={{ touchAction: phase === 'running' ? 'none' : undefined }}
        className="block w-full cursor-pointer touch-manipulation overflow-hidden rounded-xl select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-[224px] max-w-none [image-rendering:pixelated]"
        />
      </button>
    </section>
  )
}
