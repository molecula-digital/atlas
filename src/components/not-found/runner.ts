/**
 * Rules of the 404 runner: a deer crosses Sinaloa from north to south.
 * Units are canvas pixels and seconds, and heights grow up from the ground.
 * Drawing lives in `scene.ts`.
 */

/**
 * Stops along the coast, with the kilometres from Ahome measured between the
 * municipality centroids of the site map.
 */
const ROUTE = [
  { id: 'ahome', km: 0 },
  { id: 'guasave', km: 77 },
  { id: 'salvador-alvarado', km: 125 },
  { id: 'culiacan', km: 241 },
  { id: 'elota', km: 322 },
  { id: 'san-ignacio', km: 371 },
  { id: 'mazatlan', km: 425 },
  { id: 'rosario', km: 493 },
  { id: 'escuinapa', km: 532 },
]
/** Kilometres after Escuinapa where the deer leaves the state. */
const STATE_LINE_KM = ROUTE[ROUTE.length - 1].km + 40

const PIXELS_PER_KM = 42

export const DEER_X = 24
const DEER_WIDTH = 24
const STANDING_HEIGHT = 20
const DUCKING_HEIGHT = 11
/** How far sprites may overlap before it counts as a crash. */
const SLACK = 4

const GRAVITY = 1300
const JUMP_SPEED = 345
/** Letting go early trims the jump to this upward speed. */
const SHORT_JUMP_SPEED = 130
/** Ducking in the air pulls the deer down. */
const DIVE_SPEED = -420
const AIR_TIME = (2 * JUMP_SPEED) / GRAVITY

const START_SPEED = 165
const TOP_SPEED = 340
const ACCELERATION = 3.5
/** Seconds an obstacle stays in view before it reaches the left edge. */
const MIN_NOTICE = 0.8
const STEP = 1 / 120

/** `fromKm` brings in the harder ones later. */
export const OBSTACLES = {
  cactus: { width: 11, height: 17, bottom: 0, fromKm: 0 },
  tallCactus: { width: 13, height: 25, bottom: 0, fromKm: 20 },
  sign: { width: 17, height: 20, bottom: 0, fromKm: 45 },
  cactusPair: { width: 24, height: 17, bottom: 0, fromKm: 80 },
  /** Too tall to jump: the only way past is under it. */
  flock: { width: 32, height: 38, bottom: 13, fromKm: 30 },
  /** Jump it or duck under it. */
  lowPelican: { width: 20, height: 9, bottom: 13, fromKm: 120 },
  /** Passes over the deer, unless it jumps. */
  highPelican: { width: 20, height: 9, bottom: 30, fromKm: 160 },
} as const

export type ObstacleKind = keyof typeof OBSTACLES
const KINDS = Object.keys(OBSTACLES) as ObstacleKind[]

export interface Run {
  width: number
  phase: 'ready' | 'running' | 'crashed'
  distance: number
  speed: number
  height: number
  rise: number
  ducking: boolean
  untilNext: number
  obstacles: { kind: ObstacleKind; x: number }[]
}

export function newRun(width: number, phase: Run['phase'] = 'ready'): Run {
  return {
    width,
    phase,
    distance: 0,
    speed: START_SPEED,
    height: 0,
    rise: 0,
    ducking: false,
    untilNext: 60,
    obstacles: [],
  }
}

export const kmOf = (run: Run) => Math.floor(run.distance / PIXELS_PER_KM)

/** Municipality id at that kilometre, or null once past the state line. */
export function placeAt(km: number): string | null {
  if (km >= STATE_LINE_KM) return null
  return ROUTE.findLast((stop) => km >= stop.km)!.id
}

export function jump(run: Run) {
  if (run.height > 0) return
  run.ducking = false
  run.rise = JUMP_SPEED
}

export function endJump(run: Run) {
  run.rise = Math.min(run.rise, SHORT_JUMP_SPEED)
}

export function duck(run: Run, on: boolean) {
  run.ducking = on
  if (on && run.height > 0) run.rise = Math.min(run.rise, DIVE_SPEED)
}

/** Advances in fixed steps, so a slow frame plays the same as a fast one. */
export function advance(run: Run, seconds: number, random = Math.random) {
  for (let left = seconds; left > 0 && run.phase === 'running'; left -= STEP)
    step(run, Math.min(left, STEP), random)
}

function step(run: Run, dt: number, random: () => number) {
  // A narrow screen shows less of what is coming, so it stays slower.
  const limit = Math.min(TOP_SPEED, run.width / MIN_NOTICE)
  run.speed = Math.min(limit, run.speed + ACCELERATION * dt)
  const moved = run.speed * dt
  run.distance += moved

  if (run.height > 0 || run.rise > 0) {
    run.height = Math.max(0, run.height + run.rise * dt)
    run.rise = run.height > 0 ? run.rise - GRAVITY * dt : 0
  }

  for (const obstacle of run.obstacles) obstacle.x -= moved
  run.obstacles = run.obstacles.filter(
    ({ kind, x }) => x + OBSTACLES[kind].width > 0,
  )

  run.untilNext -= moved
  if (run.untilNext <= 0) {
    const km = kmOf(run)
    const ready = KINDS.filter((kind) => km >= OBSTACLES[kind].fromKm)
    const kind = ready[Math.floor(random() * ready.length)]
    run.obstacles.push({ kind, x: run.width })
    // Enough room to land and take off again.
    run.untilNext =
      OBSTACLES[kind].width + run.speed * (AIR_TIME + 0.4 + random())
  }

  if (run.obstacles.some((obstacle) => touches(run, obstacle)))
    run.phase = 'crashed'
}

function touches(run: Run, { kind, x }: Run['obstacles'][number]) {
  const { width, height, bottom } = OBSTACLES[kind]
  const top =
    run.height +
    (run.ducking && run.height === 0 ? DUCKING_HEIGHT : STANDING_HEIGHT)
  return (
    DEER_X + DEER_WIDTH - SLACK > x &&
    DEER_X + SLACK < x + width &&
    run.height < bottom + height - SLACK &&
    top > bottom
  )
}
