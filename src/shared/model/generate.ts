import { AMOUNT } from './copies'
import type { Sheet } from '../project'
import { evaluateFormula, truthy } from './formula'

// Generatore di carte: da alcuni insiemi di valori crea le righe di un set con tutte le
// combinazioni. Ogni colonna sceglie `pick` valori dal suo insieme (con o senza ripetizioni,
// con o senza ordine) e li scrive uniti nella stessa cella; le colonne si combinano tra loro
// in tutti i modi possibili. A caso, invece, si generano quante carte si vuole estraendo i valori:
// un insieme può riempire più colonne, una estrazione per colonna. In sequenza i valori si
// ripetono nell'ordine scritto, una carta dopo l'altra, con o senza mescolarli. Vedi
// docs/specifica.md, 8.3.

export interface GeneratorColumn {
  /** Intestazione della colonna del foglio */
  column: string
  values: string[]
  /** Quanti valori dell'insieme vanno nella stessa cella */
  pick: number
  /** Lo stesso valore può comparire più volte nella cella */
  repeat: boolean
  /** L'ordine conta: A B e B A sono carte diverse */
  ordered: boolean
  /** Ogni valore si scrive come {valore}, cioè come icona o variabile */
  icons: boolean
  /** Tra un valore e l'altro nella stessa cella */
  separator: string
  /**
   * Quante volte può comparire ogni valore nella cella; senza limite: da 0 a pick (o 1). A caso
   * contano le presenze in tutte le colonne dell'insieme.
   */
  limits?: Record<string, ValueLimit>
  /** A caso: altre colonne riempite dallo stesso insieme, ognuna con la sua estrazione */
  more?: string[]
  /** A caso: quanto spesso esce ogni valore rispetto agli altri (oro*3: tre volte più spesso) */
  weights?: Record<string, number>
  /** In sequenza: i valori nell'ordine scritto, con i doppi e le quantità (oro*3) già ripetuti */
  sequence?: string[]
}

export interface ValueLimit {
  min?: number
  max?: number
}

export interface GeneratorSpec {
  columns: GeneratorColumn[]
  /** Formula: la carta resta se il risultato è vero (vuoto = tutte) */
  filter: string
  /** Copie di ogni carta (colonna amount) */
  copies: number
  /** Carte a caso invece di tutte le combinazioni */
  random?: RandomOptions
  /** Valori in sequenza invece di tutte le combinazioni */
  sequence?: SequenceOptions
  /**
   * Tutte le combinazioni: quante carte in tutto. Finite le combinazioni si ricomincia dalla
   * prima, finché le carte non sono tante così (vuoto = un giro solo)
   */
  repeatTo?: number
  /** Tutte le combinazioni: quanti giri, se non c'è repeatTo (vuoto = uno) */
  rounds?: number
  /** Nel filtro 2,5 è un numero: vedi model/numberFormat.ts */
  decimalComma?: boolean
}

export interface RandomOptions {
  /** Quante carte */
  count: number
  /** Lo stesso seme dà le stesse carte */
  seed: number
  /** Niente carte uguali */
  unique: boolean
}

/**
 * Come si mescola la sequenza: "none" la ripete com'è; "block" mescola ogni giro; "distinct"
 * mescola ogni giro con un ordine non ancora usato, finché ce ne sono; "all" mescola tutti i
 * valori di tutti i giri insieme, come un mazzo.
 */
export type SequenceShuffle = 'none' | 'block' | 'distinct' | 'all'

export interface SequenceOptions {
  /** Quante carte */
  count: number
  shuffle: SequenceShuffle
  /** Lo stesso seme dà le stesse carte */
  seed: number
}

/** Oltre questo numero di carte il generatore si ferma */
export const MAX_GENERATED = 5000

export function emptyColumn(column = ''): GeneratorColumn {
  return { column, values: [], pick: 1, repeat: false, ordered: false, icons: true, separator: '' }
}

/** Scelte di `k` valori: combinazioni o disposizioni, con o senza ripetizioni e limiti */
export function choices(
  values: string[],
  k: number,
  repeat: boolean,
  ordered: boolean,
  limits: Record<string, ValueLimit> = {}
): string[][] {
  const out: string[][] = []
  if (k <= 0) return [[]]
  const max = values.map((v) => {
    const m = limits[v]?.max ?? k
    return Math.max(0, repeat ? m : Math.min(1, m))
  })
  const min = values.map((v) => Math.max(0, limits[v]?.min ?? 0))
  const count = values.map(() => 0)
  // quante presenze obbligatorie mancano ancora: se superano i posti liberi si torna indietro
  const needed = (): number => min.reduce((n, m, i) => n + Math.max(0, m - count[i]), 0)
  const walk = (from: number, acc: string[]): void => {
    if (out.length > MAX_GENERATED) return
    if (needed() > k - acc.length) return
    if (acc.length === k) {
      out.push(acc)
      return
    }
    for (let i = ordered ? 0 : from; i < values.length; i++) {
      if (count[i] >= max[i]) continue
      count[i]++
      walk(i, [...acc, values[i]])
      count[i]--
    }
  }
  walk(0, [])
  return out
}

const hasLimits = (limits?: Record<string, ValueLimit>): boolean =>
  !!limits && Object.values(limits).some((l) => l.min !== undefined || l.max !== undefined)

/** Quante scelte ci sono; con i limiti si contano elencandole */
export function countChoices(
  n: number,
  k: number,
  repeat: boolean,
  ordered: boolean,
  values?: string[],
  limits?: Record<string, ValueLimit>
): number {
  if (values && hasLimits(limits)) return choices(values, k, repeat, ordered, limits).length
  if (k <= 0) return 1
  if (!repeat && k > n) return 0
  if (ordered) {
    if (repeat) return n ** k
    let p = 1
    for (let i = 0; i < k; i++) p *= n - i
    return p
  }
  // combinazioni: C(n, k), con ripetizioni C(n + k - 1, k)
  const top = repeat ? n + k - 1 : n
  let c = 1
  for (let i = 1; i <= k; i++) c = (c * (top - k + i)) / i
  return Math.round(c)
}

/**
 * Valori distinti di un elenco scritto a mano: uno per riga o separati da virgole. "1-5" o
 * "1..5" sono tutti i numeri dell'intervallo.
 */
export function parseValues(text: string): string[] {
  const out: string[] = []
  for (const raw of text.split(/[\n,;]/)) {
    const v = raw.trim()
    const range = v.match(/^(-?\d+)\s*(?:-|\.\.)\s*(-?\d+)$/)
    if (range) {
      const [a, b] = [Number(range[1]), Number(range[2])]
      const step = a <= b ? 1 : -1
      for (let n = a; out.length < MAX_GENERATED; n += step) {
        out.push(String(n))
        if (n === b) break
      }
    } else if (v) out.push(v)
  }
  return [...new Set(out)]
}

export interface ParsedValues {
  /** Valori distinti, nell'ordine in cui compaiono */
  values: string[]
  /** Quantità scritte con *N (oro*3), solo per i valori che ne hanno una diversa da 1 */
  weights: Record<string, number>
  /** Tutti i valori nell'ordine scritto, con i doppi e le quantità ripetute */
  sequence: string[]
}

/**
 * Come parseValues, ma con le quantità: "oro*3" vale oro tre volte (in sequenza tre presenze
 * nel giro, a caso tre volte più probabile), "1-3*2" vale ogni numero due volte. In sequenza
 * contano anche i doppi: "a, a, b" sono due a e una b.
 */
export function parseWeighted(text: string): ParsedValues {
  const sequence: string[] = []
  const weights: Record<string, number> = {}
  for (const raw of text.split(/[\n,;]/)) {
    const m = raw.trim().match(/^(.*?)\s*\*\s*(\d+)$/)
    const body = m && m[1] ? m[1] : raw
    const n = m && m[1] ? Math.min(100, Number(m[2])) : 1
    for (const v of parseValues(body)) {
      for (let k = 0; k < n && sequence.length < MAX_GENERATED; k++) sequence.push(v)
      weights[v] = (weights[v] ?? 0) + n
    }
  }
  const values = [...new Set(sequence)]
  for (const v of Object.keys(weights)) if (weights[v] === 1) delete weights[v]
  return { values, weights, sequence }
}

/**
 * Valore `""` nell'elenco: la cella prende uno spazio, cioè «Vuoto», che svuota il valore del
 * template (vedi EMPTY_OPTION in template.ts)
 */
export const EMPTY_VALUE = '""'

/** I numeri restano numeri anche con "come icona": {3} non è un'icona */
const cell = (c: GeneratorColumn, pick: string[]): string =>
  pick.length === 1 && pick[0] === EMPTY_VALUE
    ? ' '
    : pick
        .map((v) => (c.icons && !/^\{.*\}$/.test(v) && !/^-?\d+([.,]\d+)?$/.test(v) ? `{${v}}` : v))
        .join(c.separator)

export interface GeneratedCards {
  headers: string[]
  rows: string[][]
  /** Carte prima del filtro */
  total: number
  /** Il risultato supera MAX_GENERATED: le righe sono troncate */
  truncated: boolean
  /** Errore della formula del filtro, se c'è */
  filterError?: string
  /** A caso: i limiti per valore non si possono rispettare */
  impossible?: boolean
  /** Tutte le combinazioni: le carte di un giro, dopo il filtro */
  round?: number
}

/**
 * Righe del generatore. Nel filtro ogni colonna vale il testo della sua cella; in più
 * {colonna_1}, {colonna_2}... sono i singoli valori scelti, senza graffe.
 */
export function generateCards(spec: GeneratorSpec): GeneratedCards {
  if (spec.sequence) return generateSequence(spec, spec.sequence)
  if (spec.random) return generateRandom(spec, spec.random)
  const cols = spec.columns.filter((c) => c.column.trim() && c.values.length)
  const total = cols.reduce(
    (n, c) => n * countChoices(c.values.length, c.pick, c.repeat, c.ordered, c.values, c.limits),
    cols.length ? 1 : 0
  )
  // più insiemi sulla stessa colonna finiscono nella stessa cella, separati da uno spazio
  const names = [...new Set(cols.map((c) => c.column.trim()))]
  const headers = [...names, 'amount']
  const rows: string[][] = []
  let filterError: string | undefined
  const lists = cols.map((c) => choices(c.values, c.pick, c.repeat, c.ordered, c.limits))
  const filter = spec.filter.trim()
  const walk = (i: number, picked: string[][]): boolean => {
    if (rows.length >= MAX_GENERATED) return false
    if (i === cols.length) {
      const cells = cols.map((c, j) => cell(c, picked[j]))
      const values = names.map((name) =>
        cells.filter((_, j) => cols[j].column.trim() === name).join(' ')
      )
      if (filter) {
        const fields: Record<string, string> = {}
        names.forEach((name, j) => (fields[name] = values[j]))
        cols.forEach((c, j) =>
          picked[j].forEach((v, n) => (fields[`${c.column.trim()}_${n + 1}`] ??= v))
        )
        const r = evaluateFormula(filter.startsWith('=') ? filter : `=${filter}`, fields, {
          decimalComma: spec.decimalComma
        })
        if (r.error) {
          filterError ??= r.error
          return true
        }
        if (!truthy(r.value)) return true
      }
      rows.push([...values, copiesOf(spec)])
      return true
    }
    for (const p of lists[i]) if (!walk(i + 1, [...picked, p])) return false
    return true
  }
  if (cols.length) walk(0, [])
  // più giri: le combinazioni ricominciano dalla prima, nello stesso ordine
  const round = rows.length
  const want = Math.min(MAX_GENERATED, Math.round(spec.repeatTo ?? round * (spec.rounds ?? 1)))
  for (let i = 0; round && rows.length < want; i++) rows.push([...rows[i % round]])
  return {
    headers,
    rows,
    total,
    truncated: rows.length >= MAX_GENERATED && total > MAX_GENERATED,
    round,
    ...(filterError ? { filterError } : {})
  }
}

const copiesOf = (spec: GeneratorSpec): string => String(Math.max(1, Math.round(spec.copies) || 1))

/** Le colonne che un insieme riempie: a caso anche quelle in più */
export function fieldsOf(c: GeneratorColumn, random = false): string[] {
  const all = [c.column, ...(random ? (c.more ?? []) : [])].map((x) => x.trim()).filter(Boolean)
  return [...new Set(all)]
}

/** Generatore pseudo-casuale con seme (mulberry32): da 0 incluso a 1 escluso */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Tentativi al massimo per ogni carta chiesta, prima di arrendersi al filtro */
const TRIES_PER_CARD = 200
const MAX_TRIES = 50000

/**
 * Estrae `n` valori di un insieme rispettando ripetizioni e limiti: a ogni estrazione si sceglie
 * tra i valori ancora ammessi, e quando i posti rimasti bastano appena per i minimi si sceglie
 * solo tra quelli sotto il minimo. Alla fine si mescolano, così i minimi non finiscono sempre
 * nelle ultime colonne.
 */
function draw(
  values: string[],
  n: number,
  repeat: boolean,
  limits: Record<string, ValueLimit>,
  rnd: () => number,
  weights: Record<string, number> = {}
): string[] | null {
  const max = values.map((v) => Math.max(0, Math.min(repeat ? n : 1, limits[v]?.max ?? n)))
  const min = values.map((v) => Math.max(0, limits[v]?.min ?? 0))
  const count = values.map(() => 0)
  const out: string[] = []
  for (let left = n; left > 0; left--) {
    const needed = min.reduce((s, m, i) => s + Math.max(0, m - count[i]), 0)
    const ok = values
      .map((_, i) => i)
      .filter((i) => count[i] < max[i] && (needed < left || count[i] < min[i]))
    if (!ok.length) return null
    const i = weightedPick(ok, (j) => weights[values[j]] ?? 1, rnd)
    count[i]++
    out.push(values[i])
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Uno degli indici, con probabilità proporzionale al suo peso */
function weightedPick(ok: number[], weight: (i: number) => number, rnd: () => number): number {
  const total = ok.reduce((s, i) => s + Math.max(0, weight(i)), 0)
  if (total <= 0) return ok[Math.floor(rnd() * ok.length)]
  let r = rnd() * total
  for (const i of ok) {
    r -= Math.max(0, weight(i))
    if (r < 0) return i
  }
  return ok[ok.length - 1]
}

/** I limiti dell'insieme si possono rispettare con `n` estrazioni? */
function feasible(
  values: string[],
  n: number,
  repeat: boolean,
  limits: Record<string, ValueLimit>
): boolean {
  let lo = 0
  let hi = 0
  for (const v of values) {
    const min = Math.max(0, limits[v]?.min ?? 0)
    const max = Math.max(0, Math.min(repeat ? n : 1, limits[v]?.max ?? n))
    if (min > max) return false
    lo += min
    hi += max
  }
  return lo <= n && n <= hi
}

/**
 * Carte a caso: per ogni carta ogni insieme estrae `pick` valori per ognuna delle sue colonne.
 * Con le ripetizioni è come tirare un dado per ogni valore; senza, come distribuire carte da un
 * mazzo: lo stesso valore non torna in nessuna colonna dell'insieme. I limiti contano le
 * presenze in tutte le colonne dell'insieme. Le carte che il filtro scarta (o già uscite, se
 * devono essere tutte diverse) si estraggono di nuovo, fino a un massimo di tentativi.
 */
function generateRandom(spec: GeneratorSpec, o: RandomOptions): GeneratedCards {
  const cols = spec.columns
    .map((c) => ({ c, fields: fieldsOf(c, true) }))
    .filter(({ c, fields }) => fields.length && c.values.length)
  const names = [...new Set(cols.flatMap(({ fields }) => fields))]
  const headers = [...names, 'amount']
  const count = Math.max(0, Math.min(MAX_GENERATED, Math.round(o.count) || 0))
  const empty = { headers, rows: [], total: count, truncated: false }
  if (!cols.length || !count) return empty
  const pick = (c: GeneratorColumn): number => Math.max(1, c.pick)
  if (
    cols.some(
      ({ c, fields }) => !feasible(c.values, pick(c) * fields.length, c.repeat, c.limits ?? {})
    )
  )
    return { ...empty, impossible: true }
  const rnd = seededRandom(o.seed)
  const filter = spec.filter.trim()
  const rows: string[][] = []
  const seen = new Set<string>()
  let filterError: string | undefined
  const tries = Math.min(MAX_TRIES, count * TRIES_PER_CARD)
  for (let t = 0; t < tries && rows.length < count; t++) {
    const cells = new Map<string, string[]>()
    const fields: Record<string, string> = {}
    let failed = false
    for (const { c, fields: targets } of cols) {
      const k = pick(c)
      const got = draw(c.values, k * targets.length, c.repeat, c.limits ?? {}, rnd, c.weights)
      if (!got) {
        failed = true
        break
      }
      targets.forEach((name, f) => {
        let mine = got.slice(f * k, f * k + k)
        // senza ordine i valori della cella seguono l'ordine dell'elenco: A B e B A sono uguali
        if (!c.ordered) mine = [...mine].sort((a, b) => c.values.indexOf(a) - c.values.indexOf(b))
        cells.set(name, [...(cells.get(name) ?? []), cell(c, mine)])
        mine.forEach((v, n) => (fields[`${name}_${n + 1}`] ??= v))
      })
    }
    if (failed) continue
    const values = names.map((name) => (cells.get(name) ?? []).join(' '))
    if (o.unique) {
      const key = values.join('\u0000')
      if (seen.has(key)) continue
      seen.add(key)
    }
    if (filter) {
      names.forEach((name, j) => (fields[name] = values[j]))
      const r = evaluateFormula(filter.startsWith('=') ? filter : `=${filter}`, fields, {
        decimalComma: spec.decimalComma
      })
      if (r.error) {
        filterError ??= r.error
        break
      }
      if (!truthy(r.value)) continue
    }
    rows.push([...values, copiesOf(spec)])
  }
  return { headers, rows, total: count, truncated: false, ...(filterError ? { filterError } : {}) }
}

/** Mescola sul posto (Fisher-Yates) */
function shuffle<T>(a: T[], rnd: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Ordini diversi di una sequenza con doppi: n! / (k1! k2! ...), fermandosi oltre `cap` */
export function countOrders(seq: string[], cap = 1e9): number {
  const counts = new Map<string, number>()
  let r = 1
  seq.forEach((v, i) => {
    const k = (counts.get(v) ?? 0) + 1
    counts.set(v, k)
    r = (r * (i + 1)) / k
    if (r > cap) r = cap
  })
  return Math.round(r)
}

/** Quante carte copre un giro di ogni insieme: la sequenza più lunga, in carte */
export function sequenceRound(columns: GeneratorColumn[]): number {
  return columns.reduce((n, c) => {
    const len = (c.sequence ?? c.values).length
    return c.column.trim() && len ? Math.max(n, Math.ceil(len / Math.max(1, c.pick))) : n
  }, 0)
}

/** I valori di un insieme in sequenza, quanti ne servono per `need` posti */
function sequenceStream(
  seq: string[],
  need: number,
  how: SequenceShuffle,
  rnd: () => number
): string[] {
  const out: string[] = []
  if (!seq.length) return out
  if (how === 'all') {
    while (out.length < need) out.push(...seq)
    return shuffle(out.slice(0, need), rnd)
  }
  const orders = how === 'distinct' ? countOrders(seq) : 0
  const used = new Set<string>()
  while (out.length < need) {
    let round = [...seq]
    if (how === 'block') shuffle(round, rnd)
    else if (how === 'distinct') {
      // un ordine non ancora usato; finiti tutti, si ricomincia da capo
      if (used.size >= orders) used.clear()
      for (let t = 0; t < 1000; t++) {
        round = shuffle([...seq], rnd)
        if (!used.has(round.join('\u0000'))) break
      }
      used.add(round.join('\u0000'))
    }
    out.push(...round)
  }
  return out.slice(0, need)
}

/**
 * Carte in sequenza: ogni insieme scrive i suoi valori nell'ordine dato, `pick` per carta, e
 * ricomincia quando finiscono; gli insiemi girano ognuno per conto suo. Il filtro non si usa:
 * scartare carte romperebbe la sequenza.
 */
function generateSequence(spec: GeneratorSpec, o: SequenceOptions): GeneratedCards {
  const cols = spec.columns
    .map((c) => ({ c, seq: c.sequence ?? c.values }))
    .filter(({ c, seq }) => c.column.trim() && seq.length)
  const names = [...new Set(cols.map(({ c }) => c.column.trim()))]
  const headers = [...names, 'amount']
  const count = Math.max(0, Math.min(MAX_GENERATED, Math.round(o.count) || 0))
  if (!cols.length || !count) return { headers, rows: [], total: count, truncated: false }
  const rnd = seededRandom(o.seed)
  const streams = cols.map(({ c, seq }) =>
    sequenceStream(seq, count * Math.max(1, c.pick), o.shuffle, rnd)
  )
  const rows: string[][] = []
  for (let r = 0; r < count; r++) {
    const cells = cols.map(({ c }, j) => {
      const k = Math.max(1, c.pick)
      return cell(c, streams[j].slice(r * k, r * k + k))
    })
    const values = names.map((name) =>
      cells.filter((_, j) => cols[j].c.column.trim() === name).join(' ')
    )
    rows.push([...values, copiesOf(spec)])
  }
  return { headers, rows, total: count, truncated: false }
}

/** Come entrano le carte generate nel set */
export type GenerateMode = 'append' | 'replace' | 'update'

/**
 * Carte generate nel foglio del set: le colonne che mancano si aggiungono in fondo, le altre
 * colonne delle righe nuove restano vuote. "replace" toglie prima le righe esistenti; "update"
 * scrive le colonne generate nelle righe già presenti, una carta generata per riga nell'ordine
 * del foglio, senza toccare le altre colonne né amount. Le carte generate in più si aggiungono
 * in fondo.
 */
export function addGenerated(
  s: Sheet,
  gen: GeneratedCards,
  mode: GenerateMode,
  copies: string = AMOUNT
): Sheet {
  // le copie generate vanno nella colonna delle copie del set
  if (copies !== AMOUNT)
    gen = { ...gen, headers: gen.headers.map((h) => (h === AMOUNT ? copies : h)) }
  const headers = [...s.headers]
  for (const h of gen.headers) if (!headers.includes(h)) headers.push(h)
  const widen = (r: string[]): string[] =>
    r.length < headers.length ? [...r, ...Array(headers.length - r.length).fill('')] : r
  const index = gen.headers.map((h) => headers.indexOf(h))
  const rows = gen.rows.map((r) => {
    const out = Array<string>(headers.length).fill('')
    r.forEach((v, i) => (out[index[i]] = v))
    return out
  })
  if (mode === 'update') {
    const updated = s.rows.map((r, i) => {
      const g = gen.rows[i]
      if (!g) return widen(r)
      const out = [...widen(r)]
      g.forEach((v, j) => gen.headers[j] !== copies && (out[index[j]] = v))
      return out
    })
    return { ...s, headers, rows: [...updated, ...rows.slice(s.rows.length)] }
  }
  return { ...s, headers, rows: [...(mode === 'replace' ? [] : s.rows.map(widen)), ...rows] }
}

/**
 * Le impostazioni dell'ultima generazione a caso di un set, salvate nel progetto: il tasto
 * Rigenera le riapplica con un altro seme. `from` è la prima riga scritta dal generatore.
 */
export interface SetGenerator {
  spec: GeneratorSpec
  from: number
}

/**
 * Una generazione salvata con un nome nel set: richiamata in Genera, ne compila tutti i campi,
 * poi la si rilancia così o la si cambia. Oltre alle impostazioni del generatore tiene come
 * entrano le carte nel set e le scelte della finestra che non stanno nel modello.
 */
export interface SavedGeneration {
  name: string
  spec: GeneratorSpec
  mode: GenerateMode
  /** In sequenza: tutti i componenti del set invece di un numero di giri */
  wholeSet?: boolean
  /** In sequenza: quanti giri, se non tutto il set */
  rounds?: number
  /** Tutte le combinazioni: si ricomincia finché il set non è pieno */
  allSet?: boolean
}

/** Il nome di una generazione salvata, per confrontarlo: senza spazi ai lati né maiuscole */
export function generationKey(name: string): string {
  return name.trim().toLocaleLowerCase()
}

/** L'elenco con la generazione salvata: una con lo stesso nome viene sostituita, al suo posto */
export function saveGeneration(list: SavedGeneration[], g: SavedGeneration): SavedGeneration[] {
  const entry = { ...g, name: g.name.trim() }
  const i = list.findIndex((x) => generationKey(x.name) === generationKey(entry.name))
  return i < 0 ? [...list, entry] : list.map((x, j) => (j === i ? entry : x))
}

/** Il generatore usa il caso: carte a caso o sequenza mescolata */
export function isRandomSpec(spec: GeneratorSpec): boolean {
  return !!spec.random || (!!spec.sequence && spec.sequence.shuffle !== 'none')
}

/** Le stesse impostazioni con un altro seme */
export function withSeed(spec: GeneratorSpec, seed: number): GeneratorSpec {
  return {
    ...spec,
    ...(spec.random ? { random: { ...spec.random, seed } } : {}),
    ...(spec.sequence ? { sequence: { ...spec.sequence, seed } } : {})
  }
}

/**
 * Rigenera le carte con il seme dato: le colonne generate si riscrivono nelle stesse righe di
 * prima (da `from`), le altre colonne e amount restano come sono
 */
export function regenerateSheet(
  s: Sheet,
  g: SetGenerator,
  seed: number,
  copies: string = AMOUNT
): Sheet {
  const gen = generateCards(withSeed(g.spec, seed))
  const from = Math.max(0, Math.min(g.from, s.rows.length))
  const head = { ...s, rows: s.rows.slice(from) }
  const done = addGenerated(head, gen, 'update', copies)
  return {
    ...s,
    headers: done.headers,
    rows: [...s.rows.slice(0, from).map((r) => widen(r, done.headers.length)), ...done.rows]
  }
}

function widen(r: string[], n: number): string[] {
  return r.length < n ? [...r, ...Array(n - r.length).fill('')] : r
}

/**
 * Quante volte compare ogni valore scritto: 1, o la quantità scritta con *N (oro*3). Serve alla
 * scelta a spunte delle colonne con un elenco di voci, come la colonna template.
 */
export function valueCounts(parsed: ParsedValues): Record<string, number> {
  const out: Record<string, number> = {}
  for (const v of parsed.values) out[v] = parsed.weights[v] ?? 1
  return out
}

/**
 * Il testo dei valori scelti a spunte: le voci nell'ordine dell'elenco, con la quantità se è più
 * di 1 (oro*3), seguite dai valori scritti a mano che non sono tra le voci
 */
export function choiceText(options: string[], counts: Record<string, number>): string {
  const known = new Set(options)
  const line = (v: string): string => {
    const n = Math.max(1, Math.round(counts[v] ?? 1))
    return n > 1 ? `${v}*${n}` : v
  }
  return [
    ...options.filter((o) => counts[o] !== undefined),
    ...Object.keys(counts).filter((v) => !known.has(v))
  ]
    .map(line)
    .join('\n')
}

/**
 * I valori che non sono tra le voci dell'elenco: senza distinguere maiuscole e minuscole, come
 * le voci di un livello, o esatti, come i nomi dei template
 */
export function outsideOptions(values: string[], options: string[], exact = false): string[] {
  const key = (v: string): string => (exact ? v.trim() : v.trim().toLowerCase())
  const known = new Set(options.map(key))
  return values.filter((v) => v.trim() && !known.has(key(v)))
}

/**
 * Lo stesso insieme con un valore rinominato (per esempio un template): nell'elenco, nella
 * sequenza, nelle quantità, nei limiti e nel testo scritto nella finestra, se c'è
 */
export function renameGeneratorValue<C extends GeneratorColumn & { text?: string }>(
  c: C,
  from: string,
  to: string
): C {
  if (!c.values.includes(from)) return c
  const swap = (v: string): string => (v === from ? to : v)
  const rekey = <T>(r?: Record<string, T>): Record<string, T> | undefined =>
    r && Object.fromEntries(Object.entries(r).map(([k, v]) => [swap(k), v]))
  const out: C = { ...c, values: c.values.map(swap) }
  if (c.sequence) out.sequence = c.sequence.map(swap)
  if (c.weights) out.weights = rekey(c.weights)
  if (c.limits) out.limits = rekey(c.limits)
  if (typeof c.text === 'string')
    out.text = c.text
      .split(/([\n,;])/)
      .map((piece) => {
        const m = piece.match(/^(\s*)(.*?)(\s*(?:\*\s*\d+)?\s*)$/)
        return m && m[2] === from ? m[1] + to + m[3] : piece
      })
      .join('')
  return out
}

/** Le impostazioni del generatore con un valore rinominato nelle colonne `column` */
export function renameInSpec(
  spec: GeneratorSpec,
  column: string,
  from: string,
  to: string
): GeneratorSpec {
  let changed = false
  const columns = spec.columns.map((c) => {
    if (!fieldsOf(c, true).includes(column)) return c
    const r = renameGeneratorValue(c, from, to)
    if (r !== c) changed = true
    return r
  })
  return changed ? { ...spec, columns } : spec
}
