// I punteggi del tavolo di gioco: righe `score "Etichetta" =formula` o `score "Etichetta" manual`.
// Una formula è una formula di Stella (IF, MAX, ROUND…) in cui si possono usare dei termini che
// leggono il tavolo, per ogni giocatore:
//   COUNT(posto[, filtri])        quanti pezzi (le carte di un mazzo una per una)
//   SUM(posto.colonna[, filtri])  la somma di una colonna del foglio delle carte nel posto
//   @nome                         il numero di un segnalino (o la faccia di un dado)
// Il posto è `area` (le aree del giocatore), `hand` (le sue aree nascoste), `common` (le aree
// comuni), `table` (tutto il tavolo) o il nome di una griglia, zona o pezzo dello schema (prima
// quello del giocatore, poi quello comune). I filtri: tag=, set=, face=up|down, shape=, color=, e
// colonna=valore per le colonne del foglio. {round}, {players}, {seat} e le righe sopra ({Etichetta})
// si usano come campi.
// Le righe manuali le scrive chi gioca (azione `score`); il totale è la somma delle righe.

import { evaluateFormula } from './model/formula'
import type { AutoBox, AutoPlace } from './tableAuto'
import type { TableCard, TablePiece, TableState } from './table'

export interface TableScore {
  label: string
  /** La formula, col segno = davanti; manca nelle righe manuali */
  formula?: string
  manual?: boolean
}

/** Quello che i punteggi chiedono al tavolo disegnato */
export interface ScoreWorld {
  place(ref: string, seat: number | null): AutoPlace | null
  /** Le aree di un giocatore (null = le aree comuni), come sono adesso */
  areas(seat: number | null): AutoBox[]
  /** Il valore di una colonna del foglio per una carta; undefined se il set non ce l'ha */
  field(card: TableCard, column: string): string | undefined
  /** I tag della carta (quelli di Tabletop Simulator del template) */
  tags(card: TableCard): string[]
}

export interface ScoreRow {
  label: string
  manual: boolean
  /** Un valore per giocatore; null = riga manuale non ancora scritta */
  values: (number | null)[]
  /** L'errore della formula, se c'è (lo stesso per tutti i giocatori, di solito) */
  error?: string
}

export interface ScoreSheet {
  rows: ScoreRow[]
  totals: number[]
}

/** La chiave di un valore manuale nello stato: `<etichetta>:<posto>` */
export const scoreKey = (label: string, seat: number): string => `${label}:${seat}`

const inBox = (p: TablePiece, b: AutoBox): boolean =>
  !p.zone && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h

/** I pezzi di un posto, per un giocatore */
function piecesIn(
  s: TableState,
  world: ScoreWorld,
  ref: string,
  seat: number
): TablePiece[] | null {
  const name = ref.replace(/^@/, '')
  const lower = name.toLowerCase()
  if (lower === 'table') return s.pieces.filter((p) => !p.zone)
  if (lower === 'hand') return s.pieces.filter((p) => p.zone?.startsWith(`hand:${seat}:`))
  if (lower === 'area' || lower === 'common') {
    const boxes = world.areas(lower === 'area' ? seat : null)
    return s.pieces.filter((p) => boxes.some((b) => inBox(p, b)))
  }
  const place = world.place(name, seat)
  if (!place) return null
  if (place.kind === 'cells') return s.pieces.filter((p) => place.cells.some((c) => inBox(p, c)))
  if (place.kind === 'zone') return s.pieces.filter((p) => inBox(p, place.box))
  return s.pieces.filter((p) => p.name === place.name)
}

/**
 * Quanti pezzi passano i filtri in un posto (le carte di un mazzo una per una, i pezzi di una
 * riserva), per `if count`: come COUNT(…) dei punteggi, senza segnalini, dadi, note e sacchetti.
 * null = posto sconosciuto
 */
export function countPieces(
  s: TableState,
  world: ScoreWorld,
  ref: string,
  seat: number | null,
  filters: Record<string, string>
): number | null {
  const lower = ref.replace(/^@/, '').toLowerCase()
  if (seat === null && (lower === 'area' || lower === 'hand')) return 0
  const pieces = piecesIn(s, world, ref, seat ?? 0)
  if (!pieces) return null
  const list = Object.entries(filters).map(([key, value]) => ({ key: key.toLowerCase(), value }))
  return pieces
    .filter((p) => !['counter', 'die', 'note', 'bag'].includes(p.kind))
    .reduce((n, p) => n + units(p, list, world).length, 0)
}

/** Forma e colore di un pezzo generico (`@cube:red`), vuoto per le carte del progetto */
function generic(card: TableCard): { shape: string; color: string } | null {
  if (!card.set.startsWith('@')) return null
  const [shape, color = ''] = card.set.slice(1).split(':')
  return { shape: shape.toLowerCase(), color: color.toLowerCase() }
}

type Filter = { key: string; value: string }

/** Le unità di un pezzo che passano i filtri: una per carta (mazzi), il numero per le riserve */
function units(p: TablePiece, filters: Filter[], world: ScoreWorld): TableCard[] {
  const faceOk = filters.every(
    (f) => f.key !== 'face' || (f.value === 'up' ? p.faceUp : f.value === 'down' ? !p.faceUp : true)
  )
  if (!faceOk) return []
  const cards =
    p.kind === 'supply'
      ? Array.from({ length: p.count ?? 0 }, () => p.cards[0])
      : p.kind === 'die' || p.kind === 'counter' || p.kind === 'note'
        ? p.cards.slice(0, 1)
        : p.cards
  return cards.filter((c) =>
    filters.every((f) => {
      const g = generic(c)
      const v = f.value.toLowerCase()
      switch (f.key) {
        case 'face':
          return true
        case 'set':
          return c.set.toLowerCase() === v
        case 'shape':
          return g?.shape === v
        case 'color':
        case 'colour':
          return g?.color === v
        case 'tag':
          return g ? g.shape === v : world.tags(c).some((t) => t.toLowerCase() === v)
        default:
          return (world.field(c, f.key) ?? '').trim().toLowerCase() === v
      }
    })
  )
}

/**
 * Un pezzo passa i filtri (tag=, set=, face=, shape=, color=, colonna=valore)? Per un mazzo basta
 * una carta che li passi
 */
export function pieceMatches(
  p: TablePiece,
  filters: Record<string, string>,
  world: Pick<ScoreWorld, 'field' | 'tags'>
): boolean {
  const list = Object.entries(filters).map(([key, value]) => ({ key: key.toLowerCase(), value }))
  if (!list.length) return true
  // una riserva vuota conta come una sua unità, per i filtri
  const q = p.kind === 'supply' && !p.count ? { ...p, count: 1 } : p
  return units(q, list, world as ScoreWorld).length > 0
}

/** Gli argomenti di COUNT(…)/SUM(…): separati da , o ;, i testi tra virgolette restano interi */
function splitArgs(src: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (const ch of src) {
    if (ch === '"') q = !q
    if (!q && (ch === ',' || ch === ';')) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  out.push(cur.trim())
  return out
}

const unquote = (s: string): string => s.replace(/^"(.*)"$/, '$1')

/**
 * Il numero di una cella. Se la cella non è un numero (testo con icone, come `{pt:2}` o `3 punti`)
 * vale il primo numero che contiene; senza numeri vale 0.
 */
export const toNumber = (v: string | undefined): number => {
  const text = (v ?? '').trim()
  const n = Number(text.replace(',', '.'))
  if (Number.isFinite(n)) return n
  const m = /-?\d+(?:[.,]\d+)?/.exec(text)
  return m ? Number(m[0].replace(',', '.')) : 0
}

/** Il numero di un segnalino o di un dado con quel nome, prima quello del giocatore */
function pieceValue(s: TableState, world: ScoreWorld, ref: string, seat: number): number | null {
  const place = world.place(ref, seat)
  const name = place?.kind === 'piece' ? place.name : ref
  const p =
    s.pieces.find((q) => q.name === `${name}#${seat}`) ?? s.pieces.find((q) => q.name === name)
  if (!p) return null
  if (p.kind === 'die') return toNumber(String(p.cards[p.value ?? 0]?.row ?? 0))
  return p.value ?? 0
}

/**
 * Sostituisce i termini del tavolo con i numeri del giocatore; gli errori (posti che non ci sono)
 * vanno in `errors`
 */
export function tableTerms(
  formula: string,
  s: TableState,
  world: ScoreWorld,
  seat: number,
  errors: string[]
): string {
  const NAME = '[\\p{L}\\p{N}_-]+'
  const fn = new RegExp(`\\b(COUNT|SUM)\\(\\s*(@?${NAME})(?:\\.(${NAME}))?([^()]*)\\)`, 'giu')
  let out = formula.replace(fn, (all, f: string, place: string, col: string | undefined, rest) => {
    const args = splitArgs(rest).filter(Boolean)
    const filters: Filter[] = []
    for (const a of args) {
      const m = /^([\p{L}\p{N}_ -]+?)\s*=\s*(.+)$/u.exec(a)
      if (!m) {
        errors.push(all)
        return '0'
      }
      filters.push({ key: m[1].trim().toLowerCase(), value: unquote(m[2].trim()) })
    }
    const pieces = piecesIn(s, world, place, seat)
    if (!pieces) {
      errors.push(place)
      return '0'
    }
    const isSum = f.toUpperCase() === 'SUM'
    if (isSum && !col) {
      errors.push(all)
      return '0'
    }
    let n = 0
    for (const p of pieces) {
      const cards = units(p, filters, world)
      if (!isSum) n += cards.length
      else if (col!.toLowerCase() === 'value' && (p.kind === 'counter' || p.kind === 'die'))
        n += p.kind === 'die' ? (p.cards[p.value ?? 0]?.row ?? 0) : (p.value ?? 0)
      else for (const c of cards) n += toNumber(world.field(c, col!))
    }
    return String(n)
  })
  // @nome fuori dai testi tra virgolette
  out = out.replace(
    new RegExp(`"(?:[^"\\\\]|\\\\.)*"|@(${NAME})`, 'gu'),
    (all, name: string | undefined) => {
      if (!name) return all
      const v = pieceValue(s, world, name, seat)
      if (v === null) {
        errors.push(`@${name}`)
        return '0'
      }
      return String(v)
    }
  )
  return out
}

/** Il foglio dei punteggi: ogni riga per ogni giocatore e i totali */
export function scoreSheet(
  scores: TableScore[],
  s: TableState,
  world: ScoreWorld,
  players: number
): ScoreSheet {
  const rows: ScoreRow[] = scores.map((sc) => ({
    label: sc.label,
    manual: !!sc.manual,
    values: []
  }))
  const totals: number[] = []
  for (let seat = 0; seat < players; seat++) {
    const fields: Record<string, string> = {
      round: String(s.turn?.round ?? 0),
      players: String(players),
      seat: String(seat + 1)
    }
    let total = 0
    scores.forEach((sc, k) => {
      let v: number | null
      if (sc.manual || !sc.formula) {
        const m = s.scores?.[scoreKey(sc.label, seat)]
        v = m === undefined ? null : m
      } else {
        const errors: string[] = []
        const text = tableTerms(sc.formula.replace(/^\s*=/, ''), s, world, seat, errors)
        const r = evaluateFormula(`=${text}`, fields)
        const n = Number(r.value)
        v = Number.isFinite(n) ? n : 0
        const err = r.error ?? (errors.length ? errors.join(', ') : undefined)
        if (err || (r.value !== '' && !Number.isFinite(n))) rows[k].error = err ?? r.value
      }
      rows[k].values.push(v)
      fields[sc.label] = String(v ?? 0)
      total += v ?? 0
    })
    totals.push(Math.round(total * 1000) / 1000)
  }
  return { rows, totals }
}

/** Le righe dello schema (`score …`), per riscriverle */
export function scoreLine(sc: TableScore): string {
  const label = `"${sc.label.replace(/(["\\])/g, '\\$1')}"`
  return `score ${label} ${sc.manual || !sc.formula ? 'manual' : sc.formula}`
}

/** Legge una riga `score "Etichetta" =formula|manual`; null se non si capisce */
export function parseScoreLine(line: string): TableScore | null {
  const m = /^score\s+"((?:[^"\\]|\\.)*)"\s*(.*)$/i.exec(line.trim())
  if (!m) return null
  const label = m[1].replace(/\\(["\\])/g, '$1').trim()
  const rest = m[2].trim()
  if (!label) return null
  if (/^manual$/i.test(rest)) return { label, manual: true }
  if (!rest.startsWith('=') || rest.length < 2) return null
  return { label, formula: rest }
}
