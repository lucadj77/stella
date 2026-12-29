import { copiesColumn } from '../../../shared/model/copies'
import type { TableScore } from '../../../shared/tableScore'
import type { TableCardScore } from '../../../shared/tableCardScore'
import type { TableCalc } from '../../../shared/tableScore'
import type { TableFlow } from '../../../shared/tableTurns'
import type { Automation } from '../../../shared/tableAuto'
import type { SnapGrid } from '../../../shared/tableGrid'
import type { LoadedSet, ProjectNote } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { Setup } from '../../../shared/model/setup'
import { cardFields, computedValues, rowToCard } from '../../../shared/model/bind'
import { walkLayers } from '../../../shared/model/normalize'
import type { Variables } from '../../../shared/model/variables'
import { DIE_ROWS, dieOf } from '../../../shared/model/dice'
import {
  anatomyCardSource,
  cardRefSource,
  findCard,
  isMessage,
  parseCardRef,
  parseDocument
} from '../../../shared/model/document'
import {
  BAG_SIZE,
  bagCard,
  boxDecks,
  splitDeck,
  dealFrom,
  genericDieFaces,
  genericOf,
  newTable,
  type DealSpot,
  type PieceInit,
  type TableCard,
  type TableAreaBox,
  type TableState
} from '../../../shared/table'
import {
  parseTableSchema,
  seatPick,
  TABLE_FENCE,
  withRow,
  type CellRule,
  type HandOthers,
  type ItemExtra,
  type TableArea,
  type TableButton,
  type TableHand,
  type TableToken,
  type TableQuestion,
  type TableSchema,
  type WhereOp
} from '../../../shared/tableSchema'
import {
  DECK_LAYERS,
  DECK_STEP,
  itemCardSize,
  setupView,
  spreadCards
} from '../render/setupGeometry'

// Dalla preparazione del tavolo (```setup) agli oggetti di una partita: dove stanno le carte, quali
// carte ha ogni mazzo. Le misure vengono dalla geometria dello schema, come nel documento.

/**
 * Da dove parte il tavolo: un tavolo del progetto (tables/<nome>.table, `doc` è il suo nome) o uno
 * schema della preparazione (```setup) di un documento
 */
export type TableSource = {
  doc: string
  /** Quale schema della preparazione nel documento, da 0; 0 per i tavoli */
  index: number
} & (
  | { kind: 'setup'; setup: Setup }
  | { kind: 'table'; schema: TableSchema; text: string }
  | { kind: 'free' }
)

/** Corpo delle didascalie in mm, come in un documento a 11 pt */
export const TABLE_FONT = 3.4

export { tableBadLines, tableCardProblems, tableFileSchema } from '../../../shared/tableCheck'
import { tableFileSchema } from '../../../shared/tableCheck'

/** I tavoli del progetto, poi gli schemi della preparazione dei documenti, poi il tavolo libero */
export function tableSources(docs: ProjectNote[], files: ProjectNote[] = []): TableSource[] {
  const tables: TableSource[] = files.map((f) => ({
    doc: f.name,
    index: 0,
    kind: 'table',
    schema: tableFileSchema(f.text),
    text: f.text
  }))
  const setups: TableSource[] = []
  for (const d of docs) {
    let index = 0
    for (const b of parseDocument(d.text))
      if (b.kind === 'setup' && b.items.length)
        setups.push({ doc: d.name, index: index++, kind: 'setup', setup: b })
  }
  // prima gli schemi del tavolo, fatti apposta per giocare; in fondo il tavolo vuoto
  return [...tables, ...setups, { doc: '', index: 0, kind: 'free' }]
}

/** I blocchi ```table di un testo, letti */
export function tableBlocks(text: string): TableSchema[] {
  const out: TableSchema[] = []
  const lines = text.split('\n')
  const starts: number[] = []
  let at = 0
  for (const l of lines) {
    starts.push(at)
    at += l.length + 1
  }
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(```|~~~)\s*([\w-]*)/.exec(lines[i])
    if (!fence) continue
    const first = i + 1
    i++
    while (i < lines.length && !lines[i].trimStart().startsWith(fence[1])) i++
    if (fence[2].toLowerCase() === TABLE_FENCE)
      out.push(parseTableSchema(lines.slice(first, i), starts.slice(first, i)))
  }
  return out
}

/** Il testo con il blocco ```table numero `index` (da 0) sostituito da `body`; null se non c'è */
export function replaceTableBlock(text: string, index: number, body: string): string | null {
  const lines = text.split('\n')
  let n = 0
  for (let i = 0; i < lines.length; i++) {
    const fence = /^\s*(```|~~~)\s*([\w-]*)/.exec(lines[i])
    if (!fence) continue
    const first = i + 1
    i++
    while (i < lines.length && !lines[i].trimStart().startsWith(fence[1])) i++
    if (fence[2].toLowerCase() !== TABLE_FENCE) continue
    if (n++ === index)
      return [...lines.slice(0, first), ...body.split('\n'), ...lines.slice(i)].join('\n')
  }
  return null
}

/** Il riferimento a una carta, scoperta o coperta, come lo legge il disegno */
export const cardSource = (c: TableCard, faceUp: boolean): string =>
  cardRefSource({ set: c.set, row: c.row, side: faceUp ? 'front' : 'back' })

/** La carta richiamata nello schema, con il suo lato, o null se non si trova */
export function resolveCard(
  card: string,
  sets: LoadedSet[]
): { card: TableCard; faceUp: boolean } | null {
  const ref = parseCardRef(anatomyCardSource(card))
  if (isMessage(ref)) return null
  const found = findCard(ref, sets)
  if (isMessage(found)) return null
  return { card: { set: found.set.name, row: found.row + 1 }, faceUp: ref.side !== 'back' }
}

/** Gli oggetti dello schema che vanno in gioco: carte, mazzi, e le carte di file e mani */
export function tableInits(setup: Setup, sets: LoadedSet[], templates: Template[]): PieceInit[] {
  const view = setupView(setup, sets, templates, 100000, TABLE_FONT)
  const items = view.items ?? setup.items
  const out: PieceInit[] = []
  items.forEach((it, i) => {
    if (it.kind === 'card' || it.kind === 'deck') {
      const r = resolveCard(it.card, sets)
      if (!r) return
      const box = view.boxes[i]
      const extra = it.kind === 'deck' ? (Math.min(it.count, DECK_LAYERS + 1) - 1) * DECK_STEP : 0
      out.push({
        kind: it.kind,
        card: r.card,
        x: it.x + (box.w - extra) / 2,
        y: it.y + (box.h - extra) / 2,
        ...pieceSize(r.card, sets, templates, it.scale),
        rotate: it.rotate,
        faceUp: r.faceUp,
        ...(it.scale !== undefined ? { scale: it.scale } : {}),
        ...(it.label ? { label: it.label } : {}),
        ...(it.name ? { name: it.name } : {})
      })
    } else if (it.kind === 'row' || it.kind === 'hand') {
      for (const c of spreadCards(it, sets, templates).cards) {
        const r = resolveCard(c.card, sets)
        if (!r) continue
        out.push({
          kind: 'card',
          card: r.card,
          x: c.cx,
          y: c.cy,
          ...pieceSize(r.card, sets, templates, it.scale),
          rotate: c.rotate,
          faceUp: r.faceUp,
          ...(it.scale !== undefined ? { scale: it.scale } : {})
        })
      }
    }
  })
  return out
}

const PIECE_KINDS = new Set(['card', 'deck', 'row', 'hand'])
/** Testi e frecce: negli schemi del regolamento spiegano, sul tavolo si mostrano a richiesta */
const NOTE_KINDS = new Set(['text', 'arrow'])

/** Lo schema ha testi o frecce da mostrare a richiesta? */
export const hasNotes = (setup: Setup): boolean =>
  setup.items.some((it) => NOTE_KINDS.has(it.kind) && !(it.kind === 'text' && it.visible))

/**
 * Lo schema senza carte, mazzi, file e mani. `background`: zone, forme e immagini, lo sfondo fisso
 * sotto i pezzi; `notes`: testi e frecce, sopra i pezzi quando si chiede di vederli.
 */
export const tableLayer = (
  setup: Setup,
  layer: 'background' | 'notes',
  /** Mostra anche le zone nascoste (`zone … hidden`) */
  showHidden = false
): Setup => ({
  ...setup,
  items: setup.items.filter((it) => {
    if (PIECE_KINDS.has(it.kind)) return false
    if (it.kind === 'zone' && it.offTable && !showHidden) return false
    // un testo `visible` resta sul tavolo, con lo sfondo
    const note = NOTE_KINDS.has(it.kind) && !(it.kind === 'text' && it.visible)
    return note === (layer === 'notes')
  })
})

/** Le zone nascoste di uno schema (`zone … hidden`), nel riquadro della zona */
export const hiddenZones = (setup: Setup): Extract<Setup['items'][number], { kind: 'zone' }>[] =>
  setup.items.filter(
    (it): it is Extract<Setup['items'][number], { kind: 'zone' }> =>
      it.kind === 'zone' && !!it.offTable
  )

/** Le carte di un set con le copie (colonna delle copie, di base amount), una voce per copia */
export function setCopies(sets: LoadedSet[]): (set: string) => TableCard[] {
  return (name) => {
    const set = sets.find((s) => s.name === name)
    if (!set?.data) return []
    const { headers, rows } = set.data
    return rows.flatMap((row, i) =>
      Array.from({ length: rowToCard(headers, row, copiesColumn(set)).amount }, () => ({
        set: name,
        row: i + 1
      }))
    )
  }
}

/** Misure in mm dei pezzi generici */
export function genericSize(c: TableCard): { w: number; h: number } | null {
  const g = genericOf(c)
  if (!g) return null
  switch (g.shape) {
    case 'cube':
      return { w: 10, h: 10 }
    case 'disc':
      return { w: 14, h: 14 }
    case 'pawn':
      return { w: 13, h: 20 }
    case 'meeple':
      return { w: 18, h: 18 }
    case 'counter':
      return { w: 24, h: 18 }
    case 'note':
      return { w: 36, h: 14 }
    case 'bag':
      return { w: BAG_SIZE, h: BAG_SIZE }
    default:
      return /^d\d+$/.test(g.shape) ? { w: 16, h: 16 } : { w: 12, h: 12 }
  }
}

/** Misure della carta dritta in mm (o del pezzo generico) */
export const pieceSize = (
  c: TableCard,
  sets: LoadedSet[],
  templates: Template[],
  scale = 1
): { w: number; h: number } => {
  const g = genericSize(c)
  if (g) return { w: g.w * scale, h: g.h * scale }
  return itemCardSize(cardSource(c, true), sets, templates, scale)
}

/** Le facce di un dado del progetto: le righe del dado n-esimo del set (da 1) */
export function projectDieFaces(
  set: string,
  die: number,
  sets: LoadedSet[],
  templates: Template[]
): TableCard[] {
  const s = sets.find((x) => x.name === set)
  const type = dieOf(templates.find((t) => t.name === s?.template))
  if (!s?.data || !type) return []
  const n = DIE_ROWS[type]
  const first = (die - 1) * n
  if (first + n > s.data.rows.length) return []
  return Array.from({ length: n }, (_, k) => ({ set, row: first + k + 1 }))
}

/** Un pezzo generico, un dado o un segnalino dello schema, con x, y al centro */
export function tokenInit(
  t: TableToken,
  sets: LoadedSet[],
  templates: Template[]
): PieceInit | null {
  const scaled = t.scale !== undefined && t.scale !== 1 ? { scale: t.scale } : {}
  if (t.kind === 'counter') {
    const card = { set: t.ref, row: 0 }
    const size = pieceSize(card, sets, templates, t.scale)
    return {
      kind: 'counter',
      card,
      x: t.x + size.w / 2,
      y: t.y + size.h / 2,
      ...size,
      ...scaled,
      rotate: 0,
      faceUp: true,
      value: t.value,
      ...(t.label ? { label: t.label } : {}),
      ...(t.score ? { score: true } : {}),
      ...(t.hidden ? { hidden: true } : {})
    }
  }
  if (t.kind === 'note') {
    const card = { set: t.ref, row: 0 }
    const size = t.w && t.h ? { w: t.w, h: t.h } : pieceSize(card, sets, templates)
    return {
      kind: 'note',
      card,
      x: t.x + size.w / 2,
      y: t.y + size.h / 2,
      ...size,
      rotate: 0,
      faceUp: true,
      text: t.label,
      ...(t.title ? { label: t.title } : {})
    }
  }
  let faces: TableCard[]
  if (t.kind === 'piece') faces = [{ set: t.ref, row: 0 }]
  else if (t.ref.startsWith('@')) {
    const g = genericOf({ set: t.ref, row: 0 })!
    faces = genericDieFaces(Number(g.shape.slice(1)), g.color || 'white')
  } else faces = projectDieFaces(t.ref, t.die, sets, templates)
  if (!faces.length) return null
  const size = pieceSize(faces[0], sets, templates, t.scale)
  return {
    ...scaled,
    kind: t.kind === 'piece' ? 'card' : 'die',
    card: faces[0],
    ...(t.kind === 'die' ? { faces } : {}),
    x: t.x + size.w / 2,
    y: t.y + size.h / 2,
    ...size,
    rotate: 0,
    faceUp: true,
    ...(t.label ? { label: t.label } : {})
  }
}

/**
 * Le righe (da 1) di ogni set che passano il confronto con la colonna, o con un campo calcolato del
 * template (un livello valore o con una formula): `=` e `!=` senza badare alle maiuscole, gli altri
 * sui numeri (il primo numero del testo). I set senza la colonna né il campo non ci sono, e il mazzo
 * ne prende tutte le carte.
 */
export function whereRows(
  names: string[],
  where: { column: string; value: string; op?: WhereOp },
  sets: LoadedSet[],
  templates: Template[] = [],
  variables?: Variables
): Record<string, number[]> {
  const out: Record<string, number[]> = {}
  const norm = (x: string): string => x.trim().toLowerCase()
  const num = (x: string): number => {
    const m = /-?\d+(?:[.,]\d+)?/.exec(x)
    return m ? Number(m[0].replace(',', '.')) : NaN
  }
  const op = where.op ?? '='
  const passes = (cell: string): boolean => {
    if (op === '=' || op === '!=') {
      const same =
        norm(cell) === norm(where.value) ||
        (Number.isFinite(num(where.value)) &&
          /^\s*-?[\d.,]+\s*$/.test(where.value) &&
          num(cell) === num(where.value) &&
          /^\s*-?[\d.,]+\s*$/.test(cell))
      return op === '=' ? same : !same
    }
    const a = num(cell)
    const b = num(where.value)
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false
    return op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : a >= b
  }
  for (const name of names) {
    const set = sets.find((x) => x.name === name)
    const data = set?.data
    if (!data) continue
    const col = data.headers.findIndex((h) => norm(h) === norm(where.column))
    let read: ((row: string[]) => string) | null = col >= 0 ? (row) => row[col] ?? '' : null
    if (!read) {
      // un campo calcolato: un livello del template con quel nome
      const tpl = templates.find((t) => t.name === set.template)
      const layer = tpl
        ? walkLayers([...tpl.front, ...tpl.back]).find((l) => norm(l.name) === norm(where.column))
        : undefined
      if (tpl && layer) {
        const key = layer.name
        read = (row) => {
          const card = rowToCard(data.headers, row)
          return (
            computedValues(tpl, card, variables)[key] ?? cardFields(tpl, card, variables)[key] ?? ''
          )
        }
      }
    }
    // un set senza quella colonna (mescolato con `with`) dà tutte le sue carte
    if (!read) continue
    out[name] = []
    data.rows.forEach((row, i) => {
      if (passes(read!(row))) out[name].push(i + 1)
    })
  }
  return out
}

// ——— partite da uno schema del tavolo (```table) ———

type Box = { x: number; y: number; w: number; h: number }

/** Dove si può posare un pezzo: una casella, una zona o uno snap point, in mm del tavolo */
export interface TableTarget extends Box {
  /** Centro e rotazione della casella */
  cx: number
  cy: number
  rotate: number
  rule: CellRule
  snap: boolean
  /** Casella di una griglia: si disegna */
  cell: boolean
  /** Come si chiama nel log: `Mercato 1,2`, l'etichetta dello snap point o della zona */
  name?: string
  /** Casella scrivibile: la chiave del suo testo (`<area>:<posto o c>:<griglia>:<r>,<c>`) */
  key?: string
  /** La griglia della casella (nome nello schema), per le automazioni */
  grid?: string
  /** Casella di una griglia: riga e colonna da 1 e la misura della griglia (punti dei componenti) */
  r?: number
  c?: number
  rows?: number
  cols?: number
  /** Il nome (name=) della zona o dell'elemento, per le automazioni */
  ref?: string
  /** Il posto dell'area dove sta; null nell'area comune */
  seat?: number | null
  /** Snap point di un componente: il riquadro del componente (per non agganciarlo a sé stesso) */
  owner?: Box
  /** L'area del tavolo (indice in frames) dove sta: si sposta con lei */
  frame?: number
  /** Zona nascosta (`zone … hidden`): fuori dal gioco, la usano le automazioni */
  hidden?: boolean
}

/** Una parte dello schema disegnata fissa, spostata dove sta la sua area */
export interface TableLayer {
  setup: Setup
  dx: number
  dy: number
}

/** Il riquadro di un'area sul tavolo, con il suo nome */
export interface TableFrame extends Box {
  label: string
  /** Il nome dell'area nello schema, senza il giocatore */
  area?: string
  /** Posto del giocatore, da 0; null per l'area comune */
  seat: number | null
  /** Area privata: la chiave per mostrarla (`private:<area>:<posto>`) */
  hidden?: string
  /** Area privata che vedono tutti tranne chi la possiede (`hide=owner`) */
  hideOwner?: boolean
  /** La griglia dell'area, e dove sta l'origine dell'area sul tavolo */
  grid?: SnapGrid
  origin?: { x: number; y: number }
  /** L'area si allarga attorno ai pezzi lasciati sul suo bordo (`area … grow`) */
  grow?: boolean
  /** La fila dell'area sul tavolo: le aree comuni una per fila, i posti di un'area insieme */
  row?: number
}

/** La chiave di un'area privata, per l'azione che la mostra */
export const privateKey = (area: number, seat: number): string => `private:${area}:${seat}`

export interface GameLayout {
  inits: PieceInit[]
  /** Carte da pescare all'inizio: nome del mazzo e posti */
  deals: { deck: string; spots: DealSpot[] }[]
  /** Mazzi da togliere dopo aver pescato */
  toBox: string[]
  /** Mazzi da dividere in mazzetti dopo aver pescato: id del pezzo e quanti */
  splits: { id: string; n: number }[]
  layers: TableLayer[]
  frames: TableFrame[]
  targets: TableTarget[]
  /** Le aree nascoste dei giocatori (mano…), con la zona dei pezzi che ci stanno */
  hands: { seat: number; name: string; zone: string; others: HandOthers }[]
  /** Tutto il tavolo, in mm */
  area: Box
  /** Il colore del piano scelto nello schema */
  color?: string
  /** Di quanti gradi girano i pezzi con Q ed E (di base 90) */
  rotation?: number
  /** Le domande di fine partita */
  questions?: TableQuestion[]
  /** Dove arrivano le risposte date dopo, dal link */
  answersEmail?: string
  /** Turni, round e fasi dello schema, e quanti giocatori */
  flow?: TableFlow
  players?: number
  /** Le automazioni dello schema */
  automations?: Automation[]
  /** Le righe dei punteggi dello schema */
  scores?: TableScore[]
  /** I punti dei singoli componenti (`card score`) */
  cardScores?: TableCardScore[]
  /** I calcoli dello schema (`calc nome = formula`), letti dalle automazioni */
  calcs?: TableCalc[]
  /** I pulsanti, con il posto dell'area in cui stanno (null = area comune) */
  buttons?: (TableButton & { seat: number | null; frame?: number })[]
  /** Dove è finita ogni copia di un'area dello schema (per indice in schema.areas) */
  placed?: { area: number; seat: number | null; dx: number; dy: number }[]
}

/**
 * Un'area del giocatore per un posto: {seat} diventa il suo numero (da 1), {color} il suo colore e
 * {seat:A|B|C} la voce del suo posto (A al primo, B al secondo…)
 */
export function seatArea(a: TableArea, seat: number, color: string): TableArea {
  const text = JSON.stringify(a)
  if (!text.includes('{seat') && !text.includes('{color}')) return a
  return JSON.parse(
    seatPick(text, seat)
      .replaceAll('{seat}', String(seat + 1))
      .replaceAll('{color}', color || 'white')
  ) as TableArea
}

/** La zona dei pezzi in un'area nascosta di un giocatore */
export const handZone = (seat: number, name: string): string => `hand:${seat}:${name}`

/** Spazio tra le aree e intorno a ciò che contengono, in mm */
const AREA_GAP = 30
const AREA_PAD = 8

const union = (boxes: Box[]): Box | null => {
  if (!boxes.length) return null
  const x0 = Math.min(...boxes.map((b) => b.x))
  const y0 = Math.min(...boxes.map((b) => b.y))
  const x1 = Math.max(...boxes.map((b) => b.x + b.w))
  const y1 = Math.max(...boxes.map((b) => b.y + b.h))
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

/** Misura di una casella della griglia */
function cellSize(
  cell: TableArea['grids'][number]['cell'],
  sets: LoadedSet[],
  templates: Template[]
): { w: number; h: number } {
  if ('w' in cell) return cell
  const r = resolveCard(`${cell.set}/1`, sets)
  return r ? pieceSize(r.card, sets, templates) : { w: 63, h: 88 }
}

/** I riquadri degli elementi di un'area, una volta per schema (le griglie `on=` li leggono) */
const itemBoxes = new WeakMap<object, (Box | undefined)[]>()

/**
 * Dove comincia una griglia nell'area: x e y scritti, o contati dall'angolo del componente su cui
 * sta (`on=@nome`); senza il componente, come se fosse in 0,0
 */
export function gridOrigin(
  g: TableArea['grids'][number],
  area: TableArea | undefined,
  sets: LoadedSet[],
  templates: Template[]
): { x: number; y: number } {
  if (!g.on || !area) return { x: g.x, y: g.y }
  const k = area.setup.items.findIndex((it) => it.name === g.on)
  if (k < 0) return { x: g.x, y: g.y }
  let boxes = itemBoxes.get(area.setup)
  if (!boxes) {
    boxes = setupView(area.setup, sets, templates, 100000, TABLE_FONT).boxes
    itemBoxes.set(area.setup, boxes)
  }
  const b = boxes[k]
  return b ? { x: b.x + g.x, y: b.y + g.y } : { x: g.x, y: g.y }
}

/** Le caselle di una griglia, nelle coordinate dell'area (con `area`, anche quelle sopra un componente) */
export function gridCells(
  g: TableArea['grids'][number],
  sets: LoadedSet[],
  templates: Template[],
  area?: TableArea
): { row: number; col: number; box: Box }[] {
  const { w, h } = cellSize(g.cell, sets, templates)
  const o = gridOrigin(g, area, sets, templates)
  const out: { row: number; col: number; box: Box }[] = []
  for (let r = 0; r < g.rows; r++)
    for (let c = 0; c < g.cols; c++)
      out.push({
        row: r,
        col: c,
        box: { x: o.x + c * (w + g.gap), y: o.y + r * (h + g.gap), w, h }
      })
  return out
}

/**
 * Dispone le aree sul tavolo e calcola i pezzi: l'area comune in alto, sotto quella di ogni
 * giocatore, una accanto all'altra. Le griglie diventano caselle dove i pezzi si agganciano.
 */
export function layoutTable(
  schema: TableSchema,
  players: number,
  sets: LoadedSet[],
  templates: Template[],
  seatLabel: (seat: number) => string,
  seatColor?: (seat: number) => string,
  variables?: Variables
): GameLayout {
  const out: GameLayout = {
    inits: [],
    deals: [],
    splits: [],
    toBox: [],
    layers: [],
    frames: [],
    targets: [],
    hands: [],
    area: { x: 0, y: 0, w: 0, h: 0 },
    ...(schema.color ? { color: schema.color } : {}),
    ...(schema.rotation ? { rotation: schema.rotation } : {}),
    ...(schema.questions?.length ? { questions: schema.questions } : {}),
    ...(schema.answersEmail ? { answersEmail: schema.answersEmail } : {}),
    ...(schema.flow ? { flow: schema.flow, players } : {}),
    ...(schema.automations?.length ? { automations: schema.automations } : {}),
    ...(schema.scores?.length ? { scores: schema.scores } : {}),
    ...(schema.cardScores?.length ? { cardScores: schema.cardScores } : {}),
    ...(schema.calcs?.length ? { calcs: schema.calcs } : {})
  }
  // il riquadro di ogni area nelle sue coordinate
  const bounds = schema.areas.map((raw) => {
    // con {seat} la misura è quella del primo posto (le righe di solito sono grandi uguali)
    const a = raw.kind === 'common' ? raw : seatArea(raw, 0, '')
    const boxes: Box[] = []
    // i mazzi che escono dal tavolo non contano
    // nemmeno le zone nascoste, fuori dal gioco come i segnalini nascosti, né ciò che ci sta sopra
    const off = hiddenZones(a.setup)
    const all = off.length ? setupView(a.setup, sets, templates, 100000, TABLE_FONT).boxes : []
    const shown = a.setup.items.filter((it, k) => {
      if (a.extras[k]?.toBox || (it.kind === 'zone' && it.offTable)) return false
      const b = all[k]
      if (!b) return true
      const cx = b.x + b.w / 2
      const cy = b.y + b.h / 2
      return !off.some((z) => cx >= z.x && cx <= z.x + z.w && cy >= z.y && cy <= z.y + z.h)
    })
    if (shown.length)
      boxes.push(setupView({ ...a.setup, items: shown }, sets, templates, 100000, TABLE_FONT).area)
    for (const g of a.grids) {
      const u = union(gridCells(g, sets, templates, a).map((c) => c.box))
      if (u) boxes.push(u)
    }
    for (const s of a.supplies) {
      if (s.on) continue
      const r = resolveCard(s.card, sets)
      const { w, h } = r ? pieceSize(r.card, sets, templates) : { w: 10, h: 10 }
      boxes.push({ x: s.x, y: s.y, w, h })
    }
    for (const b of a.bags) boxes.push({ x: b.x, y: b.y, w: BAG_SIZE, h: BAG_SIZE })
    for (const b of a.buttons ?? []) boxes.push({ x: b.x, y: b.y, w: b.w, h: b.h })
    for (const p of a.snaps) boxes.push({ x: p.x - 5, y: p.y - 5, w: 10, h: 10 })
    for (const t of a.tokens) {
      // un segnalino nascosto non allarga l'area
      if (t.hidden) continue
      const init = tokenInit(t, sets, templates)
      if (init) boxes.push({ x: init.x - init.w / 2, y: init.y - init.h / 2, w: init.w, h: init.h })
    }
    // la misura minima dell'area (size=LxA), dal suo angolo
    if (a.size) boxes.push({ x: 0, y: 0, w: a.size.w, h: a.size.h })
    const u = union(boxes)
    // un'area con solo mani (e senza misura, griglia o grow) non ha niente da mostrare sul tavolo
    if (!u && a.hands.length && !a.grow && !a.snapGrid) return null
    const b = u ?? { x: 0, y: 0, w: 60, h: 40 }
    return { x: b.x - AREA_PAD, y: b.y - AREA_PAD, w: b.w + AREA_PAD * 2, h: b.h + AREA_PAD * 2 }
  })
  // dove va ogni copia di un'area: le comuni una sotto l'altra, poi una fila per i giocatori;
  // tutto centrato sulla fila più larga, così l'area comune resta in mezzo
  const placed: { area: TableArea; seat: number | null; dx: number; dy: number; box: Box }[] = []
  const rowW = (a: TableArea, b: Box): number =>
    a.kind !== 'common' ? players * b.w + (players - 1) * AREA_GAP : b.w
  const W = Math.max(0, ...schema.areas.map((a, i) => (bounds[i] ? rowW(a, bounds[i]) : 0)))
  let y = 0
  schema.areas.forEach((a, i) => {
    const b = bounds[i]
    if (a.kind !== 'common' || !b) return
    placed.push({ area: a, seat: null, dx: (W - b.w) / 2 - b.x, dy: y - b.y, box: b })
    y += b.h + AREA_GAP
  })
  schema.areas.forEach((a, i) => {
    const b = bounds[i]
    if (a.kind === 'common' || !b) return
    const x0 = (W - rowW(a, b)) / 2
    for (let seat = 0; seat < players; seat++)
      placed.push({ area: a, seat, dx: x0 + seat * (b.w + AREA_GAP) - b.x, dy: y - b.y, box: b })
    y += b.h + AREA_GAP
  })

  out.placed = placed.map((p) => ({
    area: schema.areas.indexOf(p.area),
    seat: p.seat,
    dx: p.dx,
    dy: p.dy
  }))
  /**
   * Le mani di un'area: in un'area del giocatore quelle del suo posto, in un'area comune (o in
   * una che non si disegna) una per ogni posto
   */
  const handSeats = (seat: number | null): number[] =>
    seat !== null ? [seat] : Array.from({ length: players }, (_, k) => k)
  const handsOf = (area: TableArea, raw: TableArea, s: number): TableHand[] =>
    area === raw && raw.kind !== 'common'
      ? seatArea(raw, s, seatColor?.(s) ?? '').hands
      : area.hands
  const addHands = (area: TableArea, raw: TableArea, seat: number | null): void => {
    for (const s of handSeats(seat))
      for (const { name, others } of handsOf(area, raw, s))
        if (!out.hands.some((h) => h.seat === s && h.name === name))
          out.hands.push({ seat: s, name, zone: handZone(s, name), others })
  }
  const dealHands = (
    area: TableArea,
    raw: TableArea,
    seat: number | null,
    inits: PieceInit[]
  ): void => {
    for (const s of handSeats(seat))
      for (const h of handsOf(area, raw, s)) {
        const zone = handZone(s, h.name)
        for (const d of h.deals ?? []) {
          if (!d.count) continue
          // prima il mazzo del posto, se c'è nell'area, se no quello comune
          const deck =
            seat !== null && inits.some((p) => p.name === d.from) ? `${d.from}#${seat}` : d.from
          out.deals.push({
            deck,
            spots: Array.from({ length: d.count }, () => ({
              x: 0,
              y: 0,
              rotate: 0,
              faceUp: true,
              zone
            }))
          })
        }
      }
  }
  for (const { area: raw, seat, dx, dy, box } of placed) {
    // in un'area del giocatore {seat} è il suo numero (da 1) e {color} il suo colore
    const area = seat === null ? raw : seatArea(raw, seat, seatColor?.(seat) ?? '')
    /** I nomi dei mazzi di un'area del giocatore valgono per il suo posto */
    const nameOf = (name: string): string => (seat === null ? name : `${name}#${seat}`)
    out.frames.push({
      x: box.x + dx,
      y: box.y + dy,
      w: box.w,
      h: box.h,
      seat,
      label: seat === null ? area.label : [area.label, seatLabel(seat)].filter(Boolean).join(' · '),
      area: area.label,
      ...(area.kind === 'private' && seat !== null
        ? {
            hidden: privateKey(schema.areas.indexOf(raw), seat),
            ...(area.hideOwner ? { hideOwner: true } : {})
          }
        : {}),
      ...(area.snapGrid ? { grid: area.snapGrid } : {}),
      origin: { x: dx, y: dy },
      ...(area.grow ? { grow: true } : {}),
      row: schema.areas.indexOf(raw)
    })
    out.layers.push({ setup: area.setup, dx, dy })
    addHands(area, raw, seat)
    // carte e mazzi dello schema
    const inits = tableInits(area.setup, sets, templates)
    const items = area.setup.items
    const ordered = new Set(
      items.flatMap((it, k) => {
        const set = it.kind === 'deck' && area.extras[k]?.ordered && resolveCard(it.card, sets)
        return set ? [set.card.set] : []
      })
    )
    // stack=yes: i mazzi per set, le carte per set e riga
    const stacking = new Set(
      items.flatMap((it, k) => {
        if ((it.kind !== 'deck' && it.kind !== 'card') || !area.extras[k]?.stack) return []
        const r = resolveCard(it.card, sets)
        if (!r) return []
        return [it.kind === 'deck' ? `deck:${r.card.set}` : `card:${r.card.set}/${r.card.row}`]
      })
    )
    // le opzioni dei mazzi (where, with, split): ogni riga deck al primo mazzo del suo set
    // (anche le righe deck senza opzioni prendono il loro mazzo, così le altre non lo rubano)
    const deckExtras = new Map<PieceInit, ItemExtra | undefined>()
    items.forEach((it, k) => {
      if (it.kind !== 'deck') return
      const set = resolveCard(it.card, sets)?.card.set
      const p = inits.find((q) => q.kind === 'deck' && q.card.set === set && !deckExtras.has(q))
      if (p) deckExtras.set(p, area.extras[k])
    })
    for (const p of inits) {
      const ex = deckExtras.get(p)
      if (ex?.split) out.splits.push({ id: `p${out.inits.length + 1}`, n: ex.split })
      out.inits.push({
        ...p,
        ...(p.kind === 'deck' && ordered.has(p.card.set) ? { ordered: true } : {}),
        ...(stacking.has(
          p.kind === 'deck' ? `deck:${p.card.set}` : `${p.kind}:${p.card.set}/${p.card.row}`
        )
          ? { stack: true }
          : {}),
        ...(ex?.with?.length ? { with: ex.with } : {}),
        ...(ex?.each ? { own: true } : {}),
        ...(ex?.where
          ? {
              rows: whereRows(
                [p.card.set, ...(ex.with ?? [])],
                ex.where,
                sets,
                templates,
                variables
              )
            }
          : {}),
        x: p.x + dx,
        y: p.y + dy,
        ...(p.name ? { name: nameOf(p.name) } : {}),
        // il componente sotto una griglia (`grid … on=@nome`) non si sposta: le caselle restano lì
        ...(p.name && area.grids.some((g) => g.on === p.name) ? { locked: true } : {})
      })
    }
    items.forEach((it, k) => {
      const hidden = it.kind === 'zone' && !!it.offTable
      const extra = area.extras[k]
      if (!extra && !hidden) return
      if (extra?.toBox && it.name) out.toBox.push(nameOf(it.name))
      if (extra?.rule || extra?.snap || hidden) {
        const view = setupView({ ...area.setup, items: [it] }, sets, templates, 100000, TABLE_FONT)
        const b = view.boxes[0]
        if (!b) return
        out.targets.push({
          frame: out.frames.length - 1,
          x: b.x + dx,
          y: b.y + dy,
          w: b.w,
          h: b.h,
          cx: b.x + b.w / 2 + dx,
          cy: b.y + b.h / 2 + dy,
          rotate: 0,
          rule: extra?.rule ?? { accepts: 'any', face: 'any', locked: false, tags: [] },
          snap: !!extra?.snap,
          cell: false,
          ...('label' in it && it.label ? { name: it.label } : {}),
          ...(it.name ? { ref: it.name } : {}),
          ...(hidden ? { hidden: true } : {}),
          seat
        })
      }
    })
    // le caselle delle griglie
    const cellsOf = new Map<string, ReturnType<typeof gridCells>>()
    for (const g of area.grids) {
      const cells = gridCells(g, sets, templates, area)
      cellsOf.set(g.name, cells)
      for (const c of cells) {
        const rule = g.rules[c.row][c.col]
        if (rule.accepts === 'none') continue
        out.targets.push({
          frame: out.frames.length - 1,
          x: c.box.x + dx,
          y: c.box.y + dy,
          w: c.box.w,
          h: c.box.h,
          cx: c.box.x + c.box.w / 2 + dx,
          cy: c.box.y + c.box.h / 2 + dy,
          rotate: 0,
          rule,
          snap: g.snap,
          cell: true,
          name: `${g.label || g.name} ${c.row + 1},${c.col + 1}`,
          grid: g.name,
          r: c.row + 1,
          c: c.col + 1,
          rows: g.rows,
          cols: g.cols,
          seat,
          ...(rule.write
            ? {
                key: `${schema.areas.indexOf(area)}:${seat ?? 'c'}:${g.name}:${c.row + 1},${c.col + 1}`
              }
            : {})
        })
      }
    }
    for (const p of area.snaps)
      out.targets.push({
        frame: out.frames.length - 1,
        x: p.x - 5 + dx,
        y: p.y - 5 + dy,
        w: 10,
        h: 10,
        cx: p.x + dx,
        cy: p.y + dy,
        rotate: p.rotate,
        rule: p.rule,
        snap: true,
        cell: false,
        ...(p.label ? { name: p.label } : {})
      })
    // le carte pescate all'inizio nelle caselle
    for (const f of area.fills) {
      const cells = cellsOf.get(f.grid) ?? []
      const g = area.grids.find((x) => x.name === f.grid)!
      const spots: DealSpot[] = f.cells.flatMap(({ row, col }) => {
        const c = cells.find((x) => x.row === row && x.col === col)
        // una casella tolta (accepts=none) non riceve carte
        if (!c || g.rules[row][col].accepts === 'none') return []
        const face = f.face !== 'any' ? f.face : g.rules[row][col].face
        return [
          {
            x: c.box.x + c.box.w / 2 + dx,
            y: c.box.y + c.box.h / 2 + dy,
            rotate: 0,
            faceUp: face !== 'down'
          }
        ]
      })
      // prima il mazzo del posto, se c'è, se no quello comune
      const own = nameOf(f.from)
      const deck = inits.some((p) => p.name === f.from) ? own : f.from
      out.deals.push({ deck, spots })
    }
    // le carte in mano all'inizio, dopo le caselle
    dealHands(area, raw, seat, inits)
    for (const b of area.buttons ?? [])
      (out.buttons ??= []).push({
        ...b,
        x: b.x + dx,
        y: b.y + dy,
        seat,
        frame: out.frames.length - 1
      })
    // le riserve
    for (const t of area.tokens) {
      const init = tokenInit(t, sets, templates)
      if (init)
        out.inits.push({
          ...init,
          x: init.x + dx,
          y: init.y + dy,
          ...(t.name ? { name: nameOf(t.name) } : {})
        })
    }
    for (const b of area.bags) {
      const contents = b.items.flatMap((it) => {
        const r = it.card.startsWith('@')
          ? { card: { set: it.card, row: 0 } }
          : resolveCard(withRow(it.card), sets)
        if (!r) return []
        const size = pieceSize(r.card, sets, templates)
        return Array.from({ length: it.count }, () => ({ card: r.card, ...size }))
      })
      out.inits.push({
        kind: 'bag',
        card: bagCard(b.color),
        x: b.x + BAG_SIZE / 2 + dx,
        y: b.y + BAG_SIZE / 2 + dy,
        w: BAG_SIZE,
        h: BAG_SIZE,
        rotate: 0,
        faceUp: true,
        contents,
        ...(b.color ? { color: b.color } : {}),
        ...(b.ordered ? { ordered: true } : {}),
        ...(b.label ? { label: b.label } : {})
      })
    }
    // più riserve sulla stessa griglia si dividono la casella, una accanto all'altra
    const onGrid = (s: (typeof area.supplies)[number]): (typeof area.supplies)[number][] =>
      area.supplies.filter((x) => x.on && x.on === s.on)
    for (const s of area.supplies) {
      const r = s.card.startsWith('@')
        ? { card: { set: s.card, row: 0 }, faceUp: true }
        : resolveCard(withRow(s.card), sets)
      if (!r) continue
      const size = pieceSize(r.card, sets, templates)
      const at: { x: number; y: number }[] = s.on
        ? (cellsOf.get(s.on) ?? [])
            .filter(
              (c) => area.grids.find((g) => g.name === s.on)?.rules[c.row][c.col].accepts !== 'none'
            )
            .map((c) => {
              const same = onGrid(s)
              const k = same.indexOf(s)
              const n = same.length
              const step = Math.min(c.box.w / n, size.w + 2)
              return {
                x: c.box.x + c.box.w / 2 + (k - (n - 1) / 2) * step,
                y: c.box.y + c.box.h / 2
              }
            })
        : [{ x: s.x + size.w / 2, y: s.y + size.h / 2 }]
      for (const p of at)
        out.inits.push({
          // anche un pezzo solo resta una riserva: si prende uno e la riserva sparisce
          kind: 'supply',
          card: r.card,
          x: p.x + dx,
          y: p.y + dy,
          ...size,
          rotate: 0,
          faceUp: r.faceUp,
          count: s.count,
          ...(s.label ? { label: s.label } : {}),
          ...(s.stack ? { stack: true } : {}),
          ...(s.name && !s.on ? { name: nameOf(s.name) } : {})
        })
    }
  }
  // le aree con solo mani: nessun riquadro, ma ogni posto ha le sue
  schema.areas.forEach((raw, i) => {
    if (bounds[i]) return
    addHands(raw, raw, null)
    dealHands(raw, raw, null, [])
  })
  out.area = union(out.frames) ?? out.area
  return out
}

/** La partita all'inizio: i pezzi, i mazzi mescolati, le carte già pescate */
export function startTable(layout: GameLayout, sets: LoadedSet[], seed: number): TableState {
  // le riserve non tolgono carte ai mazzi
  let s = newTable(layout.inits, setCopies(sets), seed)
  for (const d of layout.deals) s = dealFrom(s, d.deck, d.spots)
  for (const x of layout.splits ?? []) s = splitDeck(s, x.id, x.n)
  s = boxDecks(s, layout.toBox)
  // le aree che crescono: il tavolo tiene la loro misura e quanto si sono spostate
  if (layout.frames.some((f) => f.grow))
    s = {
      ...s,
      areas: layout.frames.map((f) => ({
        x: f.x,
        y: f.y,
        w: f.w,
        h: f.h,
        row: f.row ?? 0,
        grow: !!f.grow,
        dx: 0,
        dy: 0
      }))
    }
  return layout.flow ? { ...s, flow: layout.flow, players: layout.players ?? 1 } : s
}

/**
 * Il tavolo con le aree com'è adesso: quelle cresciute più grandi, le altre spostate con le loro
 * caselle, i pulsanti, i disegni dello schema e la griglia
 */
export function shiftLayout(layout: GameLayout, areas: TableAreaBox[] | undefined): GameLayout {
  if (!areas?.length || areas.length !== layout.frames.length) return layout
  const d = (i: number | undefined): { dx: number; dy: number } =>
    i === undefined ? { dx: 0, dy: 0 } : { dx: areas[i]?.dx ?? 0, dy: areas[i]?.dy ?? 0 }
  if (
    areas.every(
      (a, i) => !a.dx && !a.dy && a.w === layout.frames[i].w && a.h === layout.frames[i].h
    )
  )
    return layout
  return {
    ...layout,
    frames: layout.frames.map((f, i) => {
      const a = areas[i]
      return {
        ...f,
        x: a.x,
        y: a.y,
        w: a.w,
        h: a.h,
        ...(f.origin ? { origin: { x: f.origin.x + a.dx, y: f.origin.y + a.dy } } : {})
      }
    }),
    layers: layout.layers.map((l, i) => ({ ...l, dx: l.dx + d(i).dx, dy: l.dy + d(i).dy })),
    targets: layout.targets.map((t) => {
      const { dx, dy } = d(t.frame)
      return dx || dy ? { ...t, x: t.x + dx, y: t.y + dy, cx: t.cx + dx, cy: t.cy + dy } : t
    }),
    ...(layout.buttons
      ? {
          buttons: layout.buttons.map((b) => {
            const { dx, dy } = d(b.frame)
            return dx || dy ? { ...b, x: b.x + dx, y: b.y + dy } : b
          })
        }
      : {})
  }
}

/** Lo schema della preparazione come tavolo di un'area sola, senza caselle */
export function layoutSetup(
  setup: Setup,
  sets: LoadedSet[],
  templates: Template[],
  hand: string
): GameLayout {
  const area = setupView(setup, sets, templates, 100000, TABLE_FONT).area
  return {
    inits: tableInits(setup, sets, templates),
    deals: [],
    splits: [],
    toBox: [],
    layers: [{ setup, dx: 0, dy: 0 }],
    frames: [],
    targets: [],
    hands: [{ seat: 0, name: hand, zone: handZone(0, hand), others: 'back' }],
    area
  }
}

/**
 * Il pezzo può stare su quella casella? Con dei tag (come gli snap di Tabletop Simulator) il
 * pezzo deve averne almeno uno: quelli TTS del suo template, e per un pezzo generico la forma
 */
export function accepts(rule: CellRule, card: TableCard, tags: string[] = []): boolean {
  if (rule.accepts === 'none') return false
  if (
    rule.accepts !== 'any' &&
    !rule.accepts.some((a) => a.toLowerCase() === card.set.toLowerCase())
  )
    return false
  if (!rule.tags.length) return true
  const own = card.set.startsWith('@') ? [card.set.slice(1).split(':')[0], ...tags] : tags
  const has = new Set(own.map((x) => x.toLowerCase()))
  return rule.tags.some((x) => has.has(x.toLowerCase()))
}

/** Il tavolo vuoto: i pezzi si prendono dal vassoio dei componenti */
export function layoutFree(hand: string): GameLayout {
  return {
    inits: [],
    deals: [],
    splits: [],
    toBox: [],
    layers: [],
    frames: [],
    targets: [],
    hands: [{ seat: 0, name: hand, zone: handZone(0, hand), others: 'back' }],
    area: { x: 0, y: 0, w: 420, h: 280 }
  }
}
