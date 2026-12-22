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
// I calcoli (`calc nome = formula`) usano le stesse formule ma non sono punteggi: non entrano nel
// foglio né nei totali, e le automazioni li leggono con {calc.nome} e `if calc nome`.
// Un intervallo di posti numerati, `p[@pos+1..@meta]`, vale come tutti i posti p1, p2… fra i due
// numeri (quelli che non ci sono si saltano; se l'inizio supera la fine non c'è nessun posto).

import { evaluateFormula } from './model/formula'
import type { AutoBox, AutoPlace } from './tableAuto'
import type { TableCard, TablePiece, TableState } from './table'

/** Un calcolo del tavolo: `calc nome = formula`, per giocatore, fuori dal foglio dei punteggi */
export interface TableCalc {
  name: string
  /** La formula, senza il segno = davanti */
  formula: string
}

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
  seat: number,
  ctx?: TermContext
): TablePiece[] | null {
  const name = ref.replace(/^@/, '')
  const lower = name.toLowerCase()
  const group = ctx?.groups[lower]
  if (group) return group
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
 * I punti di un componente (righe `card score`): i gruppi di carte intorno a lui (`line`, `row`,
 * `on`…), che nei termini valgono come posti, e i suoi campi (`{card.<campo>}`) nei filtri
 */
export interface TermContext {
  /** Nome del gruppo in minuscolo (anche `row+self`) → i pezzi, in ordine */
  groups: Record<string, TablePiece[]>
  /** Sostituisce i campi del componente in un valore di un filtro */
  value(v: string): string
  /** I valori letti con `gruppo[n].campo`, da mettere tra i campi della formula */
  fields: Record<string, string>
}

/** Il valore di un campo da usare in una formula: i numeri scritti con le icone ({pt:2}) diventano numeri */
export const fieldValue = (v: string | undefined): string => {
  const text = (v ?? '').trim()
  if (text === '' || Number.isFinite(Number(text.replace(',', '.')))) return text
  return /[{}]/.test(text) && /\d/.test(text) ? String(toNumber(text)) : text
}

/** Il campo di un pezzo: della carta in cima */
const topField = (p: TablePiece, column: string, world: ScoreWorld): string | undefined => {
  const c = p.cards[p.cards.length - 1]
  return c ? world.field(c, column) : undefined
}

/** Un estremo di un intervallo di posti: un numero, @segnalino o un calcolo con questi */
function rangeEnd(
  src: string,
  s: TableState,
  world: ScoreWorld,
  seat: number,
  errors: string[],
  fields: Record<string, string> = {}
): number | null {
  const text = src.replace(/@([\p{L}\p{N}_-]+)/gu, (all, name: string) => {
    const v = pieceValue(s, world, name, seat)
    if (v === null) errors.push(all)
    return String(v ?? 0)
  })
  const r = evaluateFormula(`=${text}`, fields)
  const n = Number(r.value)
  if (r.error || !Number.isFinite(n) || !text.trim()) {
    errors.push(src.trim() || '..')
    return null
  }
  return Math.round(n)
}

/** I pezzi dei posti `nome1`…`nomeN` fra i due estremi; quelli che non ci sono si saltano */
function rangePieces(
  s: TableState,
  world: ScoreWorld,
  name: string,
  from: string,
  to: string,
  seat: number,
  errors: string[],
  fields?: Record<string, string>
): TablePiece[] | null {
  const a = rangeEnd(from, s, world, seat, errors, fields)
  const b = rangeEnd(to, s, world, seat, errors, fields)
  if (a === null || b === null) return null
  const out: TablePiece[] = []
  const seen = new Set<string>()
  // al massimo 500 posti, per non fermare il tavolo con un estremo sbagliato
  for (let i = a; i <= b && i <= a + 500; i++) {
    for (const p of piecesIn(s, world, `${name}${i}`, seat) ?? [])
      if (!seen.has(p.id)) {
        seen.add(p.id)
        out.push(p)
      }
  }
  return out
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
  errors: string[],
  ctx?: TermContext,
  /** I campi che gli estremi degli intervalli possono usare: `p[@pos + 1..{meta}]` */
  fields?: Record<string, string>
): string {
  const NAME = '[\\p{L}\\p{N}_-]+'
  const PLACE = `@?${NAME}(?:\\+self)?`
  let out = formula
  // gruppo[n].campo: il campo dell'n-esimo componente del gruppo (vuoto se non c'è)
  if (ctx) {
    let k = 0
    out = out.replace(
      new RegExp(`\\b(${NAME}(?:\\+self)?)\\[\\s*(\\d+)\\s*\\]\\.(${NAME})`, 'gu'),
      (all, g: string, n: string, col: string) => {
        const group = ctx.groups[g.toLowerCase()]
        if (!group) {
          errors.push(all)
          return '0'
        }
        const p = group[Number(n) - 1]
        const key = `__item${k++}`
        ctx.fields[key] = p ? fieldValue(topField(p, col, world)) : ''
        return `{${key}}`
      }
    )
  }
  // p[a..b]: un intervallo di posti numerati, con numeri, segnalini (@pos) e calcoli semplici
  const RANGE = `${NAME}\\[[^\\[\\]]*\\.\\.[^\\[\\]]*\\]`
  const fn = new RegExp(
    `\\b(COUNT|SUM|DISTINCT)\\(\\s*(${RANGE}|${PLACE})(?:\\.(${NAME}))?([^()]*)\\)`,
    'giu'
  )
  out = out.replace(fn, (all, f: string, place: string, col: string | undefined, rest) => {
    const args = splitArgs(rest).filter(Boolean)
    const filters: Filter[] = []
    for (const a of args) {
      const m = /^([\p{L}\p{N}_ -]+?)\s*=\s*(.+)$/u.exec(a)
      if (!m) {
        errors.push(all)
        return '0'
      }
      const raw = unquote(m[2].trim())
      filters.push({ key: m[1].trim().toLowerCase(), value: ctx ? ctx.value(raw) : raw })
    }
    const range = /^([\p{L}\p{N}_-]+)\[(.*)\.\.(.*)\]$/su.exec(place)
    const pieces = range
      ? rangePieces(s, world, range[1], range[2], range[3], seat, errors, fields)
      : piecesIn(s, world, place, seat, ctx)
    if (!pieces) {
      errors.push(place)
      return '0'
    }
    const kind = f.toUpperCase()
    const isSum = kind === 'SUM'
    if ((isSum || kind === 'DISTINCT') && !col) {
      errors.push(all)
      return '0'
    }
    if (kind === 'DISTINCT') {
      const seen = new Set<string>()
      for (const p of pieces)
        for (const c of units(p, filters, world)) {
          const v = (world.field(c, col!) ?? '').trim().toLowerCase()
          if (v) seen.add(v)
        }
      return String(seen.size)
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
  // @nome fuori dai testi tra virgolette (e fuori dai campi {…})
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

/**
 * Il foglio dei punteggi: ogni riga per ogni giocatore e i totali. `cards` sono le somme dei punti
 * dei componenti (righe `card score`) per riga: una riga con quel nome le prende (anche se era
 * manuale), le altre si aggiungono in fondo
 */
export function scoreSheet(
  scores: TableScore[],
  s: TableState,
  world: ScoreWorld,
  players: number,
  cards?: Map<string, number[]>
): ScoreSheet {
  const known = new Set(scores.map((sc) => sc.label))
  const list: TableScore[] = [
    ...scores,
    ...[...(cards?.keys() ?? [])].filter((l) => !known.has(l)).map((label) => ({ label }))
  ]
  const rows: ScoreRow[] = list.map((sc) => ({
    label: sc.label,
    manual: !!sc.manual && !cards?.has(sc.label),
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
    list.forEach((sc, k) => {
      let v: number | null
      const sum = cards?.get(sc.label)
      if (sum) v = Math.round((sum[seat] ?? 0) * 1000) / 1000
      else if (sc.manual || !sc.formula) {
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

/**
 * I valori dei calcoli per un giocatore (null = nessun giocatore, come in `round.end`: i posti
 * personali valgono 0), in ordine: ognuno può usare quelli prima, come `{nome}` o `{calc.nome}`.
 * Con `upTo` si ferma a quel calcolo. Gli errori (formule sbagliate, posti che non ci sono) vanno
 * in `errors`, col nome del calcolo
 */
export function calcValues(
  calcs: TableCalc[],
  s: TableState,
  world: ScoreWorld,
  seat: number | null,
  players: number,
  upTo?: string,
  errors?: string[],
  /**
   * I campi di un pezzo, per i calcoli fatti su di lui (il filtro `if=` di `pick`, le righe dopo):
   * `{card.<campo>}` e `{cell.grid|num|row|col}`, messi nel testo prima di tutto, così valgono
   * anche negli intervalli e nei filtri (`p[@pos + 1..{cell.num}]`, `merce={card.merce}`)
   */
  extra?: (name: string) => string | undefined
): Record<string, number> {
  const out: Record<string, number> = {}
  const fields: Record<string, string> = {
    round: String(s.turn?.round ?? 0),
    players: String(players),
    seat: seat === null ? '0' : String(seat + 1)
  }
  const want = upTo?.toLowerCase()
  for (const c of calcs) {
    const errs: string[] = []
    // -1: nessun giocatore, quindi niente aree né pezzi personali
    const formula = c.formula.replace(/\{((?:card|cell)\.[^{}]+)\}/giu, (_all, n: string) =>
      pieceField(n, extra)
    )
    const text = tableTerms(formula, s, world, seat ?? -1, errs, undefined, fields)
    const r = evaluateFormula(`=${text}`, fields)
    // un confronto (AND, >, …) dà vero o falso: valgono 1 e 0
    const bool = /^(true|false)$/i.exec(String(r.value).trim())?.[1].toLowerCase()
    const n = bool ? (bool === 'true' ? 1 : 0) : Number(r.value)
    const v = Number.isFinite(n) && r.value !== '' ? n : 0
    if (errors && (r.error || errs.length || !Number.isFinite(n)))
      errors.push(`${c.name}: ${r.error ?? (errs.length ? errs.join(', ') : r.value)}`)
    out[c.name.toLowerCase()] = v
    fields[c.name] = String(v)
    fields[`calc.${c.name}`] = String(v)
    if (want && c.name.toLowerCase() === want) break
  }
  return out
}

/**
 * Un campo del pezzo per i calcoli: quello dato, o senza un pezzo (come in `stella check`) 0, e un
 * testo vuoto per `cell.grid`
 */
function pieceField(name: string, extra?: (name: string) => string | undefined): string {
  const v = extra?.(name)
  if (v !== undefined) return v
  return name.trim().toLowerCase() === 'cell.grid' ? '' : '0'
}

/** Il valore di un calcolo per un giocatore; undefined se il calcolo non c'è */
export function calcValue(
  calcs: TableCalc[],
  name: string,
  s: TableState,
  world: ScoreWorld,
  seat: number | null,
  players: number,
  extra?: (name: string) => string | undefined
): number | undefined {
  const key = name.trim().toLowerCase()
  if (!calcs.some((c) => c.name.toLowerCase() === key)) return undefined
  return calcValues(calcs, s, world, seat, players, key, undefined, extra)[key]
}

/** La riga dello schema di un calcolo */
export const calcLine = (c: TableCalc): string => `calc ${c.name} = ${c.formula}`

/** Legge una riga `calc nome = formula`; null se non si capisce */
export function parseCalcLine(line: string): TableCalc | null {
  const m = /^calc\s+([\p{L}\p{N}_]+)\s*=\s*(.+)$/isu.exec(line.trim())
  if (!m) return null
  const formula = m[2].trim().replace(/^=\s*/, '')
  return formula ? { name: m[1], formula } : null
}
