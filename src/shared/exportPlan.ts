// Piano di un'esportazione: quali file, pagine e fogli escono e cosa contengono. Lo usano sia il
// processo principale, che li disegna e li scrive (src/main/export/run.ts), sia l'anteprima nella
// finestra di esportazione, così l'anteprima mostra esattamente ciò che verrà scritto.

import { netLayout, offsetPolygon, polyNet } from './dieNets'
import {
  TTS_MAX_COLS,
  TTS_MAX_DPI,
  TTS_MAX_ROWS,
  cropMarks,
  effectivePattern,
  expandCopies,
  fileName,
  gridOverflows,
  mirrorsX,
  pageSize,
  pdfGrid,
  planPdfPages,
  safeName,
  sidesOf,
  ttsAutoGrid,
  ttsScale,
  ttsSetObject,
  uniqueNames,
  cellPosition,
  type CardMode,
  type ExportCard,
  type Instance,
  type ExportSet,
  type ImageOptions,
  type Grid,
  type PdfOptions,
  type PlacedCard,
  type SceneItem,
  type SceneLabel,
  type SceneLine,
  type ScenePage,
  type TtsOptions,
  isTokenLike,
  type TtsPieceKind,
  type TtsSetObject,
  type SceneShape
} from './export'
import type { Message } from './messages'
import { cubeFaces, DIE_FACE_SHAPE, DIE_ROWS, dieOf, dieOutline, isCubeDie } from './model/dice'
import { dieAtlas } from './model/solids'
import type { Side, Template } from './model/template'

/** Una carta da sola, con o senza abbondanza */
export function cardPage(t: Template, side: Side, bleed: boolean, mode: CardMode): ScenePage {
  const b = bleed ? t.bleed : 0
  return {
    width: t.width + 2 * b,
    height: t.height + 2 * b,
    items: [{ x: 0, y: 0, template: t, side, mode: bleed ? 'bleed' : mode }],
    lines: []
  }
}

// ——— Immagini ———

export interface ImageFile {
  set: string
  card: ExportCard
  side: Side
  /** Percorsi relativi senza estensione, uno per copia: le copie sono la stessa immagine */
  names: string[]
}

export const imageExtension = (o: ImageOptions): ImageOptions['format'] => o.format

/** Le immagini da scrivere, carta per carta e lato per lato, con i nomi dei file */
export function planImages(o: ImageOptions, sets: ExportSet[]): ImageFile[] {
  const pattern = effectivePattern(o)
  const sides = sidesOf(o.sides)
  // i nomi devono essere unici in tutta l'esportazione, non solo dentro un set: con uno schema
  // senza %set due set darebbero gli stessi nomi e il secondo sovrascriverebbe il primo
  const files: ImageFile[] = []
  const all: string[] = []
  for (const set of sets) {
    const digits = String(set.cards.length).length
    // le facce di dado hanno solo il fronte
    const own = set.kind === 'die' ? sides.filter((s) => s === 'front') : sides
    for (const card of set.cards)
      for (const side of own) {
        const copies = expandCopies([card], o.copies)
        const names = copies.map(({ copy }) =>
          fileName(pattern, { set: set.name, n: card.n, digits, copy, side, fields: card.fields })
        )
        // copie diverse ({card.copy}): un'immagine per copia, altrimenti una sola per tutti i nomi
        const groups = card.perCopy
          ? copies.map((c, k) => ({ card: c.card, names: [names[k]] }))
          : [{ card, names }]
        for (const g of groups) files.push({ set: set.name, card: g.card, side, names: g.names })
        all.push(...names)
      }
  }
  // nomi ripetuti (per esempio {nome} uguale su due carte): si numerano
  const unique = uniqueNames(all)
  let k = 0
  return files.map((f) => ({ ...f, names: f.names.map(() => unique[k++]) }))
}

// ——— PDF ———

export interface PdfDocument {
  /** Nome del file senza estensione, già reso unico */
  name: string
  pages: ScenePage[]
}

export interface PdfPlan {
  docs: PdfDocument[]
  /** Set la cui griglia esce dalla pagina */
  overflow: string[]
  /** Avvisi sugli sviluppi dei dadi */
  notes: Message[]
}

export function planPdf(o: PdfOptions, sets: ExportSet[], project: string): PdfPlan {
  const page = pageSize(o)
  const overflow: string[] = []
  const mode = o.bleed ? ('bleed' as const) : o.rounded ? ('trim' as const) : ('cut' as const)
  const gridPages = (
    grid: Grid,
    instances: Instance[],
    opts: PdfOptions = o
  ): { side: Side; page: ScenePage }[] =>
    planPdfPages(opts, grid, instances).map((plan) => ({
      side: plan.side,
      page: {
        width: page.width,
        height: page.height,
        items: plan.cards.map((c) => placedItem(o, grid, c, mode)),
        lines: cropMarks(o, grid, plan.cards)
      }
    }))
  // set dopo set; con continuous i set vicini che non sono poster si uniscono in un gruppo
  type Entry = { set: ExportSet; grid: Grid; kind: 'grid' | 'fold' | 'poster' | 'net' | 'faces' }
  const notes: Message[] = []
  const entries: Entry[] = sets.map((set) => {
    const grid = pdfGrid(o, set.cards[0].template)
    if (o.dice === 'net' && set.kind === 'die') {
      const t = set.cards[0].template
      const die = dieOf(t) ?? 'd6'
      // la moneta non si piega: le due facce si ritagliano e si incollano schiena contro schiena
      if (die === 'd2') notes.push({ key: 'export.dieNetCoin', params: { set: set.name } })
      else if (!isCubeDie(die) || Math.abs(t.width - t.height) < 0.01)
        return { set, grid, kind: 'net' }
      else notes.push({ key: 'export.dieNotSquare', params: { set: set.name } })
    }
    // margini oltre metà pagina: nessuna area utile, né per la griglia né per un poster
    const noRoom = page.width <= 2 * o.margin || page.height <= 2 * o.margin
    // le facce di dado hanno solo il fronte: niente retri, niente piegatura
    if (set.kind === 'die') {
      if (noRoom || gridOverflows(grid)) overflow.push(set.name)
      return { set, grid, kind: 'faces' }
    }
    const poster = gridOverflows(grid) && o.poster && !o.fold
    if (noRoom || (gridOverflows(grid) && !poster)) overflow.push(set.name)
    return { set, grid, kind: poster ? 'poster' : o.fold ? 'fold' : 'grid' }
  })
  const continuous = o.continuous && o.split !== 'set'
  const groups: Entry[][] = []
  for (const e of entries) {
    const last = groups[groups.length - 1]
    const prev = last?.[last.length - 1]
    const joins =
      continuous &&
      prev &&
      e.kind !== 'poster' &&
      e.kind !== 'faces' &&
      prev.kind === e.kind &&
      // nella piegatura solo set con la stessa griglia; nella griglia e negli sviluppi dei dadi
      // anche misure diverse
      (e.kind === 'grid' || e.kind === 'net' || sameGrid(prev.grid, e.grid))
    if (joins) last.push(e)
    else groups.push([e])
  }
  const bySet = groups.map((group) => {
    const { set, grid, kind } = group[0]
    if (kind === 'poster') return { set, pages: posterPages(o, set) }
    if (kind === 'net') {
      const sets = group.map((e) => e.set)
      const net = netPages(o, sets)
      overflow.push(...net.overflow)
      for (const s of sets)
        if (net.padded.includes(s.name))
          notes.push({
            key: 'export.ttsDicePadded',
            params: { set: s.name, n: DIE_ROWS[dieOf(s.cards[0]?.template) ?? 'd6'] }
          })
      return { set, pages: net.pages }
    }
    if (kind === 'faces') {
      if (o.sides === 'back') return { set, pages: [] }
      // sul d3 ogni riga va su due facce opposte del cubo: si stampa due volte
      const instances = expandCopies(set.cards, o.copies)
      const die = dieOf(set.cards[0]?.template)
      const twice = die === 'd3'
      // le facce triangolari si incastrano una in su e una in giù: metà carta in meno
      const fronts =
        die && DIE_FACE_SHAPE[die] === 'triangle'
          ? trianglePages(o, instances)
          : gridPages(grid, twice ? instances.flatMap((i) => [i, i]) : instances, {
              ...o,
              duplex: 'none',
              sides: 'front'
            })
      // in fronte-retro una pagina vuota dietro ogni fronte tiene in fase i set che seguono
      const blank = (): ScenePage => ({
        width: page.width,
        height: page.height,
        items: [],
        lines: []
      })
      const pages =
        o.duplex === 'none'
          ? fronts
          : fronts.flatMap((f) => [f, { side: 'back' as const, page: blank() }])
      return { set, pages }
    }
    const merged: ExportSet = { name: set.name, cards: group.flatMap((e) => e.set.cards) }
    if (kind === 'fold') return { set, pages: foldPages(o, merged, grid) }
    if (group.every((e) => sameGrid(e.grid, grid)))
      return { set, pages: gridPages(grid, expandCopies(merged.cards, o.copies)) }
    // set vicini con la stessa griglia continuano sulla stessa riga
    const runs: { grid: Grid; instances: Instance[] }[] = []
    for (const e of group) {
      const run = runs[runs.length - 1]
      const instances = expandCopies(e.set.cards, o.copies)
      if (run && sameGrid(run.grid, e.grid)) run.instances.push(...instances)
      else runs.push({ grid: e.grid, instances })
    }
    return { set, pages: shelfPages(o, runs, mode) }
  })
  // le facce dei dadi che non sono quadrate: il taglio segue il loro contorno
  if (o.marks !== 'none')
    for (const s of bySet) for (const p of s.pages) p.page.lines.push(...dieOutlineLines(p.page))
  const docs: PdfDocument[] = []
  const base = safeName(project || 'cards')
  if (o.split === 'set') {
    for (const s of bySet)
      docs.push({ name: safeName(s.set.name), pages: s.pages.map((p) => p.page) })
  } else if (o.split === 'side') {
    for (const side of ['front', 'back'] as const) {
      const pages = bySet.flatMap((s) => s.pages.filter((p) => p.side === side).map((p) => p.page))
      if (pages.length) docs.push({ name: `${base}_${side}`, pages })
    }
  } else docs.push({ name: base, pages: bySet.flatMap((s) => s.pages.map((p) => p.page)) })
  if (o.proof) docs.push({ name: `${base}_proof`, pages: proofPages(o, sets) })
  const names = uniqueNames(docs.map((d) => d.name))
  return {
    docs: docs.map((d, i) => ({ ...d, name: names[i] })).filter((d) => d.pages.length),
    overflow,
    notes
  }
}

/**
 * Stessa cella sulla pagina. La rotazione non conta: una carta 88×63 ruotata e una 63×88 dritta
 * occupano la stessa cella e possono stare sulla stessa riga; ogni carta si ruota da sé.
 */
function sameGrid(a: Grid, b: Grid): boolean {
  const eq = (x: number, y: number): boolean => Math.abs(x - y) < 1e-6
  return (
    a.cols === b.cols &&
    a.rows === b.rows &&
    a.fold === b.fold &&
    (!a.fold || a.rotated === b.rotated) &&
    eq(a.cellW, b.cellW) &&
    eq(a.cellH, b.cellH) &&
    eq(a.bleed, b.bleed)
  )
}

/** Una carta della griglia come elemento della pagina */
function placedItem(o: PdfOptions, grid: Grid, c: PlacedCard, mode: CardMode): SceneItem {
  const t = c.instance.card.template
  // la carta è ruotata quando la sua larghezza non è quella della cella (le quadrate seguono la
  // griglia): in una cella possono finire carte ruotate e carte dritte di set diversi
  const turned =
    Math.abs(t.width - t.height) < 1e-6
      ? grid.rotated
      : Math.abs(t.width + 2 * grid.bleed - grid.cellW) > 1e-6
  return {
    x: c.x,
    y: c.y,
    template: c.instance.card.template,
    side: c.side,
    mode,
    // girando il foglio sul lato verticale la carta si capovolge: il retro ruota al contrario
    rotate: !turned ? 0 : c.side === 'back' && o.duplex !== 'none' && mirrorsX(o) ? 270 : 90
  }
}

// ——— Set uno dopo l'altro ———

/**
 * Pagine con set di misure diverse, uno dopo l'altro: ogni set tiene la sua griglia (colonne,
 * rotazione, centratura orizzontale) e comincia su una riga nuova sotto il set precedente, se
 * nella pagina c'è ancora posto. Le righe della pagina si centrano in verticale. Ogni gruppo di
 * set vicini con la stessa griglia arriva qui come un solo gruppo di carte.
 */
export function shelfPages(
  o: PdfOptions,
  runs: { grid: Grid; instances: Instance[] }[],
  mode: CardMode
): { side: Side; page: ScenePage }[] {
  const page = pageSize(o)
  const availH = page.height - 2 * o.margin
  // tra un set e l'altro c'è spazio per i segni di taglio, anche quando le carte si toccano
  const marks = o.marks === 'corners' ? 2 * o.markLength + 1 : 0
  type Block = { grid: Grid; rows: Instance[][]; y: number }
  const sheets: Block[][] = [[]]
  let used = 0
  for (const run of runs) {
    const g = run.grid
    const blockGap = Math.max(g.gap, marks, 2)
    let block: Block | null = null
    for (let i = 0; i < run.instances.length; i += g.cols) {
      const row = run.instances.slice(i, i + g.cols)
      const sheet = sheets[sheets.length - 1]
      const before = block ? g.gap : sheet.length ? blockGap : 0
      if (sheet.length && used + before + g.cellH > availH + 1e-6) {
        sheets.push([])
        used = 0
        block = null
      }
      const current = sheets[sheets.length - 1]
      if (!block) {
        used += current.length ? blockGap : 0
        block = { grid: g, rows: [], y: used }
        current.push(block)
      } else used += g.gap
      block.rows.push(row)
      used += g.cellH
    }
  }
  const out: { side: Side; page: ScenePage }[] = []
  for (const sheet of sheets) {
    if (!sheet.length) continue
    // in alto, non al centro: le pagine di un taglio partono tutte dallo stesso bordo
    const top = o.margin
    const sidePage = (side: Side): { side: Side; page: ScenePage } => {
      const items: SceneItem[] = []
      const lines: SceneLine[] = []
      for (const b of sheet) {
        const g = { ...b.grid, y0: top + b.y }
        const cards: PlacedCard[] = b.rows.flatMap((row, r) =>
          row.map((instance, c) => ({
            ...cellPosition(o, g, r * g.cols + c, side === 'back'),
            instance,
            side
          }))
        )
        items.push(...cards.map((c) => placedItem(o, g, c, mode)))
        lines.push(...cropMarks(o, g, cards, true))
      }
      return { side, page: { width: page.width, height: page.height, items, lines } }
    }
    if (o.duplex !== 'none') out.push(sidePage('front'), sidePage('back'))
    else for (const side of sidesOf(o.sides)) out.push(sidePage(side))
  }
  // senza fronte-retro tutti i fronti, poi tutti i retri, come nelle altre pagine
  if (o.duplex === 'none' && o.sides === 'both')
    return [...out.filter((p) => p.side === 'front'), ...out.filter((p) => p.side === 'back')]
  return out
}

// ——— Piegatura ———

/**
 * Fogli da piegare: ogni carta occupa una cella doppia con il fronte e il retro. Di solito il
 * retro sta a destra del fronte, dritto, e si piega lungo la linea tratteggiata verticale. Quando
 * così ne entrano di più (rotazione automatica) il retro sta sopra il fronte, capovolto, e la
 * piega è sul lato in alto della carta; la coppia può anche essere girata di 90° sulla pagina.
 * Con l'abbondanza la coppia ha l'abbondanza solo all'esterno.
 */
function foldPages(o: PdfOptions, set: ExportSet, grid: Grid): { side: Side; page: ScenePage }[] {
  const page = pageSize(o)
  const plans = planPdfPages(
    { ...o, duplex: 'none', sides: 'front' },
    grid,
    expandCopies(set.cards, o.copies)
  )
  const mode = o.bleed ? ('bleed' as const) : ('cut' as const)
  return plans.map((plan) => {
    const pairs = plan.cards.map((c) => foldPair(grid, c, mode, o.markLength))
    return {
      side: 'front' as const,
      page: {
        width: page.width,
        height: page.height,
        items: pairs.flatMap((p) => p.items),
        lines: [...cropMarks(o, grid, plan.cards), ...pairs.flatMap((p) => p.marks)],
        // la piega per tutto il lato della coppia, tra il fronte e il retro
        folds: pairs.map((p) => p.fold)
      }
    }
  })
}

type Affine = [number, number, number, number, number, number]

/** a dopo b: prima si applica b, poi a */
function compose(a: Affine, b: Affine): Affine {
  return [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5]
  ]
}

const applyAffine = (m: Affine, x: number, y: number): [number, number] => [
  m[0] * x + m[2] * y + m[4],
  m[1] * x + m[3] * y + m[5]
]

/**
 * Una coppia da piegare nella sua cella: i due lati, la piega e i trattini della piega nei
 * margini. Le misure si calcolano nella coppia dritta (fronte in basso o a sinistra), poi si
 * portano sulla pagina, girate di 90° in senso orario se la griglia è ruotata.
 */
function foldPair(
  g: Grid,
  c: PlacedCard,
  mode: CardMode,
  markLength: number
): { items: SceneItem[]; fold: SceneLine; marks: SceneLine[] } {
  const t = c.instance.card.template
  const b = g.bleed
  const W = t.width
  const H = t.height
  const top = g.fold === 'top'
  const len = Math.max(2, markLength)
  const dash = (x1: number, y1: number, x2: number, y2: number): SceneLine => ({
    x1,
    y1,
    x2,
    y2,
    dash: true
  })
  if (!top && !g.rotated) {
    // retro a destra, dritto: com'è sempre stato
    const x = c.x + b + W
    return {
      items: [
        { x: c.x, y: c.y, template: t, side: 'front', mode, crop: { l: 0, r: b } },
        { x: c.x + W, y: c.y, template: t, side: 'back', mode, crop: { l: b, r: 0 } }
      ],
      fold: dash(x, c.y + b, x, c.y + b + H),
      marks: [dash(x, c.y - len, x, c.y), dash(x, c.y + g.cellH, x, c.y + g.cellH + len)]
    }
  }
  // la coppia dritta: larga PW e alta PH
  const PW = top ? W + 2 * b : 2 * W + 2 * b
  const PH = top ? 2 * H + 2 * b : H + 2 * b
  const toPage: Affine = g.rotated ? [0, 1, -1, 0, c.x + PH, c.y] : [1, 0, 0, 1, c.x, c.y]
  const pt = (x: number, y: number): [number, number] => applyAffine(toPage, x, y)
  const line = (x1: number, y1: number, x2: number, y2: number): SceneLine => {
    const [a1, b1] = pt(x1, y1)
    const [a2, b2] = pt(x2, y2)
    return dash(a1, b1, a2, b2)
  }
  const side = (s: Side, m: Affine, l: number, tp: number, r: number, bt: number): SceneItem => {
    const clip = [pt(l, tp), pt(r, tp), pt(r, bt), pt(l, bt)]
    return {
      x: Math.min(...clip.map((p) => p[0])),
      y: Math.min(...clip.map((p) => p[1])),
      template: t,
      side: s,
      mode,
      matrix: compose(toPage, m),
      clip
    }
  }
  if (top) {
    // il retro sopra, capovolto: piegato in alto e girata la carta sul lato verticale, è dritto
    return {
      items: [
        side('front', [1, 0, 0, 1, b, b + H], 0, b + H, PW, PH),
        side('back', [-1, 0, 0, -1, b + W, b + H], 0, 0, PW, b + H)
      ],
      fold: line(b, b + H, b + W, b + H),
      marks: [line(-len, b + H, 0, b + H), line(PW, b + H, PW + len, b + H)]
    }
  }
  return {
    items: [
      side('front', [1, 0, 0, 1, b, b], 0, 0, b + W, PH),
      side('back', [1, 0, 0, 1, b + W, b], b + W, 0, PW, PH)
    ],
    fold: line(b + W, b, b + W, b + H),
    marks: [line(b + W, -len, b + W, 0), line(b + W, PH, b + W, PH + len)]
  }
}

// ——— Sviluppi dei dadi ———

/**
 * Celle dello sviluppo a croce, in lati di faccia (colonna, riga), per le facce da 1 a 6: quattro
 * facce in fila (2, 1, 5, 6) con la 3 sopra la 1 e la 4 sotto. Piegato, le facce opposte fanno 7
 * come nei dadi di Tabletop Simulator
 */
const NET_CELLS: [number, number][] = [
  [1, 1],
  [0, 1],
  [1, 0],
  [1, 2],
  [2, 1],
  [3, 1]
]
type Edge = 'top' | 'right' | 'bottom' | 'left'
/** Lati con la linguetta, uno per ogni coppia di lati che si incollano: le facce 3 e 4 restano pulite */
const NET_TABS: [number, Edge][] = [
  [1, 'top'],
  [1, 'bottom'],
  [4, 'top'],
  [4, 'bottom'],
  [5, 'top'],
  [5, 'bottom'],
  [5, 'right']
]
const NET_COLS = 4
const NET_ROWS = 3
/** Spazio minimo tra due sviluppi, in mm */
const NET_GAP = 2
/** Colore sotto le linguette, dove la faccia è trasparente */
export const NET_TAB_FILL = '#E3E3E3'
/** Quanto la linguetta entra sotto la sua faccia, in mm */
const NET_TAB_OVERLAP = 0.2
/** Linguetta più grande che si può chiedere, in mm */
export const NET_TAB_MAX = 20

/**
 * Profondità delle linguette di un dado con lato s, in mm: quella chiesta (tab, tra 2 e
 * NET_TAB_MAX), o un quarto del lato, tra 5 e 10 mm, perché anche un dado piccolo abbia
 * linguette da tenere tra le dita
 */
export function netTabDepth(s: number, tab = 0): number {
  if (tab > 0) return Math.min(NET_TAB_MAX, Math.max(2, tab))
  return Math.round(Math.min(10, Math.max(5, s * 0.25)) * 2) / 2
}

/** Faccia vicina sul lato indicato, se c'è */
function netNeighbor(k: number, edge: Edge): number {
  const [c, r] = NET_CELLS[k]
  const [dc, dr] = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] }[edge]
  return NET_CELLS.findIndex(([x, y]) => x === c + dc && y === r + dr)
}

/** Estremi di un lato della faccia, in senso orario, e la direzione verso l'esterno */
function netEdge(
  x: number,
  y: number,
  s: number,
  edge: Edge
): { p: [number, number]; q: [number, number]; n: [number, number] } {
  if (edge === 'top') return { p: [x, y], q: [x + s, y], n: [0, -1] }
  if (edge === 'right') return { p: [x + s, y], q: [x + s, y + s], n: [1, 0] }
  if (edge === 'bottom') return { p: [x + s, y + s], q: [x, y + s], n: [0, 1] }
  return { p: [x, y + s], q: [x, y], n: [-1, 0] }
}

export interface DieNet {
  /** Misure del riquadro dello sviluppo, con le linguette e l'abbondanza */
  width: number
  height: number
  items: SceneItem[]
  /** Le facce specchiate sulle linguette, ritagliate sulla loro forma: da disegnare per prime */
  tabs: SceneItem[]
  shapes: SceneShape[]
  /** Contorno da tagliare */
  cut: SceneLine[]
  /** Pieghe, tratteggiate */
  folds: SceneLine[]
}

/**
 * Lo sviluppo di un dado a sei facce, con l'angolo in alto a sinistra in (x, y). Con l'abbondanza
 * ogni faccia la tiene solo sui lati esterni. Ogni linguetta prende il colore della faccia da cui
 * parte: è la faccia specchiata sul lato della piega, quindi il colore continua oltre lo spigolo
 */
export function dieNet(faces: Template[], bleed: boolean, tab = 0, x = 0, y = 0): DieNet {
  const s = faces[0].width
  const d = netTabDepth(s, tab)
  const b = bleed ? Math.max(0, ...faces.map((t) => t.bleed)) : 0
  const pad = Math.max(d, b)
  const inset = Math.min(d, s * 0.3)
  const items: SceneItem[] = faces.map((t, k) => {
    const [c, r] = NET_CELLS[k]
    const tb = bleed ? t.bleed : 0
    const crop = (edge: Edge): number => (netNeighbor(k, edge) >= 0 ? tb : 0)
    return {
      x: x + pad + c * s - tb,
      y: y + pad + r * s - tb,
      template: t,
      side: 'front' as const,
      mode: bleed ? ('bleed' as const) : ('cut' as const),
      ...(tb
        ? { crop: { l: crop('left'), r: crop('right'), t: crop('top'), b: crop('bottom') } }
        : {})
    }
  })
  const shapes: SceneShape[] = []
  const tabs: SceneItem[] = []
  const cut: SceneLine[] = []
  const folds: SceneLine[] = []
  const line = (a: [number, number], z: [number, number], dash?: boolean): SceneLine => ({
    x1: a[0],
    y1: a[1],
    x2: z[0],
    y2: z[1],
    ...(dash ? { dash: true } : {})
  })
  NET_CELLS.forEach(([c, r], k) => {
    const fx = x + pad + c * s
    const fy = y + pad + r * s
    for (const edge of ['top', 'right', 'bottom', 'left'] as const) {
      const { p, q, n } = netEdge(fx, fy, s, edge)
      const other = netNeighbor(k, edge)
      // una piega tra due facce si disegna una volta sola
      if (other >= 0) {
        if (other > k) folds.push(line(p, q, true))
        continue
      }
      if (!NET_TABS.some(([f, e]) => f === k && e === edge)) {
        cut.push(line(p, q))
        continue
      }
      const t: [number, number] = [(q[0] - p[0]) / s, (q[1] - p[1]) / s]
      const p2: [number, number] = [p[0] + n[0] * d + t[0] * inset, p[1] + n[1] * d + t[1] * inset]
      const q2: [number, number] = [q[0] + n[0] * d - t[0] * inset, q[1] + n[1] * d - t[1] * inset]
      const points: [number, number][] = [p, q, q2, p2]
      shapes.push({ points, fill: NET_TAB_FILL })
      // la faccia specchiata entra un poco sotto la faccia vera: senza, lungo la piega resta
      // una riga bianca sottile dove i due bordi sfumati si incontrano
      const o = NET_TAB_OVERLAP
      const under = (v: [number, number]): [number, number] => [v[0] - n[0] * o, v[1] - n[1] * o]
      tabs.push({
        x: fx + n[0] * (s - o),
        y: fy + n[1] * (s - o),
        template: faces[k],
        side: 'front',
        mode: 'cut',
        flip: n[0] ? 'x' : 'y',
        clip: [under(p), under(q), q2, p2]
      })
      folds.push(line(p, q, true))
      cut.push(line(p, p2), line(p2, q2), line(q2, q))
    }
  })
  return {
    width: NET_COLS * s + 2 * pad,
    height: NET_ROWS * s + 2 * pad,
    items,
    tabs,
    shapes,
    cut,
    folds
  }
}

/**
 * Lo sviluppo di un dado qualsiasi: il cubo con la sua croce, gli altri con lo sviluppo cercato
 * da netLayout. Le facce sono nell'ordine delle righe del dado
 */
function anyNet(o: PdfOptions, faces: Template[], x = 0, y = 0): DieNet {
  const t = faces[0]
  const die = dieOf(t) ?? 'd6'
  if (isCubeDie(die)) return dieNet(faces, o.bleed, o.tabDepth, x, y)
  const b = o.bleed ? Math.max(0, ...faces.map((f) => f.bleed)) : 0
  const layout = netLayout(die, t.width, t.height, netTabDepth(t.width, o.tabDepth), b)
  return polyNet(layout, faces, o.bleed, x, y)
}

/** Quanti sviluppi entrano in una pagina, in colonne e righe; fits è falso se non ne entra uno */
export function netGrid(
  o: PdfOptions,
  face: Template
): { cols: number; rows: number; fits: boolean; gap: number; width: number; height: number } {
  const page = pageSize(o)
  const die = dieOf(face) ?? 'd6'
  const net = anyNet(o, Array(isCubeDie(die) ? 6 : DIE_ROWS[die]).fill(face))
  const gap = Math.max(NET_GAP, o.spacing)
  const fit = (avail: number, cell: number): number =>
    Math.floor((avail + gap + 1e-6) / (cell + gap))
  const c = fit(page.width - 2 * o.margin, net.width)
  const r = fit(page.height - 2 * o.margin, net.height)
  return {
    cols: Math.max(1, c),
    rows: Math.max(1, r),
    fits: c >= 1 && r >= 1,
    gap,
    width: net.width,
    height: net.height
  }
}

/** I dadi di un set, ognuno con le sue carte nell'ordine delle facce, con le copie */
function setDice(o: PdfOptions, set: ExportSet): { dice: Template[][]; padded: boolean } {
  const kept = set.cards.filter((c) => !o.copies || c.amount > 0)
  const dice: Template[][] = []
  let padded = false
  const die = dieOf(set.cards[0]?.template) ?? 'd6'
  const per = DIE_ROWS[die]
  for (let i = 0; i < kept.length; i += per) {
    const group = kept.slice(i, i + per)
    if (group.length < per) padded = true
    const rows = group.map((c) => c.template)
    // un dado incompleto ripete le sue prime facce
    const faces = isCubeDie(die)
      ? cubeFaces(rows, die)
      : Array.from({ length: per }, (_, k) => rows[k % rows.length])
    const count = o.copies ? Math.max(1, group[0].amount) : 1
    for (let n = 0; n < count; n++) dice.push(faces)
  }
  return { dice, padded }
}

/**
 * Pagine degli sviluppi dei dadi di uno o più set: le carte di ogni dado nell'ordine del foglio
 * (come in Tabletop Simulator), con le copie del primo. Un set solo sta in una griglia centrata;
 * più set uno dopo l'altro vanno a file dall'alto, ogni set su una fila nuova se nella pagina c'è
 * posto. Le linee di taglio e le pieghe ci sono solo con i segni di taglio, nel loro colore. Non
 * si ruotano: per metterne di più si gira la pagina
 */
function netPages(
  o: PdfOptions,
  sets: ExportSet[]
): { pages: { side: Side; page: ScenePage }[]; overflow: string[]; padded: string[] } {
  const page = pageSize(o)
  const padded: string[] = []
  const overflow: string[] = []
  // ogni sviluppo con la sua posizione: pagina, x, y
  const placed: { page: number; x: number; y: number; faces: Template[] }[] = []
  const all = sets.map((set) => ({ set, ...setDice(o, set) }))
  for (const a of all) if (a.padded) padded.push(a.set.name)
  const used = all.filter((a) => a.dice.length)
  if (!used.length || o.sides === 'back') return { pages: [], overflow, padded }
  if (used.length === 1) {
    const { set, dice } = used[0]
    const { cols, rows, fits, gap, width, height } = netGrid(o, dice[0][0])
    if (!fits) overflow.push(set.name)
    const x0 = (page.width - (cols * width + (cols - 1) * gap)) / 2
    const y0 = (page.height - (rows * height + (rows - 1) * gap)) / 2
    dice.forEach((faces, i) => {
      const k = i % (cols * rows)
      placed.push({
        page: Math.floor(i / (cols * rows)),
        x: x0 + (k % cols) * (width + gap),
        y: y0 + Math.floor(k / cols) * (height + gap),
        faces
      })
    })
  } else {
    const availW = page.width - 2 * o.margin
    const availH = page.height - 2 * o.margin
    // file: ogni fila tiene gli sviluppi, poi si centra in orizzontale
    type Row = { page: number; y: number; h: number; w: number; items: number[] }
    const rowsOut: Row[] = []
    let pageNo = 0
    let y = 0
    for (const { set, dice } of used) {
      const { fits, gap, width, height } = netGrid(o, dice[0][0])
      if (!fits) overflow.push(set.name)
      // ogni set comincia su una fila nuova
      let row: Row | null = null
      for (const faces of dice) {
        if (row && row.w + gap + width <= availW + 1e-6) {
          row.items.push(placed.length)
          placed.push({ page: row.page, x: row.w + gap, y: row.y, faces })
          row.w += gap + width
          row.h = Math.max(row.h, height)
          continue
        }
        // fila nuova, sotto la precedente o in una pagina nuova
        const last = rowsOut[rowsOut.length - 1]
        if (last) y = last.page === pageNo ? last.y + last.h + gap : 0
        if (y > 0 && y + height > availH + 1e-6) {
          pageNo++
          y = 0
        }
        row = { page: pageNo, y, h: height, w: width, items: [placed.length] }
        rowsOut.push(row)
        placed.push({ page: pageNo, x: 0, y, faces })
      }
    }
    for (const r of rowsOut) {
      const dx = (page.width - r.w) / 2
      for (const i of r.items) {
        placed[i].x += dx
        placed[i].y += o.margin
      }
    }
  }
  const marks = o.marks !== 'none'
  const out: { side: Side; page: ScenePage }[] = []
  const pages = Math.max(...placed.map((p) => p.page)) + 1
  for (let n = 0; n < pages; n++) {
    const nets = placed.filter((p) => p.page === n).map((p) => anyNet(o, p.faces, p.x, p.y))
    out.push({
      side: 'front',
      page: {
        width: page.width,
        height: page.height,
        items: nets.flatMap((net) => [...net.tabs, ...net.items]),
        shapes: nets.flatMap((net) => net.shapes),
        lines: marks ? nets.flatMap((net) => [...net.cut, ...net.folds]) : [],
        linesOver: true,
        folds: nets.flatMap((net) => net.folds)
      }
    })
    // con il fronte-retro i dadi non hanno retro: una pagina vuota tiene allineati i set dopo
    if (o.duplex !== 'none')
      out.push({
        side: 'back',
        page: { width: page.width, height: page.height, items: [], lines: [] }
      })
  }
  return { pages: out, overflow, padded }
}

// ——— Facce triangolari incastrate ———

/** Parte del poligono convesso dentro il rettangolo */
function clipToRect(
  pts: [number, number][],
  x0: number,
  y0: number,
  x1: number,
  y1: number
): [number, number][] {
  const sides: [(p: [number, number]) => number][] = [
    [(p) => p[0] - x0],
    [(p) => x1 - p[0]],
    [(p) => p[1] - y0],
    [(p) => y1 - p[1]]
  ]
  let out = pts
  for (const [f] of sides) {
    const next: [number, number][] = []
    out.forEach((p, i) => {
      const q = out[(i + 1) % out.length]
      const fp = f(p)
      const fq = f(q)
      if (fp >= 0) next.push(p)
      if (fp >= 0 !== fq >= 0) {
        const t = fp / (fp - fq)
        next.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
      }
    })
    out = next
  }
  return out
}

/**
 * Pagine di facce triangolari (d4, d8, d20) a file, una in su e una in giù, con i lati obliqui
 * vicini: senza abbondanza due facce vicine hanno lo stesso taglio, con l'abbondanza tra i lati
 * resta lo spazio per le due abbondanze. Il taglio segue il contorno di ogni faccia
 */
export function trianglePages(
  o: PdfOptions,
  instances: Instance[]
): { side: Side; page: ScenePage }[] {
  if (!instances.length) return []
  const page = pageSize(o)
  const t0 = instances[0].card.template
  const w = t0.width
  const h = t0.height
  const b = o.bleed ? Math.max(0, ...instances.map((i) => i.card.template.bleed)) : 0
  // spazio tra due lati vicini, misurato di traverso
  const g = o.bleed ? 2 * b : Math.max(0, o.spacing)
  const sin = h / Math.hypot(h, w / 2)
  const step = w / 2 + g / sin
  const availW = page.width - 2 * o.margin - 2 * b
  const availH = page.height - 2 * o.margin - 2 * b
  const cols = Math.max(1, Math.floor((availW - w + 1e-6) / step) + 1)
  const rows = Math.max(1, Math.floor((availH + g + 1e-6) / (h + g)))
  const rowW = w + (cols - 1) * step
  const x0 = (page.width - rowW) / 2
  const marks = o.marks !== 'none'
  const out: { side: Side; page: ScenePage }[] = []
  const per = cols * rows
  for (let i = 0; i < instances.length; i += per) {
    const chunk = instances.slice(i, i + per)
    const used = Math.ceil(chunk.length / cols)
    const y0 = (page.height - (used * h + (used - 1) * g)) / 2
    const outer: SceneItem[] = []
    const inner: SceneItem[] = []
    const lines: SceneLine[] = []
    chunk.forEach((inst, k) => {
      const t = inst.card.template
      const c = k % cols
      const r = Math.floor(k / cols)
      const x = x0 + c * step
      const y = y0 + r * (h + g)
      // una sì e una no la faccia gira di mezzo giro; in una fila dispari si comincia in giù
      const down = (c + r) % 2 === 1
      const matrix: [number, number, number, number, number, number] = down
        ? [-1, 0, 0, -1, x + w, y + h]
        : [1, 0, 0, 1, x, y]
      const tri: [number, number][] = down
        ? [
            [x, y],
            [x + w, y],
            [x + w / 2, y + h]
          ]
        : [
            [x + w / 2, y],
            [x + w, y + h],
            [x, y + h]
          ]
      const item = (clip: [number, number][]): SceneItem => ({
        x: 0,
        y: 0,
        template: t,
        side: 'front',
        mode: o.bleed ? 'bleed' : 'cut',
        matrix,
        clip
      })
      const tb = o.bleed ? t.bleed : 0
      if (tb)
        outer.push(
          item(clipToRect(offsetPolygon(tri, [tb, tb, tb]), x - tb, y - tb, x + w + tb, y + h + tb))
        )
      inner.push(item(tri))
      if (marks)
        tri.forEach((p, j) => {
          const q = tri[(j + 1) % 3]
          lines.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] })
        })
    })
    out.push({
      side: 'front',
      page: {
        width: page.width,
        height: page.height,
        items: [...outer, ...inner],
        lines,
        linesOver: true
      }
    })
  }
  return out
}

// ——— Fogli di prova ———

/** Larghezza di una carta nei fogli di prova, in mm */
const PROOF_CELL = 30
const PROOF_GAP = 4
const PROOF_LABEL = 2

/**
 * Tutte le carte in piccolo, una per riga del foglio (senza copie), con set e numero sotto:
 * servono a controllare il mazzo prima di stamparlo.
 */
export function proofPages(o: PdfOptions, sets: ExportSet[]): ScenePage[] {
  const page = pageSize(o)
  const margin = Math.max(5, o.margin)
  const availW = page.width - 2 * margin
  const availH = page.height - 2 * margin
  const cols = Math.max(1, Math.floor((availW + PROOF_GAP) / (PROOF_CELL + PROOF_GAP)))
  const cellW = (availW - (cols - 1) * PROOF_GAP) / cols
  const cellH = cellW * 1.5
  const rowH = cellH + PROOF_LABEL * 2 + PROOF_GAP
  const rows = Math.max(1, Math.floor((availH + PROOF_GAP) / rowH))
  const sides = o.duplex !== 'none' ? (['front', 'back'] as const) : sidesOf(o.sides)
  const cells = sets.flatMap((set) =>
    set.cards.flatMap((card) =>
      (set.kind === 'die' ? sides.filter((s) => s === 'front') : sides).map((side) => ({
        set,
        card,
        side
      }))
    )
  )
  const pages: ScenePage[] = []
  for (let i = 0; i < cells.length; i += cols * rows) {
    const chunk = cells.slice(i, i + cols * rows)
    const items: SceneItem[] = []
    const labels: SceneLabel[] = []
    chunk.forEach(({ set, card, side }, k) => {
      const t = card.template
      const zoom = Math.min(cellW / t.width, cellH / t.height)
      const x = margin + (k % cols) * (cellW + PROOF_GAP)
      const y = margin + Math.floor(k / cols) * rowH
      items.push({
        x: x + (cellW - t.width * zoom) / 2,
        y: y + (cellH - t.height * zoom) / 2,
        template: t,
        side,
        mode: 'trim',
        zoom
      })
      labels.push({
        x,
        y: y + cellH + PROOF_LABEL,
        text: `${set.name} ${card.n}${side === 'back' ? ' · back' : ''}`,
        size: PROOF_LABEL
      })
    })
    pages.push({ width: page.width, height: page.height, items, lines: [], labels })
  }
  return pages
}

// ——— Poster ———

/** Lettere delle colonne delle parti di un poster: A, B, …, Z, AA, AB… */
const column = (i: number): string =>
  (i >= 26 ? column(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26))

export interface PosterLayout {
  cols: number
  rows: number
  /** Passo tra una parte e la successiva, in mm della carta */
  stepX: number
  stepY: number
  /** Parte visibile su ogni pagina */
  tileW: number
  tileH: number
  rotated: boolean
}

/**
 * Parti di un poster per una carta di cw × ch mm su un'area stampabile aw × ah: le parti si
 * sovrappongono almeno di `overlap`, distribuite in modo uguale. Si sceglie l'orientamento
 * della carta con meno pagine.
 */
export function posterLayout(
  cw: number,
  ch: number,
  aw: number,
  ah: number,
  overlap: number,
  autoRotate: boolean
): PosterLayout {
  const axis = (size: number, avail: number): { n: number; step: number; tile: number } => {
    if (size <= avail + 1e-6) return { n: 1, step: 0, tile: size }
    // senza area utile (margini oltre metà pagina) una sola parte: il conto darebbe infinito
    if (!(avail > 0)) return { n: 1, step: 0, tile: 0 }
    const ov = Math.min(Math.max(0, overlap), avail / 2)
    const n = Math.max(2, Math.ceil((size - ov) / (avail - ov) - 1e-6))
    return { n, step: (size - avail) / (n - 1), tile: avail }
  }
  const make = (w: number, h: number, rotated: boolean): PosterLayout => {
    const x = axis(w, aw)
    const y = axis(h, ah)
    return {
      cols: x.n,
      rows: y.n,
      stepX: x.step,
      stepY: y.step,
      tileW: x.tile,
      tileH: y.tile,
      rotated
    }
  }
  const upright = make(cw, ch, false)
  if (!autoRotate) return upright
  const turned = make(ch, cw, true)
  return turned.cols * turned.rows < upright.cols * upright.rows ? turned : upright
}

/**
 * Pagine di un set le cui carte non entrano nella pagina: ogni carta (e ogni copia) si divide
 * in parti che si sovrappongono. Sulla pagina: i segni di taglio della carta dove cadono, i
 * segni dell'inizio della sovrapposizione nei margini, e il nome della parte (A1, B1…).
 * I retri seguono i fronti come pagine a parte, senza fronte-retro.
 */
function posterPages(o: PdfOptions, set: ExportSet): { side: Side; page: ScenePage }[] {
  const page = pageSize(o)
  const aw = page.width - 2 * o.margin
  const ah = page.height - 2 * o.margin
  const out: { side: Side; page: ScenePage }[] = []
  const sides = o.duplex !== 'none' ? (['front', 'back'] as const) : sidesOf(o.sides)
  for (const side of sides)
    for (const inst of expandCopies(set.cards, o.copies)) {
      const t = inst.card.template
      const b = o.bleed ? t.bleed : 0
      const w0 = t.width + 2 * b
      const h0 = t.height + 2 * b
      const L = posterLayout(w0, h0, aw, ah, o.posterOverlap, o.autoRotate)
      const [cw, ch] = L.rotated ? [h0, w0] : [w0, h0]
      // la parte sta in alto a sinistra dell'area stampabile, centrata se la carta è più piccola
      const x0 = o.margin + (aw - L.tileW) / 2
      const y0 = o.margin + (ah - L.tileH) / 2
      for (let r = 0; r < L.rows; r++)
        for (let c = 0; c < L.cols; c++) {
          const ox = c * L.stepX
          const oy = r * L.stepY
          const clip = { x: x0, y: y0, w: L.tileW, h: L.tileH }
          // bordi di taglio della carta in coordinate della pagina
          const trim = {
            l: x0 - ox + b,
            t: y0 - oy + b,
            r: x0 - ox + cw - b,
            b: y0 - oy + ch - b
          }
          const lines: SceneLine[] = []
          const len = Math.min(o.markLength, o.margin)
          const inX = (x: number): boolean => x >= clip.x - 1e-6 && x <= clip.x + clip.w + 1e-6
          const inY = (y: number): boolean => y >= clip.y - 1e-6 && y <= clip.y + clip.h + 1e-6
          if (o.marks !== 'none' && len > 0) {
            for (const x of [trim.l, trim.r])
              if (inX(x)) {
                lines.push({ x1: x, y1: clip.y - len, x2: x, y2: clip.y })
                lines.push({ x1: x, y1: clip.y + clip.h, x2: x, y2: clip.y + clip.h + len })
              }
            for (const y of [trim.t, trim.b])
              if (inY(y)) {
                lines.push({ x1: clip.x - len, y1: y, x2: clip.x, y2: y })
                lines.push({ x1: clip.x + clip.w, y1: y, x2: clip.x + clip.w + len, y2: y })
              }
          }
          // dove comincia la parte accanto: lì si sovrappone, o si taglia per accostare
          const half = len / 2
          if (c + 1 < L.cols) {
            const x = clip.x + L.stepX
            lines.push({ x1: x, y1: clip.y - half, x2: x, y2: clip.y })
            lines.push({ x1: x, y1: clip.y + clip.h, x2: x, y2: clip.y + clip.h + half })
          }
          if (r + 1 < L.rows) {
            const y = clip.y + L.stepY
            lines.push({ x1: clip.x - half, y1: y, x2: clip.x, y2: y })
            lines.push({ x1: clip.x + clip.w, y1: y, x2: clip.x + clip.w + half, y2: y })
          }
          const name = `${column(c)}${r + 1}`
          const size = Math.min(3, Math.max(1.5, o.margin / 3))
          out.push({
            side,
            page: {
              width: page.width,
              height: page.height,
              items: [
                {
                  x: x0 - ox,
                  y: y0 - oy,
                  template: t,
                  side,
                  mode: o.bleed ? 'bleed' : o.rounded ? 'trim' : 'cut',
                  rotate: L.rotated ? 90 : 0
                }
              ],
              lines,
              clip,
              labels:
                L.cols * L.rows > 1
                  ? [
                      {
                        x: clip.x,
                        y: Math.min(page.height - size / 2, clip.y + clip.h + size * 1.5),
                        text: `${name} · ${set.name} ${inst.card.n}${side === 'back' ? ' · back' : ''}`,
                        size
                      }
                    ]
                  : undefined
            }
          })
        }
    }
  return out
}

// ——— Tabletop Simulator ———

export interface TtsChunk {
  cards: ExportCard[]
  /** Quante carte del mazzo usano ogni posizione del foglio */
  counts: number[]
  cols: number
  rows: number
  /** Pixel per mm del foglio */
  scale: number
}

/** Segnalino o tessera: un'immagine per lato, le copie nel sacchetto */
export interface TtsPiecePlan {
  card: ExportCard
  count: number
  /** Pixel per mm */
  scale: number
}

/** Dado: sei carte, una per faccia, in un foglio 3 × 2 */
export interface TtsDiePlan {
  cards: ExportCard[]
  count: number
  /** Le ultime facce ripetono le prime: le carte non erano un multiplo di sei */
  padded: boolean
  /** Pixel per mm */
  scale: number
}

export interface TtsSetPlan {
  set: ExportSet
  object: TtsSetObject
  /** Fogli del mazzo; vuoto per segnalini e tessere */
  chunks: TtsChunk[]
  /** Segnalini, tessere o plance; vuoto per le carte e i dadi */
  pieces: TtsPiecePlan[]
  /** Dadi a sei facce: le carte prese sei alla volta */
  dice: TtsDiePlan[]
  /** Un foglio dei retri per ogni foglio di fronti, invece di un retro unico */
  uniqueBack: boolean
}

/** Fogli di ogni set: fino a 69 carte per foglio, l'ultima posizione alla carta nascosta */
export function planTts(o: TtsOptions, sets: ExportSet[]): TtsSetPlan[] {
  const fixed = o.grid === 'fixed'
  const cols = Math.min(TTS_MAX_COLS, Math.max(2, o.cols))
  const rows = Math.min(TTS_MAX_ROWS, Math.max(2, o.rows))
  const perSheet = fixed ? cols * rows - 1 : TTS_MAX_COLS * TTS_MAX_ROWS - 1
  return sets.map((set) => {
    // senza copie ogni riga è una carta; con le copie le righe a 0 non entrano nel mazzo
    const kept = set.cards.filter((c) => !o.copies || c.amount > 0)
    const object = ttsSetObject(o, set.name, set.kind)
    const die = dieOf(set.cards[0]?.template) ?? 'd6'
    if (object.type === 'die') {
      const { cols: dc, rows: dr } = dieAtlas(die)
      const dice: TtsDiePlan[] = []
      const rows = DIE_ROWS[die]
      for (let i = 0; i < kept.length; i += rows) {
        const group = kept.slice(i, i + rows)
        const t = group[0].template
        dice.push({
          // il cubo ripete le righe sulle sue facce; gli altri hanno una riga per faccia, e un
          // dado incompleto ripete le prime
          cards: isCubeDie(die)
            ? cubeFaces(group, die)
            : Array.from({ length: rows }, (_, k) => group[k % group.length]),
          count: o.copies ? group[0].amount : 1,
          padded: group.length < rows,
          scale: Math.min(
            TTS_MAX_DPI / 25.4,
            o.maxSize / (dc * t.width),
            o.maxSize / (dr * t.height)
          )
        })
      }
      return { set, object, chunks: [], pieces: [], dice, uniqueBack: false }
    }
    if (object.type !== 'card') {
      const pieces = kept.map((card) => ({
        card,
        count: o.copies ? card.amount : 1,
        scale: pieceScale(card.template, o.maxSize)
      }))
      return {
        set,
        object,
        chunks: [],
        pieces,
        dice: [],
        uniqueBack: false
      }
    }
    // copie nel foglio: ogni copia ha la sua posizione e nel mazzo compare una volta
    const inSheet = o.copies && o.copiesIn === 'sheet'
    const cards = inSheet ? expandCopies(kept, true).map((i) => i.card) : kept
    const counts = cards.map((c) => (o.copies && !inSheet ? c.amount : 1))
    const chunks: TtsChunk[] = []
    for (let i = 0; i < cards.length; i += perSheet) {
      const chunk = cards.slice(i, i + perSheet)
      const t0 = chunk[0].template
      const g = fixed ? { cols, rows } : ttsAutoGrid(chunk.length, t0.width, t0.height)
      chunks.push({
        cards: chunk,
        counts: counts.slice(i, i + perSheet),
        ...g,
        scale: ttsScale(g.cols, g.rows, t0.width, t0.height, o.maxSize)
      })
    }
    const backs = cards.map((c) => JSON.stringify(c.template.back))
    const sameBacks = backs.every((b) => b === backs[0])
    return {
      set,
      object,
      chunks,
      pieces: [],
      dice: [],
      uniqueBack: o.back === 'sheet' || (o.back === 'auto' && !sameBacks)
    }
  })
}

/**
 * I DPI più bassi dell'export per Tabletop Simulator con quella dimensione massima: fra tutti i
 * fogli di carte, i dadi, i segnalini e le tessere dei set (300 al massimo); null senza set
 */
export function ttsLowestDpi(o: TtsOptions, sets: ExportSet[], maxSize: number): number | null {
  const scales = planTts({ ...o, maxSize: maxSize === 8192 ? 8192 : 4096 }, sets).flatMap((p) => [
    ...p.chunks.map((c) => c.scale),
    ...p.pieces.map((x) => x.scale),
    ...p.dice.map((d) => d.scale)
  ])
  return scales.length ? Math.round(Math.min(...scales) * 25.4) : null
}

/** Foglio di carte a griglia; l'ultima posizione mostra il retro, come carta nascosta */
export function sheetPage(chunk: TtsChunk, side: Side): ScenePage {
  const { cards, cols, rows } = chunk
  const t0 = cards[0].template
  const items = cards.map((c, i) => ({
    x: (i % cols) * t0.width,
    y: Math.floor(i / cols) * t0.height,
    template: c.template,
    side,
    mode: 'cut' as const
  }))
  const last = cols * rows - 1
  items.push({
    x: (last % cols) * t0.width,
    y: Math.floor(last / cols) * t0.height,
    template: t0,
    side: 'back',
    mode: 'cut'
  })
  return { width: cols * t0.width, height: rows * t0.height, items, lines: [] }
}

/** Pixel per mm di un segnalino o di una tessera: entro la dimensione massima e 300 DPI */
function pieceScale(t: Template, maxSize: number): number {
  return Math.min(TTS_MAX_DPI / 25.4, maxSize / Math.max(t.width, t.height))
}

/** Margine trasparente attorno ai segnalini: Tabletop Simulator ne ritaglia meglio la sagoma */
export const TOKEN_MARGIN = 1

/**
 * Immagine di un segnalino o di una tessera. Il segnalino è la carta ritagliata sulla sua forma,
 * su fondo trasparente con un piccolo margine; la tessera è il rettangolo della carta, perché la
 * forma (esagono, cerchio, angoli arrotondati) la dà Tabletop Simulator.
 */
export function piecePage(t: Template, side: Side, kind: TtsPieceKind): ScenePage {
  if (!isTokenLike(kind)) return cardPage(t, side, false, 'cut')
  const m = TOKEN_MARGIN
  return {
    width: t.width + 2 * m,
    height: t.height + 2 * m,
    items: [{ x: m, y: m, template: t, side, mode: 'trim' }],
    lines: []
  }
}

/** Foglio delle facce di un dado: le sei carte in 3 colonne e 2 righe, senza abbondanza */
export function diePage(die: TtsDiePlan): ScenePage {
  const t0 = die.cards[0].template
  const { cols, rows } = dieAtlas(dieOf(t0) ?? 'd6')
  return {
    width: cols * t0.width,
    height: rows * t0.height,
    items: die.cards.map((c, k) => ({
      x: (k % cols) * t0.width,
      y: Math.floor(k / cols) * t0.height,
      template: c.template,
      side: 'front' as const,
      mode: 'cut' as const
    })),
    lines: []
  }
}

/**
 * Linee di taglio lungo il contorno delle facce di dado non quadrate (triangoli, pentagoni,
 * aquiloni) di una pagina: i segni agli angoli del riquadro non servono a ritagliarle
 */
export function dieOutlineLines(page: ScenePage): SceneLine[] {
  const out: SceneLine[] = []
  for (const it of page.items) {
    if (it.clip || it.zoom || it.matrix) continue
    const poly = dieOutline(it.template)
    if (!poly) continue
    const b = it.mode === 'bleed' ? it.template.bleed : 0
    const W = it.template.width + 2 * b
    const H = it.template.height + 2 * b
    const at = ([px, py]: [number, number]): [number, number] => {
      const x = px + b
      const y = py + b
      if (it.rotate === 90) return [it.x + H - y, it.y + x]
      if (it.rotate === 270) return [it.x + y, it.y + W - x]
      return [it.x + x, it.y + y]
    }
    const pts = poly.map(at)
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]
      out.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] })
    })
  }
  return out
}
