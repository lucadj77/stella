// I lati di una scatola uno per uno: quali sono per ogni tipo, che cosa portano di partenza e che
// cosa portano dopo le scelte dell'autore (una figura, un titolo, un sottotitolo, il verso).
import type { BoxKind } from './boxNets'
import type { BoxSpec, FaceChoice, SideSpec } from './boxSpec'

/** I lati di ogni tipo, nell'ordine in cui si scelgono */
export const SIDE_IDS: Record<BoxKind, string[]> = {
  tuck: ['front', 'back', 'left', 'right', 'top', 'bottom'],
  lid: [
    'lid.center',
    'lid.wallTop',
    'lid.wallBottom',
    'lid.wallLeft',
    'lid.wallRight',
    'base.center',
    'base.wallTop',
    'base.wallBottom',
    'base.wallLeft',
    'base.wallRight'
  ],
  band: ['band.front', 'band.back', 'band.left', 'band.right'],
  hinged: [
    'hinged.center',
    'hinged.wallBottom',
    'hinged.wallTop',
    'hinged.wallLeft',
    'hinged.wallRight',
    'hinged.bottom'
  ]
}

const FRONT = new Set(['front', 'lid.center', 'band.front', 'hinged.center'])
const BACK = new Set(['back', 'base.center', 'band.back', 'hinged.bottom'])
/** I lati che di partenza portano il titolo, e quelli che portano la scritta breve */
const TITLED = new Set([
  'left',
  'right',
  'top',
  'lid.wallTop',
  'lid.wallBottom',
  'lid.wallLeft',
  'lid.wallRight',
  'hinged.wallBottom',
  'hinged.wallLeft',
  'hinged.wallRight'
])
const NOTED = new Set(['bottom', 'base.wallBottom', 'band.left', 'band.right'])

/** I lati la cui scritta di partenza è quella breve, con il suo formato */
export const isNoted = (id: string): boolean => NOTED.has(id)

/** Il davanti o il dietro della scatola, per le scelte fatte prima che ogni lato avesse le sue */
export const sideRole = (id: string): 'front' | 'back' | null =>
  FRONT.has(id) ? 'front' : BACK.has(id) ? 'back' : null

export interface SideContext {
  /** Il primo set nella scatola, e se le sue carte hanno un retro */
  firstSet?: string
  firstHasBack: boolean
  /** Il titolo e la scritta breve della scatola */
  title: string
  note: string
  /**
   * La scatola è girata rispetto alla carta (il coperchio unito lungo il lato lungo): coperchio
   * e fondo partono girati di un quarto, così una carta in piedi li riempie
   */
  quarter?: boolean
}

export interface ResolvedSide {
  picture: Exclude<FaceChoice, { kind: 'title' }>
  fill: boolean
  turn: number
  title: string
  subtitle: string
  place: 'above' | 'over'
  /** Gli altri lati su cui la figura si stende, o tutto il pezzo */
  spread: 'all' | string[]
  spin: number
  dx: number
  dy: number
}

/** Che cosa porta un lato: le scelte dell'autore, e dove mancano quelle di partenza */
export function resolveSide(spec: BoxSpec, id: string, ctx: SideContext): ResolvedSide {
  const own: SideSpec = spec.sides?.[id] ?? {}
  const role = sideRole(id)
  const old = role ? spec[role] : null
  const band = spec.kind === 'band'
  // di partenza: la prima carta sul davanti e il suo retro sul dietro; la fascetta, stretta, il titolo
  let picture: FaceChoice = { kind: 'none' }
  if (role && !band && ctx.firstSet && (role === 'front' || ctx.firstHasBack))
    picture = { kind: 'card', set: ctx.firstSet, row: 0, side: role }
  let title = TITLED.has(id) ? ctx.title : NOTED.has(id) ? ctx.note : ''
  if (id === 'band.front') title = ctx.title
  if (old) {
    picture = old.kind === 'title' ? { kind: 'none' } : old
    title = old.kind === 'title' ? ctx.title : ''
  }
  if (own.picture) picture = own.picture.kind === 'title' ? { kind: 'none' } : own.picture
  return {
    picture: picture as ResolvedSide['picture'],
    fill: own.fill ?? (role ? spec.fill[role] : false),
    turn: own.turn ?? (ctx.quarter && role ? 90 : 0),
    title: own.title ?? title,
    subtitle: own.subtitle ?? '',
    place: own.place ?? 'above',
    spread: own.spread ?? [],
    spin: own.spin ?? 0,
    dx: own.dx ?? 0,
    dy: own.dy ?? 0
  }
}

/** Le scelte di un lato dopo un cambio: le scelte del lato vincono su quelle vecchie di davanti e dietro */
export function withSide(spec: BoxSpec, id: string, patch: SideSpec): BoxSpec {
  return { ...spec, sides: { ...spec.sides, [id]: { ...spec.sides?.[id], ...patch } } }
}
