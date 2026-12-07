// Le carte di una partita salvata sono set e riga del foglio. Se poi il foglio cambia (righe
// spostate, aggiunte, tolte), la stessa riga può essere un'altra carta: la partita salva anche
// un'impronta di ogni riga (nome della carta e hash dei dati) e alla riapertura ritrova ogni carta
// dove sta adesso. I fogli non si toccano.

import type { TableAction, TableCard, TablePiece, TableState } from './table'

/** Come era una riga quando la partita è stata salvata */
export interface RowPrint {
  /** Il nome della carta (il criterio del set), vuoto se non ne ha */
  name: string
  /** Hash del contenuto della riga (colonna=valore, in ordine di colonna) */
  data: string
}

/** Per ogni set, le impronte delle righe, dalla prima */
export type RowPrints = Record<string, RowPrint[]>

/** cyrb53: hash breve di un testo, in esadecimale */
function hash(s: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 2654435761)
    h2 = Math.imul(h2 ^ c, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)
}

/** L'impronta dei dati di una riga: le colonne in ordine di nome, così spostarle non conta */
export function rowData(headers: string[], row: string[]): string {
  const pairs = headers
    .map((h, i) => [h.trim(), (row[i] ?? '').trim()] as const)
    .filter(([h]) => h)
    .sort((a, b) => a[0].localeCompare(b[0]))
  return hash(pairs.map(([h, v]) => `${h}\u0001${v}`).join('\u0002'))
}

/**
 * Dove sta adesso ogni riga di allora: indice = riga di allora meno 1, valore = riga di adesso (da
 * 1) o null se non si ritrova. Prima la stessa riga invariata, poi gli stessi dati altrove (righe
 * spostate), poi lo stesso nome nella stessa riga (carta modificata), poi lo stesso nome altrove
 * se è uno solo; un nome ripetuto o sparito non si indovina.
 */
export function rowMap(then: RowPrint[], now: RowPrint[]): (number | null)[] {
  const out: (number | null)[] = then.map(() => null)
  const used = new Set<number>()
  const take = (i: number, j: number): void => {
    out[i] = j + 1
    used.add(j)
  }
  then.forEach((p, i) => {
    if (now[i] && now[i].data === p.data) take(i, i)
  })
  const unique = (i: number, test: (q: RowPrint) => boolean): void => {
    if (out[i] !== null) return
    const free = now.map((_, j) => j).filter((j) => !used.has(j) && test(now[j]))
    if (free.length === 1) take(i, free[0])
  }
  then.forEach((p, i) => unique(i, (q) => q.data === p.data))
  then.forEach((p, i) => {
    if (out[i] === null && p.name && now[i] && !used.has(i) && now[i].name === p.name) take(i, i)
  })
  then.forEach((p, i) => {
    if (p.name) unique(i, (q) => q.name === p.name)
  })
  return out
}

/** Quello che è cambiato riaprendo una partita */
export interface RowsReport {
  /** Carte ritrovate in un'altra riga */
  moved: number
  /** Carte che non si ritrovano: nomi di allora (o set e riga), una volta ciascuno */
  missing: string[]
}

/**
 * Rimette ogni carta della partita (stato di partenza e pezzi creati dalle azioni) nella riga
 * dove sta adesso. Una carta che non si ritrova resta con la riga di allora.
 */
export function remapGame(
  start: TableState,
  actions: TableAction[],
  then: RowPrints,
  now: RowPrints
): { start: TableState; actions: TableAction[]; report: RowsReport } {
  const maps = new Map<string, (number | null)[]>()
  for (const [set, prints] of Object.entries(then))
    if (now[set]) maps.set(set, rowMap(prints, now[set]))
  const moved = new Set<string>()
  const missing = new Set<string>()
  const card = (c: TableCard): TableCard => {
    const map = maps.get(c.set)
    if (!map || c.set.startsWith('@')) {
      if (!c.set.startsWith('@') && then[c.set] && !now[c.set])
        missing.add(then[c.set][c.row - 1]?.name || `${c.set} ${c.row}`)
      return c
    }
    const to = map[c.row - 1]
    if (to === undefined) return c
    if (to === null) {
      missing.add(then[c.set][c.row - 1]?.name || `${c.set} ${c.row}`)
      return c
    }
    if (to !== c.row) moved.add(`${c.set}/${c.row}`)
    return to === c.row ? c : { ...c, row: to }
  }
  const piece = <P extends Pick<TablePiece, 'cards'>>(p: P): P =>
    p.cards.length ? { ...p, cards: p.cards.map(card) } : p
  const next = { ...start, pieces: start.pieces.map(piece) }
  const acts = actions.map((a) => (a.type === 'spawn' ? { ...a, piece: piece(a.piece) } : a))
  return { start: next, actions: acts, report: { moved: moved.size, missing: [...missing] } }
}
