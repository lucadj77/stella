// La partita giocata a un tavolo vero: chi l'ha organizzata scrive a mano chi c'era, quanto è
// durata, i punti e che cosa ha visto. Diventa un playtest come quelli del tavolo di Stella (stessi
// file in playtest/, stesso confronto fra partite), senza mosse registrate.
import { diffData, type PlaytestData } from './playtestData'
import {
  playtestName,
  tableRecordFromJsonl,
  type PlaytestCatalog,
  type PlaytestRecord
} from './playtest'
import type { LoadedProject } from './project'

/** Quello che si scrive nel modulo «Annota una partita al tavolo vero» */
export interface PhysicalInput {
  /** Quando si è giocato */
  when: Date
  /** Durata in minuti */
  minutes: number
  /** I giocatori nell'ordine dei posti, con i punti (vuoto = non segnati) */
  players: { name: string; score: number | null }[]
  /** Il posto (da 0) di chi ha cominciato, se lo si è segnato */
  first?: number
  rounds?: number
  /** Il tavolo di Stella di questo gioco, per confrontare la partita con le sue; vuoto = nessuno */
  table?: string
  goal?: string
  worked?: string
  problems?: string
  changes?: string
}

/** Il nome con cui le partite al tavolo vero senza un tavolo di Stella stanno insieme nel confronto */
export const REAL_TABLE = { it: 'Tavolo vero', en: 'Real table' }

/** I dati di tutti i set del progetto, com'erano il giorno della partita */
export function projectData(project: LoadedProject, catalog: PlaytestCatalog): PlaytestData {
  const data: PlaytestData = {}
  for (const cs of catalog.sets) {
    const d = project.sets.find((x) => x.name === cs.name)?.data
    if (!d) continue
    data[cs.name] = {
      headers: d.headers,
      rows: d.rows,
      names: d.rows.map((_, i) => cs.rows[i]?.name ?? '')
    }
  }
  return data
}

const clean = (s: string | undefined): string | undefined => s?.trim() || undefined

/**
 * Il playtest di una partita al tavolo vero: il nome dei suoi file e il record da scrivere.
 * `logs` sono i log già nel progetto: servono a non coprire un playtest dello stesso minuto e a
 * dire che cosa è cambiato nei dati dalla partita precedente dello stesso tavolo.
 */
export function physicalRecord(
  game: string,
  input: PhysicalInput,
  data: PlaytestData,
  logs: { name: string; text: string }[],
  lang: 'it' | 'en'
): { name: string; record: PlaytestRecord } {
  const started = input.when.toISOString()
  const minutes = Math.max(0, Math.round(input.minutes || 0))
  const players = input.players.map((p, i) => p.name.trim() || `${i + 1}`)
  const table = clean(input.table) ?? REAL_TABLE[lang]
  const base = `${playtestName(game, input.when)} ${lang === 'it' ? 'tavolo vero' : 'real table'}`
  const taken = new Set(logs.map((l) => l.name))
  let name = base
  for (let k = 2; taken.has(name); k++) name = `${base} (${k})`
  const scored = input.players.some((p) => p.score !== null)
  const prev = logs
    .map((l) => ({ name: l.name, r: tableRecordFromJsonl(l.text) }))
    .filter(
      (x): x is { name: string; r: PlaytestRecord & { data: PlaytestData } } =>
        !!x.r?.data && (x.r.tableBase ?? x.r.table) === table && x.r.started < started
    )
    .sort((x, y) => y.r.started.localeCompare(x.r.started))[0]
  const first =
    input.first !== undefined && input.first >= 0 && input.first < players.length
      ? input.first
      : undefined
  const record: PlaytestRecord = {
    game,
    started,
    ended: new Date(input.when.getTime() + minutes * 60000).toISOString(),
    actions: [],
    names: Object.fromEntries(players.map((p) => [p, p])),
    hands: {},
    table,
    tableBase: table,
    ...(scored
      ? {
          scores: {
            players,
            rows: [
              {
                label: lang === 'it' ? 'Punti' : 'Points',
                values: input.players.map((p) => p.score)
              }
            ],
            totals: input.players.map((p) => p.score ?? 0)
          }
        }
      : {}),
    ...(first !== undefined ? { firstSeat: first } : {}),
    ...(input.rounds && input.rounds > 0 ? { rounds: Math.round(input.rounds) } : {}),
    ...(clean(input.goal) ? { goal: clean(input.goal) } : {}),
    physical: {
      minutes,
      ...(clean(input.worked) ? { worked: clean(input.worked) } : {}),
      ...(clean(input.problems) ? { problems: clean(input.problems) } : {}),
      ...(clean(input.changes) ? { changes: clean(input.changes) } : {})
    },
    data,
    ...(prev ? { dataChanges: diffData(prev.r.data, data, prev.name) } : {})
  }
  return { name, record }
}
