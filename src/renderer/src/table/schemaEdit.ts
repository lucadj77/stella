// L'editor dello schema del tavolo: gli elementi di ogni area con il loro riquadro, e le modifiche
// allo schema (spostare, togliere, aggiungere). Lo schema resta quello del blocco ```table: il
// risultato si scrive con schemaSource.

import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import { moveSetupItem, parseSetup, type SetupItem } from '../../../shared/model/setup'
import { BAG_SIZE } from '../../../shared/table'
import {
  anyRule,
  BUTTON_SIZE,
  type AreaKind,
  areaElementLines,
  type ElementKind,
  type ItemExtra,
  type TableArea,
  type TableSchema
} from '../../../shared/tableSchema'
import { andCondition, hasTerm, lineKey } from '../../../shared/tableVariants'
import { setupView } from '../render/setupGeometry'
import { gridCells, pieceSize, resolveCard, TABLE_FONT, tokenInit } from './start'

/** Un elemento dello schema: in quale area, di che tipo, quale nella sua lista */
export interface ElementRef {
  area: number
  kind: 'item' | 'grid' | 'supply' | 'bag' | 'token' | 'snap' | 'button'
  index: number
}

/**
 * Un elemento dello schema con la sua condizione delle varianti («Solo se…»): il testo di una riga
 * `when` senza la parola (es. `players = 2 "Esperta"`), null = vale sempre, assente = come nel file
 */
export type Conditional = { onlyIf?: string | null; uid?: number }

/** L'oggetto di un elemento in un'area */
export function elementObject(
  a: TableArea,
  kind: ElementKind,
  index: number
): Conditional | undefined {
  const list: unknown[] | undefined =
    kind === 'hand'
      ? a.hands
      : kind === 'item'
        ? a.setup.items
        : kind === 'grid'
          ? a.grids
          : kind === 'supply'
            ? a.supplies
            : kind === 'bag'
              ? a.bags
              : kind === 'token'
                ? a.tokens
                : kind === 'button'
                  ? a.buttons
                  : a.snaps
  return list?.[index] as Conditional | undefined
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
    const cells = gridCells(g, sets, templates, a)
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
  ;(a.buttons ?? []).forEach((b, index) =>
    out.push({ ref: { area, kind: 'button', index }, box: { x: b.x, y: b.y, w: b.w, h: b.h } })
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
  else if (ref.kind === 'button') shift((a.buttons ?? [])[ref.index])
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
  else if (ref.kind === 'button') a.buttons?.splice(ref.index, 1)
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
  | 'text'
  | 'supply'
  | 'bag'
  | 'piece'
  | 'die'
  | 'counter'
  | 'note'
  | 'snap'
  | 'button'
  | 'hand'

/** Un componente portato dal vassoio: che cosa è, la carta e, per un dado del progetto, quale */
export interface TrayDrop {
  kind: 'deck' | 'card' | 'die' | 'counter' | 'bag' | 'note'
  card: { set: string; row: number }
  die?: number
  /** Un pezzo generico come riserva senza fine (Alt+trascina) */
  supply?: boolean
}

/**
 * Lo schema con il componente lasciato dal vassoio nell'area, centrato in x, y (coordinate
 * dell'area). Nell'area di un giocatore i pezzi generici prendono il suo colore.
 */
export function addTrayElement(
  s: TableSchema,
  area: number,
  drop: TrayDrop,
  at: { x: number; y: number },
  size: { w: number; h: number }
): { schema: TableSchema; ref: ElementRef | null } {
  const a0 = s.areas[area]
  if (!a0) return { schema: s, ref: null }
  const corner = { x: at.x - size.w / 2, y: at.y - size.h / 2 }
  const generic = drop.card.set.startsWith('@') ? drop.card.set.slice(1) : null
  /** Il colore del pezzo: quello del giocatore nella sua area */
  const tint = (g: string): string => {
    const [shape, color] = g.split(':')
    return a0.kind !== 'common' && color ? `${shape}:{color}` : g
  }
  if (drop.kind === 'deck' || (drop.kind === 'card' && !generic)) {
    const r = addElement(s, area, drop.kind, corner, drop.card.set, '')
    if (drop.kind === 'card' && r.ref?.kind === 'item') {
      const it = r.schema.areas[area].setup.items[r.ref.index]
      if (it.kind === 'card') it.card = it.card.replace(/\/1$/, `/${drop.card.row}`)
    }
    return r
  }
  if (drop.kind === 'bag') {
    const r = addElement(s, area, 'bag', corner, null, '')
    const b = r.ref && r.schema.areas[area].bags[r.ref.index]
    const color = generic?.split(':')[1]
    if (b) {
      // un sacchetto vuoto, come quello del vassoio in partita
      b.items = []
      if (color) b.color = a0.kind !== 'common' ? '{color}' : color
    }
    return r
  }
  const next = draft(s)
  const a = next.areas[area]
  if (drop.supply && drop.kind === 'card' && generic) {
    a.supplies.push({
      card: `@${tint(generic)}`,
      x: tenth(corner.x),
      y: tenth(corner.y),
      on: null,
      count: null,
      label: ''
    })
    return { schema: next, ref: { area, kind: 'supply', index: a.supplies.length - 1 } }
  }
  const ref =
    drop.kind === 'card'
      ? `@${tint(generic!)}`
      : drop.kind === 'die'
        ? generic
          ? `@${generic}`
          : drop.card.set
        : `@${tint(generic ?? drop.kind)}`
  a.tokens.push({
    kind: drop.kind === 'card' ? 'piece' : drop.kind,
    ref,
    die: drop.die ?? 1,
    x: tenth(corner.x),
    y: tenth(corner.y),
    value: 0,
    label: ''
  })
  return { schema: next, ref: { area, kind: 'token', index: a.tokens.length - 1 } }
}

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
  color: string,
  /** Il nome di una mano nuova, nella lingua dell'interfaccia */
  handName = 'Hand',
  /** Il testo di un testo nuovo, nella lingua dell'interfaccia */
  textLabel = 'Text'
): { schema: TableSchema; ref: ElementRef | null; area?: number } {
  const next = draft(s)
  const a = next.areas[area]
  if (!a) return { schema: s, ref: null }
  // nell'area di un giocatore i pezzi nuovi prendono il suo colore
  if (a.kind !== 'common') color = '{color}'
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
  if (kind === 'text') {
    const it = setupItem(`text ${x},${y} width=60 size=150% visible ${JSON.stringify(textLabel)}`)
    if (!it) return { schema: s, ref: null }
    a.setup.items.push(it)
    return { schema: next, ref: { area, kind: 'item', index: a.setup.items.length - 1 } }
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
  if (kind === 'button') {
    a.buttons ??= []
    a.buttons.push({
      x,
      y,
      ...BUTTON_SIZE,
      label: '',
      run: s.automations?.[0]?.name ?? 'Automation'
    })
    return { schema: next, ref: { area, kind: 'button', index: a.buttons.length - 1 } }
  }
  if (kind === 'snap') {
    a.snaps.push({ x: x + 5, y: y + 5, rotate: 0, rule: anyRule(), label: '' })
    return { schema: next, ref: { area, kind: 'snap', index: a.snaps.length - 1 } }
  }
  // una mano: nell'area scelta se è di un giocatore; da un'area comune va nella prima del
  // giocatore, se c'è, se no resta lì (ogni posto ha comunque la sua)
  let pi = a.kind !== 'common' ? area : next.areas.findIndex((x) => x.kind !== 'common')
  if (pi < 0) pi = area
  const pa = next.areas[pi]
  pa.hands.push({
    name: freeName(
      pa.hands.map((h) => h.name),
      handName
    ),
    others: 'back'
  })
  return { schema: next, ref: null, area: pi }
}

/** Un elemento copiato con ⌘C / Ctrl+C nell'editor, con quello che gli va dietro */
export interface ElementClip {
  kind: ElementRef['kind']
  /** L'elemento, già copiato */
  data: unknown
  /** Per un elemento della preparazione: le sue opzioni del tavolo */
  extra?: TableArea['extras'][number]
  /** Per una griglia: i suoi fill e le riserve sopra */
  fills?: TableArea['fills']
  supplies?: TableArea['supplies']
  /** Il riquadro dell'elemento quando lo si è copiato, nelle coordinate della sua area */
  box: Box
}

/** La copia di un elemento, da incollare con pasteElement */
export function copyElement(s: TableSchema, ref: ElementRef, box: Box): ElementClip | null {
  const a = s.areas[ref.area]
  if (!a) return null
  const list =
    ref.kind === 'item'
      ? a.setup.items
      : ref.kind === 'grid'
        ? a.grids
        : ref.kind === 'supply'
          ? a.supplies
          : ref.kind === 'bag'
            ? a.bags
            : ref.kind === 'token'
              ? a.tokens
              : ref.kind === 'button'
                ? (a.buttons ?? [])
                : a.snaps
  const el = list[ref.index]
  if (!el) return null
  const clip: ElementClip = { kind: ref.kind, data: structuredClone(el), box: { ...box } }
  if (ref.kind === 'item' && a.extras[ref.index]) clip.extra = structuredClone(a.extras[ref.index])
  if (ref.kind === 'grid') {
    const name = a.grids[ref.index].name
    clip.fills = structuredClone(a.fills.filter((f) => f.grid === name))
    clip.supplies = structuredClone(a.supplies.filter((x) => x.on === name))
  }
  return clip
}

/** Lo schema con una copia nuova dell'elemento copiato nell'area, spostata di dx, dy mm */
export function pasteElement(
  s: TableSchema,
  clip: ElementClip,
  area: number,
  dx: number,
  dy: number
): { schema: TableSchema; ref: ElementRef | null } {
  const next = draft(s)
  const a = next.areas[area]
  if (!a) return { schema: s, ref: null }
  const data = structuredClone(clip.data) as { x: number; y: number }
  const shift = <T extends { x: number; y: number }>(o: T): T => {
    o.x = tenth(o.x + dx)
    o.y = tenth(o.y + dy)
    return o
  }
  if (clip.kind === 'item') {
    const it = moveSetupItem(data as unknown as SetupItem, dx, dy)
    delete it.on
    if (it.name)
      it.name = freeName(
        a.setup.items.map((x) => x.name ?? ''),
        it.name.replace(/\d+$/, '') || it.name
      )
    a.setup.items.push(it)
    const index = a.setup.items.length - 1
    if (clip.extra) a.extras[index] = structuredClone(clip.extra)
    return { schema: next, ref: { area, kind: 'item', index } }
  }
  if (clip.kind === 'grid') {
    const g = shift(data as unknown as TableArea['grids'][number])
    const old = g.name
    g.name = freeName(
      a.grids.map((x) => x.name),
      old.replace(/\d+$/, '') || old
    )
    a.grids.push(g)
    for (const f of clip.fills ?? []) a.fills.push({ ...structuredClone(f), grid: g.name })
    for (const x of clip.supplies ?? []) a.supplies.push({ ...structuredClone(x), on: g.name })
    return { schema: next, ref: { area, kind: 'grid', index: a.grids.length - 1 } }
  }
  const lists = {
    supply: a.supplies,
    bag: a.bags,
    token: a.tokens,
    snap: a.snaps,
    button: (a.buttons ??= [])
  } as Record<string, { x: number; y: number }[]>
  const list = lists[clip.kind]
  list.push(shift(data))
  return { schema: next, ref: { area, kind: clip.kind, index: list.length - 1 } }
}

const KINDS: ElementKind[] = ['item', 'grid', 'supply', 'bag', 'token', 'snap', 'button', 'hand']

const listOf = (a: TableArea, kind: ElementKind): Conditional[] =>
  (kind === 'hand'
    ? a.hands
    : kind === 'item'
      ? a.setup.items
      : kind === 'grid'
        ? a.grids
        : kind === 'supply'
          ? a.supplies
          : kind === 'bag'
            ? a.bags
            : kind === 'token'
              ? a.tokens
              : kind === 'button'
                ? (a.buttons ??= [])
                : a.snaps) as Conditional[]

/** Dà a ogni elemento un numero che resta uguale mentre lo si modifica */
export function markElements(s: TableSchema): void {
  let n = 1
  for (const a of s.areas) for (const k of KINDS) for (const o of listOf(a, k)) o.uid = n++
}

/**
 * Le modifiche fatte «dentro» un caso (una voce, un interruttore, un numero di giocatori): un
 * elemento comune cambiato o tolto resta com'era per gli altri casi (condizione opposta) e la sua
 * versione nuova vale solo in quel caso; gli elementi nuovi valgono solo in quel caso
 */
export function splitForContext(
  orig: TableSchema,
  cur: TableSchema,
  ctx: string,
  neg: string
): TableSchema {
  const out = draft(cur)
  const lineOf = (a: TableArea): Map<string, string> =>
    new Map(areaElementLines(a).map((e) => [`${e.kind}:${e.index}`, e.line]))
  orig.areas.forEach((oa, ai) => {
    const ca = out.areas[ai]
    if (!ca) return
    const oLines = lineOf(oa)
    const cLines = lineOf(ca)
    for (const kind of KINDS) {
      const olist = listOf(oa, kind)
      const clist = listOf(ca, kind)
      // i nuovi: solo in questo caso
      for (const c of clist) if (c.uid === undefined && c.onlyIf === undefined) c.onlyIf = ctx
      /** Le versioni di prima, da mettere accanto all'elemento cambiato (dopo, per non spostare gli indici) */
      const copies: { after: Conditional | null; copy: Conditional; extra?: ItemExtra }[] = []
      olist.forEach((o, oi) => {
        if (o.uid === undefined || hasTerm(o.onlyIf, ctx)) return
        const ci = clist.findIndex((c) => c.uid === o.uid)
        const changed =
          ci < 0 ||
          lineKey(oLines.get(`${kind}:${oi}`) ?? '') !== lineKey(cLines.get(`${kind}:${ci}`) ?? '')
        if (!changed) return
        if (ci >= 0) clist[ci].onlyIf = andCondition(o.onlyIf, ctx)
        // la versione di prima, per gli altri casi
        const copy = structuredClone(o)
        delete copy.uid
        copy.onlyIf = andCondition(o.onlyIf, neg)
        const extra = kind === 'item' && oa.extras[oi] ? structuredClone(oa.extras[oi]) : undefined
        copies.push({ after: ci >= 0 ? clist[ci] : null, copy, ...(extra ? { extra } : {}) })
      })
      // accanto all'elemento cambiato, così nel file restano vicini; un elemento tolto va in fondo
      for (const { after, copy, extra } of copies) {
        const at = after ? clist.indexOf(after) + 1 : clist.length
        clist.splice(at, 0, copy)
        if (kind !== 'item') continue
        const moved: Record<number, ItemExtra> = {}
        for (const [k, v] of Object.entries(ca.extras))
          moved[Number(k) >= at ? Number(k) + 1 : Number(k)] = v
        if (extra) moved[at] = extra
        ca.extras = moved
      }
    }
  })
  return out
}
