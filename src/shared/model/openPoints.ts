// I punti aperti del progetto: appunti brevi su ciò che resta da decidere o sistemare, attaccati a
// un componente, a un set o al progetto intero. Stanno in notes/points.json, così viaggiano con il
// progetto (cartella condivisa, ZIP, backup) e li può leggere e scrivere anche un agente.
import type { LoadedSet } from '../project'
import { rowLetters } from './rowLetters'
import type { Template } from './template'

export const POINTS_FILE = 'notes/points.json'

export interface OpenPoint {
  id: string
  /** Il set a cui si riferisce; manca = il progetto intero */
  set?: string
  /** Il componente: il suo nome (campo scelto come nome nel template) quando è stato scritto */
  card?: string
  /** E la sua riga, da 1: serve quando il nome manca o non basta a ritrovarlo */
  row?: number
  text: string
  /** Chi l'ha scritto: l'utente del computer */
  by?: string
  /** Quando, in formato ISO */
  at: string
  /** Chiuso: quando, in formato ISO */
  done?: string
}

const text = (v: unknown): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim() : undefined

/** I punti scritti nel file; quello che non si capisce si lascia cadere */
export function parsePoints(json: string): OpenPoint[] {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return []
  }
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { points?: unknown })?.points)
      ? (raw as { points: unknown[] }).points
      : []
  const out: OpenPoint[] = []
  const ids = new Set<string>()
  for (const x of list as Record<string, unknown>[]) {
    const body = text(x?.text)
    if (!body) continue
    let id = text(x.id) ?? `p${out.length + 1}`
    while (ids.has(id)) id += '-'
    ids.add(id)
    const row = Number(x.row)
    out.push({
      id,
      ...(text(x.set) ? { set: text(x.set) } : {}),
      ...(text(x.set) && text(x.card) ? { card: text(x.card) } : {}),
      ...(text(x.set) && Number.isInteger(row) && row > 0 ? { row } : {}),
      text: body,
      ...(text(x.by) ? { by: text(x.by) } : {}),
      at: text(x.at) ?? '',
      ...(text(x.done) ? { done: text(x.done) } : {})
    })
  }
  return out
}

export const pointsJson = (points: OpenPoint[]): string =>
  JSON.stringify({ version: 1, points }, null, 2) + '\n'

/** Un id nuovo, che fra questi punti non c'è */
export function newPointId(points: OpenPoint[], at: string): string {
  const base = 'p' + at.replace(/\D/g, '').slice(0, 14)
  let id = base
  for (let n = 2; points.some((p) => p.id === id); n++) id = `${base}-${n}`
  return id
}

/** Il nome di ogni riga di un set, com'è nella vista del set: il campo scelto, se no le lettere */
export function rowNames(set: LoadedSet, templates: Template[]): string[] {
  const field = templates.find((t) => t.name === set.template)?.labelField
  const col = field && set.data ? set.data.headers.indexOf(field) : -1
  return (set.data?.rows ?? []).map((r, i) => (col >= 0 && r[col]?.trim()) || rowLetters(i))
}

/** Dove sta adesso il punto */
export type PointPlace =
  | { kind: 'project' }
  | { kind: 'set'; set: string }
  | { kind: 'card'; set: string; row: number; name: string }
  /** Il set o il componente non c'è più: il punto resta, con le parole di quando è stato scritto */
  | { kind: 'lost'; set: string; name?: string }

/**
 * Ritrova il componente di un punto: la riga di allora se ha ancora quel nome, se no l'unica riga
 * che lo porta (le righe si spostano e si aggiungono); senza nome vale la riga, se c'è
 */
export function placeOf(p: OpenPoint, sets: LoadedSet[], templates: Template[]): PointPlace {
  if (!p.set) return { kind: 'project' }
  const set = sets.find((s) => s.name === p.set)
  if (!set) return { kind: 'lost', set: p.set, ...(p.card ? { name: p.card } : {}) }
  if (!p.card && !p.row) return { kind: 'set', set: set.name }
  const names = rowNames(set, templates)
  const at = (p.row ?? 0) - 1
  if (p.card) {
    if (names[at] === p.card) return { kind: 'card', set: set.name, row: at + 1, name: p.card }
    const same = names.flatMap((n, i) => (n === p.card ? [i] : []))
    if (same.length === 1) return { kind: 'card', set: set.name, row: same[0] + 1, name: p.card }
    return { kind: 'lost', set: set.name, name: p.card }
  }
  return names[at] !== undefined
    ? { kind: 'card', set: set.name, row: at + 1, name: names[at] }
    : { kind: 'lost', set: set.name }
}

/** Quanti punti ancora aperti ha ogni riga (da 1) di un set */
export function openByRow(
  points: OpenPoint[],
  set: LoadedSet,
  sets: LoadedSet[],
  templates: Template[]
): Map<number, number> {
  const out = new Map<number, number>()
  for (const p of points) {
    if (p.done || p.set !== set.name) continue
    const place = placeOf(p, sets, templates)
    if (place.kind === 'card') out.set(place.row, (out.get(place.row) ?? 0) + 1)
  }
  return out
}

export const openCount = (points: OpenPoint[]): number => points.filter((p) => !p.done).length

/** I punti come testo, da incollare altrove: prima il progetto, poi set per set */
export function pointsText(
  points: OpenPoint[],
  sets: LoadedSet[],
  templates: Template[],
  words: { project: string; done: string }
): string {
  const groups = new Map<string, string[]>()
  for (const p of points) {
    const place = placeOf(p, sets, templates)
    const head = place.kind === 'project' ? words.project : place.set
    const who =
      place.kind === 'card'
        ? `${place.name}: `
        : place.kind === 'lost' && place.name
          ? `${place.name}: `
          : ''
    const line = `- [${p.done ? 'x' : ' '}] ${who}${p.text}${p.by ? ` (${p.by})` : ''}`
    groups.set(head, [...(groups.get(head) ?? []), line])
  }
  return [...groups].map(([head, lines]) => `${head}\n${lines.join('\n')}`).join('\n\n')
}
