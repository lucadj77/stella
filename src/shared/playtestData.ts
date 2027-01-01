// Il legame fra i dati e la partita: ogni playtest del tavolo di Stella si porta dietro le righe
// dei set che ha usato, così il riassunto dice che cosa è cambiato nel foglio rispetto alla partita
// precedente dello stesso tavolo, e il confronto fra partite mostra quale modifica ha preceduto
// quale esito.
import { rowData, rowMap, type RowPrint } from './tableRows'

/** Un set com'era durante la partita: le colonne, le righe e il nome di ogni carta */
export interface PlaytestSetData {
  headers: string[]
  rows: string[][]
  /** Il nome di ogni riga (il criterio del set), vuoto se non ne ha */
  names: string[]
}

/** Set → i suoi dati durante la partita */
export type PlaytestData = Record<string, PlaytestSetData>

/** Un cambio di una riga: le colonne cambiate, o la riga aggiunta o tolta */
export interface DataChange {
  set: string
  kind: 'changed' | 'added' | 'removed'
  /** Il nome della carta, o «riga N» se non ne ha */
  name: string
  /** La riga (da 1): di adesso per changed e added, di allora per removed */
  row: number
  /** Per changed: la riga (da 1) che la carta aveva allora */
  fromRow?: number
  fields?: { column: string; from: string; to: string }[]
}

/** I cambi rispetto alla partita precedente dello stesso tavolo */
export interface DataChanges {
  /** Il nome del playtest con cui si confronta */
  since: string
  /** Set comparsi o spariti (interi) */
  sets?: { added: string[]; removed: string[] }
  changes: DataChange[]
}

const prints = (d: PlaytestSetData): RowPrint[] =>
  d.rows.map((r, i) => ({ name: d.names[i] ?? '', data: rowData(d.headers, r) }))

const label = (d: PlaytestSetData, i: number): string => d.names[i]?.trim() || `#${i + 1}`

/** Il valore di una colonna in una riga, senza spazi in più */
const cell = (d: PlaytestSetData, row: string[], column: string): string => {
  const k = d.headers.findIndex((h) => h.trim() === column)
  return k < 0 ? '' : (row[k] ?? '').trim()
}

/** Che cosa è cambiato nei dati da una partita all'altra (le righe si ritrovano anche spostate) */
export function diffData(before: PlaytestData, after: PlaytestData, since: string): DataChanges {
  const changes: DataChange[] = []
  const added = Object.keys(after).filter((s) => !before[s])
  const removed = Object.keys(before).filter((s) => !after[s])
  for (const set of Object.keys(after)) {
    const a = before[set]
    const b = after[set]
    if (!a) continue
    const map = rowMap(prints(a), prints(b))
    const columns = [...new Set([...a.headers, ...b.headers].map((h) => h.trim()).filter((h) => h))]
    const seen = new Set<number>()
    map.forEach((to, i) => {
      if (to === null) {
        changes.push({ set, kind: 'removed', name: label(a, i), row: i + 1 })
        return
      }
      seen.add(to - 1)
      const ra = a.rows[i]
      const rb = b.rows[to - 1]
      const fields = columns
        .map((column) => ({ column, from: cell(a, ra, column), to: cell(b, rb, column) }))
        .filter((f) => f.from !== f.to)
      if (fields.length)
        changes.push({
          set,
          kind: 'changed',
          name: label(b, to - 1),
          row: to,
          fromRow: i + 1,
          fields
        })
    })
    b.rows.forEach((_, j) => {
      if (!seen.has(j)) changes.push({ set, kind: 'added', name: label(b, j), row: j + 1 })
    })
  }
  // per ogni set: prima le carte cambiate, poi le nuove, poi quelle tolte
  const order = { changed: 0, added: 1, removed: 2 }
  const sets = Object.keys(after)
  changes.sort(
    (x, y) =>
      sets.indexOf(x.set) - sets.indexOf(y.set) || order[x.kind] - order[y.kind] || x.row - y.row
  )
  return {
    since,
    ...(added.length || removed.length ? { sets: { added, removed } } : {}),
    changes
  }
}

/** Quanti cambi in tutto (righe, più i set interi) */
export const changeCount = (d: DataChanges): number =>
  d.changes.length + (d.sets?.added.length ?? 0) + (d.sets?.removed.length ?? 0)

const TEXT = {
  it: {
    title: 'Cambi ai dati dalla partita precedente',
    since: (name: string) => `Rispetto a «${name}».`,
    none: 'Nessun cambio nei dati dei set usati.',
    setAdded: (s: string) => `Set nuovo: ${s}.`,
    setRemoved: (s: string) => `Set non più usato: ${s}.`,
    added: (s: string, n: string, r: number) => `${s}: aggiunta ${n} (riga ${r})`,
    removed: (s: string, n: string) => `${s}: tolta ${n}`,
    changed: (s: string, n: string, r: number) => `${s}, ${n} (riga ${r})`,
    empty: 'vuoto',
    more: (n: number) => `…e altri ${n} cambi (tutti nel log).`
  },
  en: {
    title: 'Data changes since the previous game',
    since: (name: string) => `Compared with “${name}”.`,
    none: 'No changes in the data of the sets used.',
    setAdded: (s: string) => `New set: ${s}.`,
    setRemoved: (s: string) => `Set no longer used: ${s}.`,
    added: (s: string, n: string, r: number) => `${s}: added ${n} (row ${r})`,
    removed: (s: string, n: string) => `${s}: removed ${n}`,
    changed: (s: string, n: string, r: number) => `${s}, ${n} (row ${r})`,
    empty: 'empty',
    more: (n: number) => `…and ${n} more changes (all in the log).`
  }
}

/** Una riga di testo per ogni cambio (per il riassunto e per il confronto fra partite) */
export function changeLines(d: DataChanges, lang: 'it' | 'en'): string[] {
  const T = TEXT[lang]
  const v = (x: string): string => (x === '' ? T.empty : x.replace(/\r?\n/g, ' '))
  return [
    ...(d.sets?.added ?? []).map(T.setAdded),
    ...(d.sets?.removed ?? []).map(T.setRemoved),
    ...d.changes.map((c) =>
      c.kind === 'added'
        ? T.added(c.set, c.name, c.row)
        : c.kind === 'removed'
          ? T.removed(c.set, c.name)
          : `${T.changed(c.set, c.name, c.row)}: ${(c.fields ?? [])
              .map((f) => `${f.column} ${v(f.from)} → ${v(f.to)}`)
              .join('; ')}`
    )
  ]
}

/** Quanti cambi al massimo nel riassunto: gli altri restano nel log */
const MAX_LINES = 40

/** La sezione del riassunto con i cambi ai dati */
export function changesMarkdown(d: DataChanges, lang: 'it' | 'en'): string[] {
  const T = TEXT[lang]
  const lines = changeLines(d, lang)
  const L = [`## ${T.title}`, '', T.since(d.since), '']
  if (!lines.length) L.push(T.none)
  for (const l of lines.slice(0, MAX_LINES)) L.push(`- ${l}`)
  if (lines.length > MAX_LINES) L.push('', T.more(lines.length - MAX_LINES))
  L.push('')
  return L
}
