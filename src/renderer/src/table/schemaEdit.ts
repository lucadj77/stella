// L'editor dello schema del tavolo: gli elementi di ogni area con il loro riquadro, e le modifiche
// allo schema (spostare, togliere, aggiungere). Lo schema resta quello del blocco ```table: il
// risultato si scrive con schemaSource.

import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import { moveSetupItem, parseSetup, type SetupItem } from '../../../shared/model/setup'
import { BAG_SIZE } from '../../../shared/table'
import {
  anyRule,
  type AreaKind,
  type TableArea,
  type TableSchema
} from '../../../shared/tableSchema'
import { setupView } from '../render/setupGeometry'
import { gridCells, pieceSize, resolveCard, TABLE_FONT, tokenInit } from './start'

/** Un elemento dello schema: in quale area, di che tipo, quale nella sua lista */
export interface ElementRef {
  area: number
  kind: 'item' | 'grid' | 'supply' | 'bag' | 'token' | 'snap'
  index: number
}

export const sameRef = (a: ElementRef | null, b: ElementRef | null): boolean =>
  !!a && !!b && a.area === b.area && a.kind === b.kind && a.index === b.index

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Un elemento con il suo riquadro nelle coordinate della sua area */
export interface ElementBox {
  ref: ElementRef
  box: Box
}

/** Gli elementi di un'area che si vedono e si spostano sul tavolo */
export function areaElements(
  a: TableArea,
  area: number,
  sets: LoadedSet[],
  templates: Template[]
): ElementBox[] {
  const out: ElementBox[] = []
  if (a.setup.items.length) {
    const view = setupView(a.setup, sets, templates, 100000, TABLE_FONT)
    a.setup.items.forEach((_, index) => {
      const b = view.boxes[index]
      if (b) out.push({ ref: { area, kind: 'item', index }, box: b })
    })
  }
  a.grids.forEach((g, index) => {
    const cells = gridCells(g, sets, templates)
    if (!cells.length) return
    const x = Math.min(...cells.map((c) => c.box.x))
    const y = Math.min(...cells.map((c) => c.box.y))
    const x2 = Math.max(...cells.map((c) => c.box.x + c.box.w))
    const y2 = Math.max(...cells.map((c) => c.box.y + c.box.h))
    out.push({ ref: { area, kind: 'grid', index }, box: { x, y, w: x2 - x, h: y2 - y } })
  })
  a.supplies.forEach((s, index) => {
    if (s.on) return
    const r = s.card.startsWith('@') ? { card: { set: s.card, row: 0 } } : resolveCard(s.card, sets)
    const { w, h } = r ? pieceSize(r.card, sets, templates) : { w: 10, h: 10 }
    out.push({ ref: { area, kind: 'supply', index }, box: { x: s.x, y: s.y, w, h } })
  })
  a.bags.forEach((b, index) =>
    out.push({
      ref: { area, kind: 'bag', index },
      box: { x: b.x, y: b.y, w: BAG_SIZE, h: BAG_SIZE }
    })
  )
  a.tokens.forEach((t, index) => {
    const init = tokenInit(t, sets, templates)
    if (init)
      out.push({
        ref: { area, kind: 'token', index },
        box: { x: init.x - init.w / 2, y: init.y - init.h / 2, w: init.w, h: init.h }
      })
  })
  a.snaps.forEach((p, index) =>
    out.push({ ref: { area, kind: 'snap', index }, box: { x: p.x - 5, y: p.y - 5, w: 10, h: 10 } })
  )
  return out
}

/** Una copia dello schema da cambiare: chi modifica lavora su questa */
export const draft = (s: TableSchema): TableSchema => structuredClone(s)

const tenth = (n: number): number => Math.round(n * 10) / 10

/** L'elemento spostato di dx, dy mm nella sua area */
export function moveElement(s: TableSchema, ref: ElementRef, dx: number, dy: number): TableSchema {
  const next = draft(s)
  const a = next.areas[ref.area]
  if (!a) return s
  const shift = <T extends { x: number; y: number }>(o: T): void => {
    o.x = tenth(o.x + dx)
    o.y = tenth(o.y + dy)
  }
  if (ref.kind === 'item') {
    const it = a.setup.items[ref.index]
    if (!it) return s
    // un elemento posato su una casella di una plancia si stacca e va dove lo si lascia
    const moved = moveSetupItem(it, dx, dy)
    delete moved.on
    a.setup.items[ref.index] = moved
  } else if (ref.kind === 'grid') shift(a.grids[ref.index])
  else if (ref.kind === 'supply') shift(a.supplies[ref.index])
  else if (ref.kind === 'bag') shift(a.bags[ref.index])
  else if (ref.kind === 'token') shift(a.tokens[ref.index])
  else shift(a.snaps[ref.index])
  return next
}

/** Lo schema senza l'elemento; per una griglia anche i suoi fill e le riserve sopra */
export function removeElement(s: TableSchema, ref: ElementRef): TableSchema {
  const next = draft(s)
  const a = next.areas[ref.area]
  if (!a) return s
  if (ref.kind === 'item') {
    a.setup.items.splice(ref.index, 1)
    // le opzioni del tavolo seguono gli elementi dopo quello tolto
    const extras: TableArea['extras'] = {}
    for (const [k, v] of Object.entries(a.extras)) {
      const i = Number(k)
      if (i < ref.index) extras[i] = v
      else if (i > ref.index) extras[i - 1] = v
    }
    a.extras = extras
  } else if (ref.kind === 'grid') {
    const name = a.grids[ref.index]?.name
    a.grids.splice(ref.index, 1)
    a.fills = a.fills.filter((f) => f.grid !== name)
    a.supplies = a.supplies.filter((x) => x.on !== name)
  } else if (ref.kind === 'supply') a.supplies.splice(ref.index, 1)
  else if (ref.kind === 'bag') a.bags.splice(ref.index, 1)
  else if (ref.kind === 'token') a.tokens.splice(ref.index, 1)
  else a.snaps.splice(ref.index, 1)
  return next
}

/** Un'area vuota nuova */
export const emptyArea = (kind: AreaKind, label: string): TableArea => ({
  kind,
  label,
  setup: { size: null, margin: null, items: [], bad: [], free: false },
  extras: {},
  grids: [],
  fills: [],
  supplies: [],
  snaps: [],
  tokens: [],
  bags: [],
  hands: []
})

/** Uno schema vuoto: un'area comune */
export const emptySchema = (label: string): TableSchema => ({
  players: { min: 1, max: 4 },
  areas: [emptyArea('common', label)],
  bad: []
})

/** Un nome libero nell'area: base, base2, base3… */
export function freeName(taken: string[], base: string): string {
  let name = base
  for (let i = 2; taken.includes(name); i++) name = `${base}${i}`
  return name
}

/** Cosa si può aggiungere */
export type NewKind =
  | 'grid'
  | 'deck'
  | 'card'
  | 'zone'
  | 'supply'
  | 'bag'
  | 'piece'
  | 'die'
  | 'counter'
  | 'note'
  | 'snap'
  | 'hand'

/** Una riga dello schema della preparazione letta come elemento */
function setupItem(line: string): SetupItem | null {
  const parsed = parseSetup([line], [0])
  return parsed.bad.length || !parsed.items.length ? null : parsed.items[0]
}

/**
 * Lo schema con un elemento nuovo nell'area, con l'angolo in alto a sinistra in x, y; `set` è il
 * set del progetto da usare per mazzi, carte, riserve e griglie. Dà anche il riferimento al nuovo.
 */
export function addElement(
  s: TableSchema,
  area: number,
  kind: NewKind,
  at: { x: number; y: number },
  set: string | null,
  color: string
): { schema: TableSchema; ref: ElementRef | null; area?: number } {
  const next = draft(s)
  const a = next.areas[area]
  if (!a) return { schema: s, ref: null }
  const x = tenth(at.x)
  const y = tenth(at.y)
  const ref = set ? set.replace(/%/g, '%25').replace(/ /g, '%20') : null
  const generic = `cube:${color}`
  if (kind === 'grid') {
    const name = freeName(
      a.grids.map((g) => g.name),
      'grid'
    )
    a.grids.push({
      name,
      x,
      y,
      rows: 2,
      cols: 3,
      cell: set ? { set } : { w: 30, h: 30 },
      gap: 3,
      snap: true,
      label: '',
      rules: Array.from({ length: 2 }, () =>
        Array.from({ length: 3 }, () => (set ? { ...anyRule(), accepts: [set] } : anyRule()))
      )
    })
    return { schema: next, ref: { area, kind: 'grid', index: a.grids.length - 1 } }
  }
  if (kind === 'deck' || kind === 'card' || kind === 'zone') {
    if (kind !== 'zone' && !ref) return { schema: s, ref: null }
    const names = a.setup.items.map((it) => it.name ?? '')
    const line =
      kind === 'deck'
        ? `deck ${ref}/1?side=back ${x},${y} name=${freeName(names, (set ?? 'deck').replace(/[^\p{L}\p{N}_-]+/gu, '-') || 'deck')}`
        : kind === 'card'
          ? `card ${ref}/1 ${x},${y}`
          : `zone ${x},${y} 60x40`
    const it = setupItem(line)
    if (!it) return { schema: s, ref: null }
    a.setup.items.push(it)
    return { schema: next, ref: { area, kind: 'item', index: a.setup.items.length - 1 } }
  }
  if (kind === 'supply') {
    a.supplies.push({
      card: ref ? `${ref}/1` : `@${generic}`,
      x,
      y,
      on: null,
      count: null,
      label: ''
    })
    return { schema: next, ref: { area, kind: 'supply', index: a.supplies.length - 1 } }
  }
  if (kind === 'bag') {
    a.bags.push({
      x,
      y,
      items: [{ card: `@${generic}`, count: 5 }],
      color: '',
      ordered: false,
      label: ''
    })
    return { schema: next, ref: { area, kind: 'bag', index: a.bags.length - 1 } }
  }
  if (kind === 'piece' || kind === 'die' || kind === 'counter' || kind === 'note') {
    a.tokens.push({
      kind,
      ref:
        kind === 'piece'
          ? `@pawn:${color}`
          : kind === 'die'
            ? '@d6:white'
            : kind === 'note'
              ? '@note'
              : `@counter:${color}`,
      die: 1,
      x,
      y,
      value: 0,
      label: ''
    })
    return { schema: next, ref: { area, kind: 'token', index: a.tokens.length - 1 } }
  }
  if (kind === 'snap') {
    a.snaps.push({ x: x + 5, y: y + 5, rotate: 0, rule: anyRule(), label: '' })
    return { schema: next, ref: { area, kind: 'snap', index: a.snaps.length - 1 } }
  }
  // una mano: solo nelle aree dei giocatori; se si è in un'area comune va nella prima del
  // giocatore, che si crea se non c'è
  let pi = a.kind === 'player' ? area : next.areas.findIndex((x) => x.kind === 'player')
  if (pi < 0) {
    next.areas.push(emptyArea('player', ''))
    pi = next.areas.length - 1
  }
  const pa = next.areas[pi]
  pa.hands.push({
    name: freeName(
      pa.hands.map((h) => h.name),
      'Hand'
    ),
    others: 'back'
  })
  return { schema: next, ref: null, area: pi }
}
