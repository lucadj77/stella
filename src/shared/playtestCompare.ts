// Il confronto fra più partite di un tavolo: legge i log dei playtest (partite vere e gruppi di
// partite fra bot), li mette in fila per data e ne trae i conti che servono a decidere: durata,
// vittorie e punti per posto, vantaggio di chi comincia, risposte alle domande, carte mai mosse o
// mosse sempre, e che cosa è cambiato nei dati fra una partita e l'altra.
import { applyAction, type TableAction, type TableState } from './table'
import {
  feedbackMean,
  tableRecordFromJsonl,
  type PlaytestFeedback,
  type PlaytestRecord
} from './playtest'
import { diffData, type DataChanges, type PlaytestData } from './playtestData'
import type { SimSummary } from './tableSim'

/** Una voce del confronto: una partita, o un gruppo di partite fra bot */
export interface CompareEntry {
  /** Il nome del playtest (i suoi file in playtest/) */
  name: string
  /** ISO */
  started: string
  kind: 'game' | 'bots'
  /** Partita: quanto è durata, in minuti */
  minutes?: number
  /** Partita: i giocatori nell'ordine dei posti */
  players?: string[]
  /** Partita: il posto che ha cominciato (da 0) */
  first?: number
  rounds?: number
  /** Partita: i totali del foglio dei punteggi, per posto */
  totals?: number[]
  /** Partita: i posti col totale più alto */
  winners?: number[]
  feedback?: PlaytestFeedback
  /** Partita: per set, le righe (da 1) delle carte mosse dai giocatori */
  played?: Record<string, number[]>
  /** Partite fra bot: i conti del gruppo */
  bots?: { profiles: string[]; summary: SimSummary }
  data?: PlaytestData
  /** Che cosa è cambiato nei dati rispetto alla voce precedente che li ha */
  changes?: DataChanges
}

/** Il nome del tavolo di un log, senza le varianti */
const baseOf = (r: PlaytestRecord): string =>
  r.tableBase ?? (r.table ?? '').replace(/ \([^)]*\)$/, '')

/** La data scritta nel nome di un playtest ("2026-12-05 14.06 Gioco"), in ISO */
function dateFromName(name: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2})\.(\d{2})/.exec(name)
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).toISOString() : ''
}

/** Le voci di un log: null se non è del tavolo di Stella */
function entryOf(name: string, text: string): { table: string; entry: CompareEntry } | null {
  const first = text.slice(0, text.indexOf('\n') + 1 || undefined)
  try {
    const head = JSON.parse(first) as Record<string, unknown>
    if (head.kind === 'Stella bot games' && typeof head.table === 'string' && head.summary)
      return {
        table: head.table,
        entry: {
          name,
          started: typeof head.started === 'string' ? head.started : dateFromName(name),
          kind: 'bots',
          bots: {
            profiles: (head.profiles as string[]) ?? [],
            summary: head.summary as SimSummary
          },
          ...(head.data ? { data: head.data as PlaytestData } : {})
        }
      }
  } catch {
    // non è un gruppo di partite fra bot
  }
  const r = tableRecordFromJsonl(text)
  if (!r) return null
  const minutes = Math.max(0, Math.round((Date.parse(r.ended) - Date.parse(r.started)) / 60000))
  const totals = r.scores?.totals
  const top = totals?.length ? Math.max(...totals) : null
  return {
    table: baseOf(r),
    entry: {
      name,
      started: r.started,
      kind: 'game',
      minutes,
      players: r.scores?.players ?? Object.keys(r.colors ?? {}),
      ...(r.firstSeat !== undefined ? { first: r.firstSeat } : {}),
      ...(r.rounds !== undefined ? { rounds: r.rounds } : {}),
      ...(totals ? { totals } : {}),
      ...(top !== null && totals
        ? { winners: totals.map((v, k) => (v === top ? k : -1)).filter((k) => k >= 0) }
        : {}),
      ...(r.feedback ? { feedback: r.feedback } : {}),
      ...(r.played ? { played: r.played } : {}),
      ...(r.data ? { data: r.data } : {})
    }
  }
}

/** I tavoli che hanno dei playtest, con quante voci ciascuno */
export function compareTables(logs: { name: string; text: string }[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const l of logs) {
    const e = entryOf(l.name, l.text)
    if (e) out[e.table] = (out[e.table] ?? 0) + 1
  }
  return out
}

/** Le voci di un tavolo, dalla più vecchia, con i cambi ai dati fra una e l'altra */
export function compareEntries(
  logs: { name: string; text: string }[],
  table: string
): CompareEntry[] {
  const list = logs
    .map((l) => entryOf(l.name, l.text))
    .filter((x): x is { table: string; entry: CompareEntry } => !!x && x.table === table)
    .map((x) => x.entry)
    .sort((a, b) => a.started.localeCompare(b.started) || a.name.localeCompare(b.name))
  let prev: CompareEntry | null = null
  for (const e of list) {
    if (!e.data) continue
    if (prev?.data) e.changes = diffData(prev.data, e.data, prev.name)
    prev = e
  }
  return list
}

/** Le righe (da 1) delle carte che i giocatori (e i bot) hanno mosso, per set */
export function playedCards(start: TableState, actions: TableAction[]): Record<string, number[]> {
  const out = new Map<string, Set<number>>()
  const where = (s: TableState): Map<string, string> =>
    new Map(
      s.pieces
        .filter((p) => p.kind === 'card' && !p.cards[0]?.set.startsWith('@'))
        .map((p) => [p.id, `${p.x},${p.y},${p.zone ?? ''}`])
    )
  let s = start
  for (const a of actions) {
    const next = applyAction(s, a)
    // le mosse delle automazioni non contano: sono il gioco che si muove da solo
    const byPlayer = a.type === 'auto' ? a.bot !== undefined : !(a as { auto?: string }).auto
    if (byPlayer && a.type !== 'note' && a.type !== 'feedback' && a.type !== 'turn') {
      const before = where(s)
      for (const p of next.pieces) {
        if (p.kind !== 'card') continue
        const c = p.cards[0]
        if (!c || c.set.startsWith('@')) continue
        const was = before.get(p.id)
        if (was !== undefined && was === `${p.x},${p.y},${p.zone ?? ''}`) continue
        if (!out.has(c.set)) out.set(c.set, new Set())
        out.get(c.set)!.add(c.row)
      }
    }
    s = next
  }
  return Object.fromEntries([...out].map(([k, v]) => [k, [...v].sort((x, y) => x - y)]))
}

export interface CompareStats {
  games: number
  /** Durata media in minuti */
  minutes: number | null
  rounds: number | null
  /** Per posto: vittorie (una vittoria pari si divide) e punti medi, sulle partite con i punti */
  seats: { wins: number; mean: number | null }[]
  scored: number
  /** Quante delle partite con i punti e il primo giocatore noto ha vinto chi ha cominciato */
  firstWins: { wins: number; games: number }
  questions: {
    text: string
    kind: PlaytestFeedback['questions'][number]['kind']
    answers: number
    mean: number | null
    counts: Record<string, number>
    texts: string[]
  }[]
  /** Per set: le carte mai mosse e quelle mosse in ogni partita (fra le partite che lo dicono) */
  cards: { set: string; games: number; never: string[]; always: string[] }[]
}

const mean = (xs: number[]): number | null =>
  xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null

/** I conti delle partite scelte (le voci dei bot non contano qui: hanno i loro) */
export function compareStats(entries: CompareEntry[]): CompareStats {
  const games = entries.filter((e) => e.kind === 'game')
  const scored = games.filter((g) => g.totals?.length)
  const seatsN = Math.max(0, ...scored.map((g) => g.totals!.length))
  const seats = Array.from({ length: seatsN }, (_, k) => ({
    wins: 0,
    mean: mean(scored.filter((g) => g.totals!.length > k).map((g) => g.totals![k]))
  }))
  const firstWins = { wins: 0, games: 0 }
  for (const g of scored) {
    const w = g.winners ?? []
    for (const k of w) if (seats[k]) seats[k].wins += 1 / w.length
    if (g.first !== undefined && w.length) {
      firstWins.games++
      if (w.includes(g.first)) firstWins.wins += 1 / w.length
    }
  }
  // le domande, per testo: la stessa domanda in partite diverse si somma
  const byText = new Map<string, CompareStats['questions'][number]>()
  for (const g of games) {
    const f = g.feedback
    if (!f) continue
    f.questions.forEach((q, i) => {
      const cur = byText.get(q.text) ?? {
        text: q.text,
        kind: q.kind,
        answers: 0,
        mean: null,
        counts: {},
        texts: []
      }
      const values = f.answers.map((a) => a.values[i]).filter((v) => v !== null && v !== '')
      cur.answers += values.length
      for (const v of values) {
        if (q.kind === 'choice') cur.counts[String(v)] = (cur.counts[String(v)] ?? 0) + 1
        if (q.kind === 'text') cur.texts.push(String(v))
      }
      byText.set(q.text, cur)
    })
  }
  for (const q of byText.values())
    if (q.kind === 'scale')
      q.mean = feedbackMean(
        games.flatMap((g) => {
          const i = g.feedback?.questions.findIndex((x) => x.text === q.text) ?? -1
          return i < 0 ? [] : g.feedback!.answers.map((a) => a.values[i] ?? null)
        })
      )
  // le carte: fra le partite che sanno quali carte si sono mosse, con i nomi dell'ultima che ha i dati
  const withPlayed = games.filter((g) => g.played)
  const names = [...games].reverse().find((g) => g.data)?.data ?? {}
  const cards = Object.entries(names)
    .map(([set, d]) => {
      const counted = withPlayed.filter((g) => g.data?.[set] || g.played![set])
      const times = d.rows.map(
        (_, i) => counted.filter((g) => g.played![set]?.includes(i + 1)).length
      )
      const label = (i: number): string => d.names[i]?.trim() || `#${i + 1}`
      return {
        set,
        games: counted.length,
        never: times.flatMap((n, i) => (n === 0 ? [label(i)] : [])),
        always: counted.length
          ? times.flatMap((n, i) => (n === counted.length ? [label(i)] : []))
          : []
      }
    })
    .filter((c) => c.games > 0)
  return {
    games: games.length,
    minutes: mean(games.map((g) => g.minutes ?? 0)),
    rounds: mean(games.filter((g) => g.rounds !== undefined).map((g) => g.rounds!)),
    seats,
    scored: scored.length,
    firstWins,
    questions: [...byText.values()],
    cards
  }
}
