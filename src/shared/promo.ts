// L'immagine di presentazione di un gioco: i suoi componenti disposti su un piano, come in una
// foto dall'alto. Qui c'è la scena (che cosa sta dove) e i due modi di comporla: i soli componenti,
// messi in posa a gruppi, o la disposizione di un tavolo di gioco, di cui restano solo i pezzi
// (niente aree, pulsanti, contatori o nomi). Il disegno è in renderer/promo.
import type { LoadedSet } from './project'
import { rowToCard } from './model/bind'
import { copiesColumn } from './model/copies'
import { DIE_ROWS, dieOf, type DieType } from './model/dice'
import { solidFaceCount } from './model/solids'
import { isPageSet, kindOf, type ComponentKind, type Template } from './model/template'
import { genericOf, seededRandom, type TableCard, type TableState } from './table'

/** Un pezzo della scena: una faccia di un componente, con il centro in mm sul piano */
export interface PromoItem {
  id: string
  card: TableCard
  /** Si vede il fronte */
  faceUp: boolean
  x: number
  y: number
  w: number
  h: number
  /** Gradi, in senso orario, attorno al centro */
  rotate: number
  /** Quanti pezzi stanno sotto (un mazzo, una pila): si disegnano come spessore */
  under?: number
  /** Quanto è alto sul piano, in mm: una carta quasi niente, un mazzo le sue carte, un dado il lato */
  thick?: number
  /** Sta in piedi (pedine, sagome): nell'inquadratura inclinata si vede dritto, alto `h` */
  upright?: boolean
  /** Il fianco: il taglio di carte impilate, o il colore del corpo del pezzo (un dado); se no cartone */
  side?: 'cards' | 'body'
  /**
   * Come mostrarlo nell'inquadratura inclinata, al posto della sua forma piatta: in piedi con la
   * sua immagine, o come una pedina, un meeple, un cubetto o un dischetto del suo colore
   */
  as?: PromoAs
  /** Un dado del progetto: nell'inquadratura inclinata è il suo solido, con tutte le facce */
  die?: DieType
}

/**
 * Le facce del solido di un dado, nell'ordine del solido, e quale sta in alto: le righe del set
 * che fanno il dado a cui appartiene la faccia mostrata (il d3 mette ogni riga su due facce)
 */
export function dieCards(it: Pick<PromoItem, 'card' | 'die'>): {
  cards: TableCard[]
  value: number
} | null {
  if (!it.die || genericOf(it.card)) return null
  const n = DIE_ROWS[it.die]
  const first = Math.floor((it.card.row - 1) / n) * n + 1
  return {
    cards: Array.from({ length: solidFaceCount(it.die) }, (_, k) => ({
      set: it.card.set,
      row: first + (k % n)
    })),
    value: it.card.row - first
  }
}

export type PromoAs = 'stand' | 'pawn' | 'meeple' | 'cube' | 'disc'
export const PROMO_AS: PromoAs[] = ['stand', 'pawn', 'meeple', 'cube', 'disc']

/** Spessore di una carta e di un pezzo di cartone, in mm */
export const CARD_THICK = 0.3
export const BOARD_THICK = 2
/** Lo spessore di una pedina in piedi (un centimetro, come quelle vere) e di un meeple di legno */
export const STANDEE_THICK = 10
export const MEEPLE_THICK = 8
/** Oltre questa altezza una pila non cresce più nella foto */
const PILE_MAX = 30

/**
 * Il volume di un pezzo nella foto: quanto è alto e se sta in piedi. `count` è quanti ne stanno
 * impilati (un mazzo, una riserva); i pezzi generici (pedine, cubetti, dadi) si riconoscono da soli
 */
export function volumeOf(
  card: TableCard,
  kind: ComponentKind,
  w: number,
  count = 1
): Pick<PromoItem, 'thick' | 'upright' | 'side'> {
  const g = genericOf(card)
  if (g) {
    // un meeple è una sagoma di legno spessa; una pedina è tonda, e si mostra di fronte
    if (g.shape === 'meeple') return { thick: MEEPLE_THICK, upright: true, side: 'body' }
    if (g.shape === 'pawn') return { thick: 0, upright: true }
    if (g.shape === 'cube') return { thick: w, side: 'body' }
    if (g.shape === 'disc') return { thick: Math.min(PILE_MAX, 4 * count), side: 'body' }
    if (/^d\d+$/.test(g.shape)) return { thick: w * 0.9, side: 'body' }
    return { thick: BOARD_THICK, side: 'body' }
  }
  if (kind === 'die') return { thick: w, side: 'body' }
  if (kind === 'standee') return { thick: STANDEE_THICK, upright: true }
  const paper = kind === 'card' || kind === 'page'
  return {
    thick: Math.min(PILE_MAX, (paper ? CARD_THICK : BOARD_THICK) * Math.max(1, count)),
    ...(paper ? { side: 'cards' as const } : {})
  }
}

export type PromoSurface =
  'wood' | 'felt' | 'slate' | 'marble' | 'concrete' | 'linen' | 'cork' | 'paper' | 'plain'

/** La luce della scena: diurna morbida, calda di lampada, fredda, un faretto, o nessuna */
export type PromoLight = 'day' | 'warm' | 'cool' | 'spot' | 'flat'

/** Da dove si guarda: 0, 0, 1 è dall'alto, dritto, con tutta la scena inquadrata */
export interface PromoCamera {
  /** Gradi dalla verticale: 0 dall'alto, verso 60 sempre più radente */
  tilt: number
  /** Gradi di giro attorno alla scena, in senso orario */
  turn: number
  /** Quanto ci si avvicina: 1 inquadra tutta la scena */
  zoom: number
  /** Di quanto è spostato il punto guardato dal centro della scena, in mm sul piano */
  panX?: number
  panY?: number
}

export const FLAT_CAMERA: PromoCamera = { tilt: 0, turn: 0, zoom: 1 }
export const isFlat = (c: PromoCamera): boolean =>
  !c.tilt && !c.turn && c.zoom === 1 && !c.panX && !c.panY

export interface PromoScene {
  /** Misure del piano inquadrato, in mm */
  width: number
  height: number
  surface: PromoSurface
  /** Il colore del piano: per `plain` è tutto, per gli altri dà la tinta */
  color: string
  /** Quanto è marcata l'ombra dei pezzi, da 0 a 1 */
  shadow: number
  light: PromoLight
  /** Da dove viene la luce, in gradi in senso orario da «in alto»: le ombre cadono dall'altra parte */
  lightFrom: number
  camera: PromoCamera
  /** In ordine di disegno: l'ultimo sta sopra */
  items: PromoItem[]
}

/** Come si compone la scena: i componenti in posa o stesi, un tavolo di gioco, o il tavolo aperto */
export type PromoMode = 'components' | 'spread' | 'table' | 'position'

/** Tutte le scelte di un'immagine: le stesse nella finestra e dalla riga di comando */
export interface PromoOptions {
  mode: PromoMode
  /** Il tavolo di gioco (il nome del suo file), per `table` */
  table: string
  players: number
  /** Quanti pezzi per set, in posa */
  perSet: number
  /** I set da mostrare, per i componenti in posa e stesi: vuoto vale tutti */
  sets: string[]
  seed: number
  format: PromoFormat
  surface: PromoSurface
  color: string
  shadow: number
  light: PromoLight
  lightFrom: number
  tilt: number
  turn: number
  zoom: number
  panX: number
  panY: number
  /** Larghezza dell'immagine in pixel */
  width: number
  /** Set i cui pezzi si mostrano in un'altra forma nell'inquadratura inclinata (nuove pose) */
  shapes?: Record<string, PromoAs>
}

export const PROMO_SURFACES: PromoSurface[] = [
  'wood',
  'felt',
  'slate',
  'marble',
  'concrete',
  'linen',
  'cork',
  'paper',
  'plain'
]
export const PROMO_LIGHTS: PromoLight[] = ['day', 'warm', 'cool', 'spot', 'flat']

/** I colori di base dei piani */
export const SURFACE_COLOR: Record<PromoSurface, string> = {
  wood: '#8a5a33',
  felt: '#1f6b4a',
  slate: '#2b2f36',
  marble: '#e9e6e1',
  concrete: '#9b9a96',
  linen: '#c9b99a',
  cork: '#b98d5d',
  paper: '#efe9dc',
  plain: '#ffffff'
}

/** Le proporzioni proposte per l'immagine: larghezza / altezza */
export const PROMO_FORMATS = { wide: 16 / 9, square: 1, tall: 4 / 5 } as const
export type PromoFormat = keyof typeof PROMO_FORMATS

/** Le scelte di partenza */
export const DEFAULT_PROMO: PromoOptions = {
  mode: 'components',
  table: '',
  players: 2,
  perSet: 4,
  sets: [],
  seed: 1,
  format: 'wide',
  surface: 'wood',
  color: SURFACE_COLOR.wood,
  shadow: 0.6,
  light: 'day',
  lightFrom: -45,
  tilt: 0,
  turn: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
  width: 2400
}

/** La scena di una composizione con le sue scelte */
export function sceneOf(
  o: PromoOptions,
  size: { width: number; height: number },
  items: PromoItem[]
): PromoScene {
  return {
    width: size.width,
    height: size.height,
    surface: o.surface,
    color: o.color,
    shadow: o.shadow,
    light: o.light,
    lightFrom: o.lightFrom,
    camera: { tilt: o.tilt, turn: o.turn, zoom: o.zoom, panX: o.panX, panY: o.panY },
    items
  }
}

/** Le misure del rettangolo che contiene un pezzo ruotato */
function bounds(w: number, h: number, rotate: number): { w: number; h: number } {
  const a = (rotate * Math.PI) / 180
  const c = Math.abs(Math.cos(a))
  const s = Math.abs(Math.sin(a))
  return { w: w * c + h * s, h: w * s + h * c }
}

/** Il rettangolo che contiene tutti i pezzi */
export function sceneBounds(items: PromoItem[]): { x: number; y: number; w: number; h: number } {
  if (!items.length) return { x: 0, y: 0, w: 0, h: 0 }
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const it of items) {
    const b = bounds(it.w, it.h, it.rotate)
    x0 = Math.min(x0, it.x - b.w / 2)
    y0 = Math.min(y0, it.y - b.h / 2)
    x1 = Math.max(x1, it.x + b.w / 2)
    y1 = Math.max(y1, it.y + b.h / 2)
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/**
 * Inquadra i pezzi: li sposta perché stiano al centro di un piano con quelle proporzioni, con un
 * margine attorno (in parte del lato corto)
 */
export function frameScene(
  items: PromoItem[],
  ratio: number,
  margin = 0.08
): { width: number; height: number; items: PromoItem[] } {
  const b = sceneBounds(items)
  if (!items.length) return { width: 160 * ratio, height: 160, items }
  const pad = Math.max(8, Math.min(b.w, b.h) * margin)
  let width = b.w + 2 * pad
  let height = b.h + 2 * pad
  if (width / height < ratio) width = height * ratio
  else height = width / ratio
  const dx = width / 2 - (b.x + b.w / 2)
  const dy = height / 2 - (b.y + b.h / 2)
  return {
    width,
    height,
    items: items.map((it) => ({ ...it, x: it.x + dx, y: it.y + dy }))
  }
}

/** Un gruppo di pezzi in posa: i pezzi attorno a (0,0) e l'ingombro */
interface Pose {
  items: Omit<PromoItem, 'id'>[]
  w: number
  h: number
}

/**
 * La posa dei componenti di un set: le carte a ventaglio, i pezzi piccoli sparsi, un pezzo grande
 * (tabellone) da solo, i dadi affiancati. `n` è quanti pezzi mostrare al massimo
 */
function pose(set: LoadedSet, tpl: Template, n: number, random: () => number): Pose {
  const rows = set.data?.rows ?? []
  const copies = copiesColumn(set)
  // le righe che esistono davvero (copie > 0), distribuite lungo il set per mostrarne di diverse
  const live = rows
    .map((row, i) => ({ row: i + 1, amount: rowToCard(set.data!.headers, row, copies).amount }))
    .filter((r) => r.amount > 0)
  if (!live.length) return { items: [], w: 0, h: 0 }
  const { width: w, height: h } = tpl
  const big = Math.max(w, h) >= 180
  const small = Math.max(w, h) <= 40
  const dieType = dieOf(tpl)
  const die = !!dieType
  // un dado a molte facce è più largo della sua faccia: i dadi stanno più distanti
  const wide = { d2: 1, d3: 1, d4: 1.2, d6: 1, d8: 1.5, d10: 1.7, d12: 2.6, d20: 2.6 }[
    dieType ?? 'd6'
  ]
  const count = big
    ? 1
    : Math.min(n, die ? 2 : small ? Math.max(n, 6) : n, live.length * (small ? 3 : 1))
  const pick = (k: number): number =>
    live[
      Math.min(live.length - 1, Math.floor((k * live.length) / Math.max(1, count))) % live.length
    ].row
  const items: Omit<PromoItem, 'id'>[] = []
  const base = { faceUp: true, w, h, ...volumeOf({ set: set.name, row: 1 }, kindOf(tpl), w) }
  if (big || count === 1) {
    items.push({ ...base, card: { set: set.name, row: pick(0) }, x: 0, y: 0, rotate: 0 })
  } else if (small || die) {
    // sparsi: una manciata, senza coprirsi troppo
    const cols = Math.ceil(Math.sqrt(count))
    for (let k = 0; k < count; k++) {
      const cx = (k % cols) - (cols - 1) / 2
      const cy = Math.floor(k / cols) - (Math.ceil(count / cols) - 1) / 2
      items.push({
        ...base,
        card: { set: set.name, row: pick(k) },
        x: (cx * w * 0.92 + (random() - 0.5) * w * 0.35) * wide,
        y: (cy * h * 0.92 + (random() - 0.5) * h * 0.35) * wide,
        rotate: Math.round((random() - 0.5) * (die ? 50 : 70))
      })
    }
  } else {
    // a ventaglio: ogni carta spostata e ruotata attorno a un punto sotto il mazzetto
    const spread = Math.min(14, 46 / Math.max(1, count - 1))
    const radius = h * 1.6
    for (let k = 0; k < count; k++) {
      const a = (k - (count - 1) / 2) * spread
      const rad = (a * Math.PI) / 180
      items.push({
        ...base,
        card: { set: set.name, row: pick(k) },
        x: Math.sin(rad) * radius,
        y: radius - Math.cos(rad) * radius,
        rotate: Math.round((a + (random() - 0.5) * 2) * 10) / 10
      })
    }
  }
  const b = sceneBounds(items.map((it, i) => ({ ...it, id: String(i) })))
  return {
    items: items.map((it) => ({ ...it, x: it.x - (b.x + b.w / 2), y: it.y - (b.y + b.h / 2) })),
    w: b.w,
    h: b.h
  }
}

/**
 * I componenti del gioco in posa, un gruppo per set: i pezzi grandi dietro, in alto, gli altri in
 * file sotto. Le pagine dei documenti e i set senza dati restano fuori
 */
export function componentsItems(
  sets: LoadedSet[],
  templates: Template[],
  options: { perSet: number; seed: number; ratio: number; hide?: string[] }
): PromoItem[] {
  const random = seededRandom(options.seed)
  const poses: { pose: Pose; big: boolean }[] = []
  for (const s of sets) {
    const tpl = templates.find((t) => t.name === s.template)
    if (!s.data || !tpl || isPageSet(s, templates) || options.hide?.includes(s.name)) continue
    const p = pose(s, tpl, options.perSet, random)
    if (p.items.length) poses.push({ pose: p, big: Math.max(tpl.width, tpl.height) >= 180 })
  }
  if (!poses.length) return []
  const gap = 14
  // la larghezza delle file: abbastanza per il pezzo più largo e per avere le proporzioni chieste
  const area = poses.reduce((n, p) => n + (p.pose.w + gap) * (p.pose.h + gap), 0)
  const widest = Math.max(...poses.map((p) => p.pose.w))
  const rowWidth = Math.max(widest, Math.sqrt(area * options.ratio))
  // prima i grandi, poi gli altri dal più alto: le file vengono piene e ordinate
  const ordered = [...poses].sort(
    (a, b) => Number(b.big) - Number(a.big) || b.pose.h - a.pose.h || b.pose.w - a.pose.w
  )
  const lines: { poses: Pose[]; w: number; h: number }[] = []
  for (const { pose: p } of ordered) {
    const last = lines[lines.length - 1]
    if (last && last.w + gap + p.w <= rowWidth) {
      last.poses.push(p)
      last.w += gap + p.w
      last.h = Math.max(last.h, p.h)
    } else lines.push({ poses: [p], w: p.w, h: p.h })
  }
  const out: PromoItem[] = []
  let y = 0
  let id = 0
  for (const line of lines) {
    let x = -line.w / 2
    for (const p of line.poses) {
      const cx = x + p.w / 2
      const cy = y + line.h / 2
      for (const it of p.items) out.push({ ...it, id: `p${++id}`, x: it.x + cx, y: it.y + cy })
      x += p.w + gap
    }
    y += line.h + gap
  }
  return out
}

/**
 * Mette dei pezzi in file allineate, dritti, attorno al punto (cx, cy): ogni fila è alta quanto il
 * suo pezzo più alto e i pezzi vi stanno uno accanto all'altro, a `gap` mm; `width` è la larghezza
 * oltre la quale si va a capo. L'ordine è quello dato
 */
export function alignItems(
  items: PromoItem[],
  width: number,
  cx = 0,
  cy = 0,
  gap = 6
): PromoItem[] {
  const lines: { items: PromoItem[]; w: number; h: number }[] = []
  for (const it of items) {
    const last = lines[lines.length - 1]
    if (last && last.w + gap + it.w <= width) {
      last.items.push(it)
      last.w += gap + it.w
      last.h = Math.max(last.h, it.h)
    } else lines.push({ items: [it], w: it.w, h: it.h })
  }
  const total = lines.reduce((n, l) => n + l.h, 0) + gap * Math.max(0, lines.length - 1)
  const out: PromoItem[] = []
  let y = cy - total / 2
  for (const line of lines) {
    let x = cx - line.w / 2
    for (const it of line.items) {
      out.push({ ...it, x: x + it.w / 2, y: y + line.h / 2, rotate: 0 })
      x += it.w + gap
    }
    y += line.h + gap
  }
  return out
}

/** Quanti pezzi di un set si stendono al massimo: oltre, l'immagine non si leggerebbe */
export const SPREAD_MAX = 60

/**
 * I componenti di uno o più set stesi sul piano, allineati: un pezzo per riga del set, in file,
 * un set sotto l'altro (i più grandi prima). `names` sono i set scelti: vuoto vale tutti
 */
export function spreadItems(
  sets: LoadedSet[],
  templates: Template[],
  options: { names?: string[]; ratio: number; gap?: number }
): PromoItem[] {
  const gap = options.gap ?? 6
  const blocks: PromoItem[][] = []
  let id = 0
  for (const s of sets) {
    const tpl = templates.find((t) => t.name === s.template)
    if (!s.data || !tpl || isPageSet(s, templates)) continue
    if (options.names?.length && !options.names.includes(s.name)) continue
    const copies = copiesColumn(s)
    const volume = volumeOf({ set: s.name, row: 1 }, kindOf(tpl), tpl.width)
    const block: PromoItem[] = []
    s.data.rows.forEach((row, i) => {
      if (block.length >= SPREAD_MAX) return
      if (rowToCard(s.data!.headers, row, copies).amount <= 0) return
      block.push({
        id: `g${++id}`,
        card: { set: s.name, row: i + 1 },
        faceUp: true,
        x: 0,
        y: 0,
        w: tpl.width,
        h: tpl.height,
        rotate: 0,
        ...volume
      })
    })
    if (block.length) blocks.push(block)
  }
  if (!blocks.length) return []
  blocks.sort((a, b) => b[0].w * b[0].h - a[0].w * a[0].h)
  // la larghezza delle file: quella che dà all'insieme le proporzioni chieste
  const area = blocks.reduce((n, b) => n + b.length * (b[0].w + gap) * (b[0].h + gap), 0)
  const width = Math.max(...blocks.map((b) => b[0].w), Math.sqrt(area * options.ratio))
  const out: PromoItem[] = []
  let y = 0
  for (const block of blocks) {
    const placed = alignItems(block, width, 0, 0, gap)
    const b = sceneBounds(placed)
    for (const it of placed) out.push({ ...it, y: it.y - b.y + y })
    y += b.h + gap * 2.5
  }
  return out
}

/**
 * I pezzi di un tavolo di gioco come scena: restano le carte, i mazzi (con il loro spessore), le
 * riserve, i dadi e i pezzi generici (pedine, cubetti, dischetti) che stanno sul tavolo; contatori, note, sacchetti e i pezzi nelle mani dei
 * giocatori no. I pezzi liberi prendono una piccola rotazione, come posati a mano
 */
export function tableItems(
  state: TableState,
  seed: number,
  kind: (set: string) => ComponentKind = () => 'card'
): PromoItem[] {
  const random = seededRandom(seed)
  const out: PromoItem[] = []
  for (const p of state.pieces) {
    if (p.zone || !p.cards.length) continue
    if (p.kind === 'counter' || p.kind === 'note' || p.kind === 'bag') continue
    const top =
      p.kind === 'die' ? (p.cards[p.value ?? 0] ?? p.cards[0]) : p.cards[p.cards.length - 1]
    const g = genericOf(top)
    // un segnalino numerico o un cartellino del tavolo non è un pezzo del gioco
    if (g && (g.shape === 'counter' || g.shape === 'note' || g.shape === 'bag')) continue
    const pile = p.kind === 'deck' || p.kind === 'supply'
    // una riserva senza fine si mostra come una piccola pila
    const count = pile
      ? p.kind === 'supply' && p.count == null
        ? 5
        : (p.count ?? p.cards.length)
      : 1
    const loose = !p.locked && Math.max(p.w, p.h) < 180
    out.push({
      id: p.id,
      card: top,
      faceUp: p.kind === 'die' ? true : p.faceUp,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      rotate: p.rotate + (loose ? Math.round((random() - 0.5) * 5 * 10) / 10 : 0),
      ...(pile ? { under: Math.min(6, Math.max(0, count - 1)) } : {}),
      ...volumeOf(top, kind(top.set), p.w, count)
    })
  }
  return out
}
