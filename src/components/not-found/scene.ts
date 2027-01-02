import { DEER_X, OBSTACLES, type ObstacleKind, type Run } from './runner'

export const SCENE_HEIGHT = 112
const GROUND = SCENE_HEIGHT - 12

/** `#` is the main colour of a sprite and `o` the page showing through. */
const DEER_TOP = [
  '...............#..#..#..',
  '...............#.#...#..',
  '................##..##..',
  '.................#.#....',
  '..............#.####....',
  '...............##o###...',
  '................########',
  '................#######.',
  '...............#####....',
  '..............#####.....',
  '.#..###############.....',
  '###################.....',
  '.##################.....',
  '..################......',
  '..###############.......',
  '..######...######.......',
]
/** Belly to the ground. As tall as its hitbox, so near misses look fair. */
const DEER_PRONE = [
  '......................#..#....',
  '.......................#.##...',
  '...##########.......#.####....',
  '.##############......##o###...',
  '##################..########..',
  '.###########################..',
  '..########################....',
  '..#####################.......',
]
const PRONE_LEGS = {
  stretched: [
    '..####.......#####............',
    '.###...........####...........',
    '##...............####.........',
  ],
  gathered: [
    '...####.....#####.............',
    '....####...####...............',
    '......###....###..............',
  ],
}
const LEGS = {
  stand: [
    '..##.##....##.##........',
    '..#...#....#...#........',
    '..#...#....#...#........',
    '..#...#....#...#........',
    '..#...#....#...#........',
    '..##..##...##..##.......',
  ],
  stretched: [
    '.###.........####.......',
    '.##............##.......',
    '##..............##......',
    '#................##.....',
    '#.................#.....',
    '........................',
  ],
  gathered: [
    '...###......###.........',
    '....###....###..........',
    '......##..##............',
    '.....##....##...........',
    '....##......##..........',
    '....#........#..........',
  ],
}

const CACTUS = [
  '....###....',
  '....###....',
  '....###....',
  '....###..#.',
  '.#..###.##.',
  '##..###.##.',
  '##..###.##.',
  '##..###.##.',
  '##..######.',
  '######.....',
  '.######....',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
  '....###....',
]
const TALL_CACTUS = [
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###.....',
  '.....###..##.',
  '.##..###..##.',
  '.##..###..##.',
  '.##..###..##.',
  '.##..###..##.',
  '.##..###.###.',
  '.##..######..',
  '.##..#####...',
  '.###.###.....',
  '..######.....',
  '...#####.....',
  ...Array<string>(10).fill('.....###.....'),
]
const SIGN = [
  '#################',
  '#ooooooooooooooo#',
  '#oo#o#o###o#o#oo#',
  '#oo#o#o#o#o#o#oo#',
  '#oo###o#o#o###oo#',
  '#oooo#o#o#ooo#oo#',
  '#oooo#o###ooo#oo#',
  '#ooooooooooooooo#',
  '#################',
  ...Array<string>(11).fill('.......###.......'),
]
/** Flies to the left, bill first. */
const PELICAN_UP = [
  '............###.....',
  '......###...####....',
  '.....#o##...#####...',
  '#########...#####...',
  '.#######...#######..',
  '..####.#############',
  '...##..###########..',
  '........########....',
  '....................',
]
const PELICAN_DOWN = [
  '....................',
  '......###...........',
  '.....#o##...........',
  '#########..######...',
  '.#######.#########..',
  '..####.#############',
  '...##..###########..',
  '..........#####.....',
  '...........###......',
]

const CACTUS_PAIR = CACTUS.map((row, i) => row + '..' + CACTUS[i])

/** Where each pelican of a flock flies, from its bottom left corner. */
const FLOCK = [
  [0, 0],
  [12, 10],
  [0, 20],
  [12, 29],
]

const GREEN: ObstacleKind[] = ['cactus', 'tallCactus', 'cactusPair']

interface Palette {
  ink: string
  paper: string
  soft: string
  hills: string
  accent: string
}

export function readPalette(element: Element): Palette {
  const styles = getComputedStyle(element)
  const token = (name: string) =>
    styles.getPropertyValue(`--color-${name}`).trim()
  return {
    ink: token('primary'),
    paper: token('background'),
    soft: token('muted'),
    hills: token('elevated'),
    accent: token('accent'),
  }
}

type Context = CanvasRenderingContext2D

function stamp(
  ctx: Context,
  rows: string[],
  x: number,
  bottom: number,
  color: string,
  paper: string,
) {
  const left = Math.round(x)
  const top = Math.round(GROUND - bottom) - rows.length
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      ctx.fillStyle = row[i] === 'o' ? paper : color
      ctx.fillRect(left + i, top + j, 1, 1)
    }
  })
}

/** The sierra, far behind, in steps of two pixels. */
function drawSierra(ctx: Context, palette: Palette, run: Run, scroll: number) {
  ctx.fillStyle = palette.hills
  const offset = Math.floor((scroll * 0.12) / 2)
  for (let column = 0; column * 2 < run.width; column++) {
    const at = column + offset
    const ridge =
      Math.abs(((at * 1.1) % 74) - 37) * 0.7 +
      Math.abs(((at * 0.7 + 20) % 46) - 23) * 0.6
    const height = 6 + Math.round(ridge / 2) * 2
    ctx.fillRect(column * 2, GROUND - height, 2, height)
  }
}

function drawGround(ctx: Context, palette: Palette, run: Run) {
  ctx.fillStyle = palette.soft
  ctx.fillRect(0, GROUND, run.width, 1)
  // Pebbles, scattered by index so they scroll without being stored.
  const first = Math.floor(run.distance / 17)
  for (let i = first; i * 17 - run.distance < run.width; i++) {
    const x = Math.round(i * 17 + ((i * 7) % 11) - run.distance)
    ctx.fillRect(x, GROUND + 3 + ((i * 5) % 7), 1 + ((i * 3) % 4), 1)
  }
}

function drawDeer(ctx: Context, palette: Palette, run: Run) {
  const airborne = run.height > 0
  const stride = Math.floor(run.distance / 20) % 2 ? 'gathered' : 'stretched'
  const pose = run.phase === 'ready' ? 'stand' : airborne ? 'stretched' : stride
  const sprite =
    run.ducking && !airborne
      ? [...DEER_PRONE, ...PRONE_LEGS[stride]]
      : [...DEER_TOP, ...LEGS[pose]]
  stamp(ctx, sprite, DEER_X, run.height, palette.ink, palette.paper)
}

export function drawScene(
  ctx: Context,
  palette: Palette,
  run: Run,
  calm: boolean,
) {
  ctx.clearRect(0, 0, run.width, SCENE_HEIGHT)
  drawSierra(ctx, palette, run, calm ? 0 : run.distance)
  drawGround(ctx, palette, run)
  const flap = Math.floor(run.distance / 36) % 2 ? PELICAN_UP : PELICAN_DOWN
  const sprites: Record<Exclude<ObstacleKind, 'flock'>, string[]> = {
    cactus: CACTUS,
    tallCactus: TALL_CACTUS,
    cactusPair: CACTUS_PAIR,
    sign: SIGN,
    lowPelican: flap,
    highPelican: flap,
  }
  for (const { kind, x } of run.obstacles) {
    if (kind === 'flock') {
      for (const [dx, dy] of FLOCK)
        stamp(
          ctx,
          flap,
          x + dx,
          OBSTACLES.flock.bottom + dy,
          palette.soft,
          palette.paper,
        )
      continue
    }
    const color = GREEN.includes(kind) ? palette.accent : palette.soft
    stamp(ctx, sprites[kind], x, OBSTACLES[kind].bottom, color, palette.paper)
  }
  drawDeer(ctx, palette, run)
}
