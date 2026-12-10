// I punti dei singoli componenti sul tavolo: righe `card score "Riga" [set=] [template=] [in=]
// [line=row|col] [self=yes] [filtri] =formula`. Ogni componente che una riga sceglie (la prima
// che lo sceglie) ha i suoi punti, calcolati con i termini dei punteggi (COUNT, SUM, DISTINCT) sui
// gruppi intorno a lui nella sua griglia:
//   line       la sua fila (riga o colonna), dalla casella più vicina: per i componenti sul bordo
//   row, col   la sua riga e la sua colonna, in ordine
//   adjacent   le 4 caselle accanto; around le 8 intorno
//   on         i pezzi posati sopra di lui
//   grid       tutta la griglia
// senza il componente stesso (con `self=yes` sulla riga, o `+self` sul gruppo, anche lui).
// `gruppo[n].campo` è il campo dell'n-esimo componente, `{card.<campo>}` un campo del componente.
// I punti vanno al giocatore nella cui area (o mano) sta il componente; il totale finisce nella
// riga del foglio dei punteggi con quel nome.

import { evaluateFormula } from './model/formula'
import type { AutoBox } from './tableAuto'
import type { TableCard, TablePiece, TableState } from './table'
import {
  fieldValue,
  pieceMatches,
  tableTerms,
  type ScoreWorld,
  type TermContext
} from './tableScore'

export interface TableCardScore {
  /** La riga del foglio dei punteggi dove si sommano */
  label: string
  set?: string
  template?: string
  /** Dove deve stare il componente per contare: area, hand, common, table o un posto; di base area */
  in?: string[]
  /** La direzione di `line` quando la posizione non basta */
  line?: 'row' | 'col'
  /** I gruppi comprendono anche il componente */
  self?: boolean
  /** Gli altri filtri (face=, tag=, colonna=valore) */
  filters: Record<string, string>
  /** La formula, col segno = davanti */
  formula: string
}

/** Una casella di una griglia del tavolo */
export interface CardCell {
  grid: string
  /** Il posto del giocatore dell'area; null nelle aree comuni */
  seat: number | null
  /** Riga e colonna, da 1, e la misura della griglia */
  r: number
  c: number
  rows: number
  cols: number
  box: AutoBox
}

/** Quello che i punti dei componenti chiedono in più al tavolo */
export interface CardScoreWorld extends ScoreWorld {
  /** Le caselle di tutte le griglie del tavolo */
  cells(): CardCell[]
  /** Il template del componente (quello derivato, se la riga ne sceglie uno) */
  template(card: TableCard): string | undefined
}

/** I punti di un componente */
export interface CardPoints {
  label: string
  value: number
  /** Il giocatore a cui vanno; null = nessuno (il componente non sta dove la riga dice) */
  seat: number | null
  error?: string
}

const KEYS = ['set', 'template', 'in', 'line', 'self']

/** Le parole di una riga: `chiave=valore`, con il valore anche tra virgolette */
function tokens(src: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (const ch of src) {
    if (ch === '"') q = !q
    if (!q && /\s/.test(ch)) {
      if (cur) out.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur) out.push(cur)
  return out
}

const unquote = (s: string): string => s.replace(/^"(.*)"$/, '$1').replace(/\\(["\\])/g, '$1')

/** Legge una riga `card score "Riga" … =formula`; null se non si capisce */
export function parseCardScoreLine(line: string): TableCardScore | null {
  const m = /^card\s+score\s+"((?:[^"\\]|\\.)*)"\s*(.*)$/i.exec(line.trim())
  if (!m) return null
  const label = m[1].replace(/\\(["\\])/g, '$1').trim()
  if (!label) return null
  // la formula comincia dal primo = che non è dentro una chiave=valore
  const rest = m[2]
  const at = /(^|\s)=/.exec(rest)
  if (!at) return null
  const formula = rest.slice(at.index + at[1].length).trim()
  if (formula.length < 2) return null
  const out: TableCardScore = { label, filters: {}, formula }
  for (const t of tokens(rest.slice(0, at.index))) {
    const kv = /^([\p{L}\p{N}_-]+)=(.+)$/u.exec(t)
    if (!kv) return null
    const key = kv[1].toLowerCase()
    const value = unquote(kv[2])
    if (key === 'set') out.set = value
    else if (key === 'template') out.template = value
    else if (key === 'in')
      out.in = value
        .split(',')
        .map((x) => x.trim().replace(/^@/, ''))
        .filter(Boolean)
    else if (key === 'line') {
      if (value !== 'row' && value !== 'col') return null
      out.line = value
    } else if (key === 'self') out.self = /^(yes|true|1|sì|si)$/i.test(value)
    else out.filters[kv[1]] = value
  }
  return out
}

const q = (v: string): string => (/[\s"]/.test(v) ? `"${v.replace(/(["\\])/g, '\\$1')}"` : v)

/** La riga dello schema di un `card score`, per riscriverla */
export function cardScoreLine(cs: TableCardScore): string {
  const parts = [`card score "${cs.label.replace(/(["\\])/g, '\\$1')}"`]
  if (cs.set) parts.push(`set=${q(cs.set)}`)
  if (cs.template) parts.push(`template=${q(cs.template)}`)
  for (const [k, v] of Object.entries(cs.filters)) if (!KEYS.includes(k)) parts.push(`${k}=${q(v)}`)
  if (cs.in?.length) parts.push(`in=${cs.in.join(',')}`)
  if (cs.line) parts.push(`line=${cs.line}`)
  if (cs.self) parts.push('self=yes')
  parts.push(cs.formula)
  return parts.join(' ')
}

const inBox = (
  p: { x: number; y: number },
  b: { x: number; y: number; w: number; h: number }
): boolean => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h

const area = (p: TablePiece): number => p.w * p.h

/** Un componente del progetto (non un mazzo, non un pezzo generico, non un segnalino) */
const isComponent = (p: TablePiece): boolean =>
  p.kind === 'card' && !!p.cards[0] && !p.cards[0].set.startsWith('@')

/** Il componente che occupa ogni casella: il più grande (a pari misura, quello sotto) */
function occupants(s: TableState, cells: CardCell[]): Map<CardCell, TablePiece> {
  const out = new Map<CardCell, TablePiece>()
  const free = s.pieces.filter((p) => !p.zone && (p.kind === 'card' || p.kind === 'deck'))
  for (const cell of cells) {
    let best: TablePiece | undefined
    for (const p of free) if (inBox(p, cell.box) && (!best || area(p) > area(best))) best = p
    if (best) out.set(cell, best)
  }
  return out
}

/** I gruppi di un componente nella sua griglia */
function groupsOf(
  s: TableState,
  p: TablePiece,
  cell: CardCell | undefined,
  byPos: Map<string, TablePiece>,
  rule: TableCardScore
): Record<string, TablePiece[]> {
  const at = (r: number, c: number): TablePiece | undefined =>
    cell ? byPos.get(`${cell.grid}|${cell.seat}|${r},${c}`) : undefined
  const list = (pos: [number, number][]): TablePiece[] =>
    pos.map(([r, c]) => at(r, c)).filter((x): x is TablePiece => !!x)
  const range = (a: number, b: number): number[] => {
    const out: number[] = []
    if (a <= b) for (let i = a; i <= b; i++) out.push(i)
    else for (let i = a; i >= b; i--) out.push(i)
    return out
  }
  const rotated = Math.abs(Math.round(p.rotate / 90)) % 2 === 1
  const w = rotated ? p.h : p.w
  const h = rotated ? p.w : p.h
  const box = { x: p.x - w / 2, y: p.y - h / 2, w, h }
  const on = s.pieces.filter((x) => x !== p && !x.zone && area(x) < area(p) && inBox(x, box))
  const groups: Record<string, { own: TablePiece[]; self: TablePiece[] }> = {}
  const put = (name: string, own: TablePiece[], self: TablePiece[]): void => {
    groups[name] = { own, self }
  }
  put('on', on, [p, ...on])
  if (cell) {
    const { r, c, rows, cols } = cell
    const rowPos = (withSelf: boolean): [number, number][] =>
      range(1, cols)
        .filter((k) => withSelf || k !== c)
        .map((k) => [r, k])
    const colPos = (withSelf: boolean): [number, number][] =>
      range(1, rows)
        .filter((k) => withSelf || k !== r)
        .map((k) => [k, c])
    put('row', list(rowPos(false)), list(rowPos(true)))
    put('col', list(colPos(false)), list(colPos(true)))
    // la fila: dal bordo verso l'interno, dalla casella più vicina
    const edgeR = r === 1 || r === rows
    const edgeC = c === 1 || c === cols
    const colLine = (): [number, number][] =>
      (r === rows && rows > 1 ? range(r - 1, 1) : range(r + 1, rows)).map((k) => [k, c])
    const rowLine = (): [number, number][] =>
      (c === cols && cols > 1 ? range(c - 1, 1) : range(c + 1, cols)).map((k) => [r, k])
    let dir = rule.line ?? (edgeR && !edgeC ? 'col' : edgeC && !edgeR ? 'row' : undefined)
    // in un angolo le file sono due: vale quella con più componenti di un altro set (quella che il
    // componente guarda), non quella lungo il bordo con quelli come lui
    if (!dir && edgeR && edgeC) {
      const set = p.cards[p.cards.length - 1]?.set
      const others = (pos: [number, number][]): number =>
        list(pos).filter((x) => x.cards[x.cards.length - 1]?.set !== set).length
      const same = (pos: [number, number][]): number => list(pos).length - others(pos)
      const oc = others(colLine())
      const or = others(rowLine())
      dir =
        oc !== or
          ? oc > or
            ? 'col'
            : 'row'
          : same(colLine()) !== same(rowLine())
            ? same(colLine()) < same(rowLine())
              ? 'col'
              : 'row'
            : undefined
    }
    let line: [number, number][] = []
    if (dir === 'col') line = colLine()
    else if (dir === 'row') line = rowLine()
    put('line', list(line), [p, ...list(line)])
    const near = (d: [number, number][]): TablePiece[] =>
      list(d.map(([dr, dc]) => [r + dr, c + dc]))
    const adj = near([
      [-1, 0],
      [0, -1],
      [0, 1],
      [1, 0]
    ])
    const ar = near([
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 0],
      [1, 1]
    ])
    put('adjacent', adj, [p, ...adj])
    put('around', ar, [p, ...ar])
    const all: [number, number][] = []
    for (const rr of range(1, rows)) for (const cc of range(1, cols)) all.push([rr, cc])
    put(
      'grid',
      list(all).filter((x) => x !== p),
      list(all)
    )
  } else for (const g of ['row', 'col', 'line', 'adjacent', 'around', 'grid']) put(g, [], [p])
  const out: Record<string, TablePiece[]> = {}
  for (const [name, g] of Object.entries(groups)) {
    out[name] = rule.self ? g.self : g.own
    out[`${name}+self`] = g.self
  }
  return out
}

/** Dove sta un pezzo: il giocatore dell'area (o della mano), o null nelle aree comuni */
function whereIs(
  p: TablePiece,
  world: ScoreWorld,
  players: number
): { place: 'hand' | 'area' | 'common'; seat: number | null } {
  const hand = /^hand:(\d+):/.exec(p.zone ?? '')
  if (hand) return { place: 'hand', seat: Number(hand[1]) }
  for (let seat = 0; seat < players; seat++)
    if (world.areas(seat).some((b) => inBox(p, b))) return { place: 'area', seat }
  return { place: 'common', seat: null }
}

/** Il componente sta dove la riga dice (`in=`)? E a chi vanno i punti */
function placed(
  p: TablePiece,
  rule: TableCardScore,
  world: ScoreWorld,
  players: number
): { ok: boolean; seat: number | null } {
  const where = whereIs(p, world, players)
  const wants = rule.in?.length ? rule.in : ['area']
  for (const w of wants) {
    const lower = w.toLowerCase()
    if (lower === 'table' && !p.zone) return { ok: true, seat: where.seat }
    if (lower === where.place) return { ok: true, seat: where.seat }
    if (['table', 'hand', 'area', 'common'].includes(lower) || p.zone) continue
    const place = world.place(w, where.seat)
    const inPlace =
      place?.kind === 'cells'
        ? place.cells.some((c) => inBox(p, c))
        : place?.kind === 'zone'
          ? inBox(p, place.box)
          : place?.kind === 'piece'
            ? p.name === place.name
            : false
    if (inPlace) return { ok: true, seat: where.seat }
  }
  return { ok: false, seat: null }
}

/** La riga che sceglie un componente: la prima che lo prende */
function ruleFor(
  p: TablePiece,
  rules: TableCardScore[],
  world: CardScoreWorld
): TableCardScore | undefined {
  const card = p.cards[p.cards.length - 1]
  return rules.find(
    (r) =>
      (!r.set || r.set.toLowerCase() === card.set.toLowerCase()) &&
      (!r.template || (world.template(card) ?? '').toLowerCase() === r.template.toLowerCase()) &&
      pieceMatches(p, r.filters, world)
  )
}

/** I punti di ogni componente che una riga `card score` sceglie, per id del pezzo */
export function cardPoints(
  rules: TableCardScore[],
  s: TableState,
  world: CardScoreWorld,
  players: number
): Map<string, CardPoints> {
  const out = new Map<string, CardPoints>()
  if (!rules.length) return out
  const cells = world.cells()
  const occ = occupants(s, cells)
  const byPos = new Map<string, TablePiece>()
  const cellOf = new Map<TablePiece, CardCell>()
  for (const [cell, p] of occ) {
    byPos.set(`${cell.grid}|${cell.seat}|${cell.r},${cell.c}`, p)
    cellOf.set(p, cell)
  }
  for (const p of s.pieces) {
    if (!isComponent(p)) continue
    const rule = ruleFor(p, rules, world)
    if (!rule) continue
    const where = placed(p, rule, world, players)
    if (!where.ok) continue
    const card = p.cards[p.cards.length - 1]
    const fields: Record<string, string> = {
      round: String(s.turn?.round ?? 0),
      players: String(players),
      seat: where.seat === null ? '' : String(where.seat + 1)
    }
    const cardField = (name: string): string => fieldValue(world.field(card, name))
    for (const m of rule.formula.matchAll(/\{card\.([^{}]+)\}/g))
      fields[`card.${m[1]}`] = cardField(m[1].trim())
    const ctx: TermContext = {
      groups: groupsOf(s, p, cellOf.get(p), byPos, rule),
      value: (v) => v.replace(/\{card\.([^{}]+)\}/g, (_, n: string) => cardField(n.trim())),
      fields
    }
    const errors: string[] = []
    const text = tableTerms(
      rule.formula.replace(/^\s*=/, ''),
      s,
      world,
      where.seat ?? 0,
      errors,
      ctx
    )
    const r = evaluateFormula(`=${text}`, fields)
    const n = Number(r.value)
    const err = r.error ?? (errors.length ? errors.join(', ') : undefined)
    out.set(p.id, {
      label: rule.label,
      value: Number.isFinite(n) ? n : 0,
      seat: where.seat,
      ...(err || (r.value !== '' && !Number.isFinite(n)) ? { error: err ?? r.value } : {})
    })
  }
  return out
}

/** Le somme per riga e per giocatore dei punti dei componenti */
export function cardTotals(
  points: Map<string, CardPoints>,
  rules: TableCardScore[],
  players: number
): Map<string, number[]> {
  const out = new Map<string, number[]>()
  for (const r of rules) if (!out.has(r.label)) out.set(r.label, Array(players).fill(0))
  for (const pt of points.values())
    if (pt.seat !== null && pt.seat < players) out.get(pt.label)![pt.seat] += pt.value
  return out
}

/** Dove sta ogni componente nelle griglie: per i gruppi (line, row…) fuori dai punti dei componenti */
export interface CellIndex {
  byPos: Map<string, TablePiece>
  cellOf: Map<TablePiece, CardCell>
}

/** Le caselle occupate del tavolo in quello stato */
export function cellIndex(s: TableState, world: CardScoreWorld): CellIndex {
  const byPos = new Map<string, TablePiece>()
  const cellOf = new Map<TablePiece, CardCell>()
  for (const [cell, p] of occupants(s, world.cells())) {
    byPos.set(`${cell.grid}|${cell.seat}|${cell.r},${cell.c}`, p)
    cellOf.set(p, cell)
  }
  return { byPos, cellOf }
}

/** I componenti che occupano le caselle di una griglia (del posto o comune) */
export function gridLines(
  s: TableState,
  world: CardScoreWorld,
  grid: string,
  seat: number | null
): TablePiece[][] {
  const all = world.cells().filter((c) => c.grid.toLowerCase() === grid.toLowerCase())
  const own = all.filter((c) => c.seat === seat)
  const cells = own.length ? own : all.filter((c) => c.seat === null)
  if (!cells.length) return []
  const occ = occupants(s, cells)
  const rows = new Map<number, TablePiece[]>()
  const cols = new Map<number, TablePiece[]>()
  for (const c of [...cells].sort((a, b) => a.r - b.r || a.c - b.c)) {
    const p = occ.get(c)
    if (!p) continue
    rows.set(c.r, [...(rows.get(c.r) ?? []), p])
    cols.set(c.c, [...(cols.get(c.c) ?? []), p])
  }
  return [...rows.values(), ...cols.values()]
}

/**
 * Una formula calcolata su un componente, come nei punti dei componenti: i gruppi intorno a lui
 * (line, row, on…, o quelli dati), `{card.<campo>}` del componente e `{piece.<campo>}` di un altro
 * pezzo (quello che si sta spostando); NaN se non si calcola
 */
export function componentValue(
  formula: string,
  s: TableState,
  world: CardScoreWorld,
  p: TablePiece,
  seat: number,
  opts: {
    players: number
    index?: CellIndex
    groups?: Record<string, TablePiece[]>
    other?: TableCard
    fields?: Record<string, string>
  }
): number {
  const index = opts.index ?? cellIndex(s, world)
  const card = p.cards[p.cards.length - 1]
  const fieldOf = (c: TableCard | undefined, name: string): string =>
    c ? fieldValue(world.field(c, name.trim())) : ''
  const fields: Record<string, string> = {
    round: String(s.turn?.round ?? 0),
    players: String(opts.players),
    seat: String(seat + 1),
    ...opts.fields
  }
  for (const m of formula.matchAll(/\{(card|piece)\.([^{}]+)\}/g))
    fields[`${m[1]}.${m[2]}`] = fieldOf(m[1] === 'card' ? card : opts.other, m[2])
  const rule: TableCardScore = { label: '', filters: {}, formula }
  const groups = opts.groups ?? groupsOf(s, p, index.cellOf.get(p), index.byPos, rule)
  const ctx: TermContext = {
    groups,
    value: (v) =>
      v.replace(/\{(card|piece)\.([^{}]+)\}/g, (_, k: string, n: string) =>
        fieldOf(k === 'card' ? card : opts.other, n)
      ),
    fields
  }
  const errors: string[] = []
  const text = tableTerms(formula.replace(/^\s*=/, ''), s, world, seat, errors, ctx)
  if (errors.length) return NaN
  const r = evaluateFormula(`=${text}`, fields)
  if (r.error) return NaN
  const n = Number(r.value)
  return Number.isFinite(n) ? n : NaN
}
