// Partite fra soli bot, senza tavolo da guardare: si giocano in memoria una dopo l'altra, con le
// stesse regole del tavolo (turni, automazioni, blocchi) e gli stessi profili, e alla fine si
// contano punteggi, vittorie, giri e partite bloccate. Serve a provare il bilanciamento.
import {
  applyAction,
  topCard,
  type TableAction,
  type TableActionBody,
  type TableCard,
  type TableState
} from './table'
import {
  autoReady,
  blockedBy,
  placeEvents,
  pickCandidates,
  runAutomation,
  triggered,
  turnEvents,
  type Automation,
  type TurnEvent
} from './tableAuto'
import {
  botPlay,
  newBotMemory,
  type BotMemory,
  type BotPlay,
  type BotProfile,
  type BotWorld
} from './tableBot'
import { flowPhases, nextChoices, type TurnOp } from './tableTurns'

export interface SimButton {
  label: string
  run: string
  seat: number | null
}

export interface SimSetup {
  automations: Automation[]
  buttons: SimButton[]
  world: BotWorld
  /** Il foglio dei punteggi di uno stato: le righe e i totali per posto */
  sheet(
    s: TableState
  ): { rows: { label: string; values: (number | null)[] }[]; totals: number[] } | null
  players: number
  /** Il profilo di ogni posto */
  bots: BotProfile[]
  /** Quante azioni al massimo in una partita, prima di dichiararla bloccata */
  maxActions?: number
  /** Riceve la storia della partita, mossa per mossa: solo quando la si vuole leggere */
  trace?(e: SimEvent): void
}

/** Un passo della storia di una partita fra bot */
export interface SimEvent {
  round: number
  /** Il nome della fase, vuoto se il tavolo non ne ha */
  phase: string
  seat: number
  /** Una regola del profilo, un pulsante premuto o lo stop della partita */
  kind: 'rule' | 'press' | 'stuck'
  /** La regola usata, il pulsante premuto o il motivo dello stop */
  text: string
  /** Le carte dei pezzi toccati dalla mossa, com'erano prima */
  cards: TableCard[]
  /** I totali dei punti dopo il passo */
  totals: number[]
}

export interface SimGame {
  /** La partita è arrivata alla fine dei giri (o è finita da sola) */
  ended: boolean
  /** Perché si è fermata prima: il testo del blocco o 'stalled' */
  stuck?: string
  first: number
  rounds: number
  totals: number[]
  rows: { label: string; values: number[] }[]
  /** Quante volte ogni posto ha usato ogni regola */
  rules: Record<string, number>[]
  actions: number
  /** Il seme dei numeri a caso della partita: con lo stesso seme e gli stessi dati si rigioca uguale */
  seed?: number
}

/** I motivi di stop che decide la simulazione (gli altri sono i testi dei blocchi del tavolo) */
export const SIM_STOPS = ['too many moves', 'no bot to move', 'stalled'] as const

/** Il posto del bot che deve muovere, o null */
function seatToMove(s: TableState, players: number): number | null {
  const tn = s.turn
  if (!s.flow || !tn || tn.ended) return null
  const ph = flowPhases(s.flow)[tn.phase]
  if (ph?.mode === 'turn') return tn.active
  if (ph?.mode === 'simultaneous')
    for (let k = 0; k < (s.players ?? players); k++) if (!tn.done.includes(k)) return k
  return null
}

/**
 * Una mossa e le automazioni che fa scattare, come al tavolo (al massimo 20 di fila); le
 * automazioni con `ask` si fanno. Dà lo stato nuovo, o il testo del blocco che la ferma.
 */
function chain(
  st: TableState,
  setup: SimSetup,
  seat: number,
  input: { body?: TableActionBody; pressed?: Automation; bot?: BotPlay },
  count: { n: number }
): { st: TableState; blocked?: string } {
  const { automations: autos, world, players } = setup
  const add = (b: TableActionBody): void => {
    st = applyAction(st, { ...b, n: ++count.n, at: '', by: `#${seat}` } as TableAction)
  }
  const before = st.turn
  if (input.body && st.flow && !(input.body.type === 'turn' && input.body.op === 'set')) {
    const next = applyAction(st, { ...input.body, n: 0, at: '', by: '' } as TableAction)
    const stop = blockedBy(autos, turnEvents(st.flow, before, next.turn), st, world)
    if (stop) return { st, blocked: stop }
  }
  const was0 = st
  if (input.body) add(input.body)
  if (input.bot) add({ type: 'auto', id: '', name: `#${seat}`, steps: input.bot.steps })
  const queue: TurnEvent[] = input.body && st.flow ? turnEvents(st.flow, before, st.turn) : []
  const checked = new Set(queue.filter((ev) => ev.kind.endsWith('.end')))
  if (input.body?.type !== 'turn' || input.bot)
    queue.push(...placeEvents(autos, was0, st, world, players, seat))
  let runs = 0
  const fire = (
    auto: Automation,
    s: number | null,
    skipBlocks: boolean,
    ev?: TurnEvent
  ): boolean => {
    if (!autoReady(auto, st, world, s, ev?.card, ev?.piece)) return false
    let card = ev?.card
    let piece = ev?.piece
    // pick: un pezzo a caso fra quelli possibili
    if (auto.pick) {
      const c = pickCandidates(auto, st, world, s, { card, piece })
      if (!c.length) return false
      const p = c[world.random(c.length)]
      piece = p.id
      card = p.cards.length ? topCard(p) : undefined
    }
    const run = runAutomation(auto, st, world, s, { skipBlocks, card, piece })
    if (!run || (!run.steps.length && !run.messages.length && !run.logs.length)) return false
    if (st.flow && run.steps.some((b) => b.type === 'turn')) {
      let s2 = st
      for (let i = 0; i < run.steps.length; i++) {
        const b = run.steps[i]
        const next = applyAction(s2, { ...b, n: 0, at: '', by: '' } as TableAction)
        if (b.type === 'turn') {
          const stop = blockedBy(autos, turnEvents(st.flow, s2.turn, next.turn), s2, world)
          if (stop) {
            run.steps = run.steps.slice(0, i)
            break
          }
        }
        s2 = next
      }
    }
    runs++
    const was = st.turn
    const wasState = st
    add({ type: 'auto', id: '', name: auto.name, steps: run.steps })
    if (st.flow && st.turn !== was) {
      const evs = turnEvents(st.flow, was, st.turn)
      for (const e of evs) if (e.kind.endsWith('.end')) checked.add(e)
      queue.push(...evs)
    }
    queue.push(...placeEvents(autos, wasState, st, world, players, seat))
    return true
  }
  if (input.pressed && !fire(input.pressed, seat, false)) return { st }
  while (queue.length && runs < 20) {
    const ev = queue.shift()!
    for (const auto of triggered(autos, ev)) {
      if (runs >= 20) break
      fire(auto, ev.seat, checked.has(ev), ev)
    }
  }
  return { st }
}

/** Una partita intera fra bot, dallo stato iniziale del tavolo */
export function simulateGame(start: TableState, setup: SimSetup, first: number): SimGame {
  const { players, bots, world } = setup
  const max = setup.maxActions ?? 5000
  const count = { n: 0 }
  const rules: Record<string, number>[] = Array.from({ length: players }, () => ({}))
  const mems: BotMemory[] = Array.from({ length: players }, () => newBotMemory())
  const done = { key: '', n: 0, again: false, queue: [] as ({ press: string } | { op: TurnOp })[] }
  let stuck: string | undefined
  let st = chain(
    start,
    setup,
    first,
    { body: { type: 'turn', id: '', op: 'start', first } },
    count
  ).st
  let idle = 0
  const tell = (
    was: TableState,
    seat: number,
    kind: SimEvent['kind'],
    text: string,
    steps: TableActionBody[] = []
  ): void => {
    if (!setup.trace) return
    const ids = new Set(steps.map((x) => ('id' in x ? x.id : '')).filter(Boolean))
    const cards = was.pieces
      .filter((p) => ids.has(p.id) && p.cards.length)
      .map((p) => p.cards[p.cards.length - 1])
    setup.trace({
      round: was.turn?.round ?? 0,
      phase: (was.flow && was.turn ? flowPhases(was.flow)[was.turn.phase]?.name : '') ?? '',
      seat,
      kind,
      text,
      cards,
      totals: setup.sheet(st)?.totals ?? []
    })
  }
  while (!st.turn?.ended) {
    if (count.n > max) {
      stuck = 'too many moves'
      break
    }
    const seat = seatToMove(st, players)
    if (seat === null || !bots[seat]) {
      stuck = 'no bot to move'
      break
    }
    const tn = st.turn!
    const key = `${tn.round}:${tn.phase}:${tn.active}:${tn.step}:${seat}`
    if (done.key !== key) Object.assign(done, { key, n: 0, again: false, queue: [] })
    const ph = flowPhases(st.flow!)[tn.phase]
    const before = st
    let res: { st: TableState; blocked?: string }
    const queued = done.queue.shift()
    if (queued && 'op' in queued)
      res = chain(
        st,
        setup,
        seat,
        { body: { type: 'turn', id: '', ...queued.op } as TableActionBody },
        count
      )
    else if (queued) {
      const label = queued.press.toLowerCase()
      const b = setup.buttons.find(
        (x) => x.label.toLowerCase() === label && (x.seat === null || x.seat === seat)
      )
      const auto = setup.automations.find(
        (a) => a.name === b?.run || a.name.toLowerCase() === label
      )
      res = auto ? chain(st, setup, seat, { pressed: auto }, count) : { st }
      if (!res.blocked) {
        st = res.st
        tell(before, seat, 'press', queued.press)
      }
    } else {
      const play =
        done.n > 0 && (!done.again || done.n >= 20)
          ? null
          : botPlay(bots[seat], st, world, seat, mems[seat])
      if (play) {
        done.n++
        done.again = play.again
        rules[seat][play.rule] = (rules[seat][play.rule] ?? 0) + 1
        if (play.press) done.queue.push({ press: play.press })
        if (play.turn) done.queue.push({ op: play.turn })
        res = play.steps.length ? chain(st, setup, seat, { bot: play }, count) : { st }
        if (!res.blocked) {
          st = res.st
          tell(before, seat, 'rule', play.rule, play.steps)
        }
      } else if (ph?.mode === 'simultaneous') {
        res = chain(st, setup, seat, { body: { type: 'turn', id: '', op: 'done', seat } }, count)
      } else {
        const op: TurnOp = { op: 'step' }
        const choices = nextChoices(st.flow!, st.players ?? players, tn, op)
        const next = choices.length ? choices[world.random(choices.length)] : undefined
        res = chain(
          st,
          setup,
          seat,
          { body: { type: 'turn', id: '', op: 'step', ...(next !== undefined ? { next } : {}) } },
          count
        )
      }
    }
    if (res.blocked) {
      stuck = res.blocked
      break
    }
    st = res.st
    // niente cambia per troppe volte di fila: la partita è ferma
    idle = st === before ? idle + 1 : 0
    if (idle > 50) {
      stuck = 'stalled'
      break
    }
  }
  if (stuck) tell(st, seatToMove(st, players) ?? 0, 'stuck', stuck)
  const sheet = setup.sheet(st)
  return {
    ended: !!st.turn?.ended,
    ...(stuck ? { stuck } : {}),
    first,
    rounds: st.turn?.round ?? 0,
    totals: sheet?.totals ?? Array.from({ length: players }, () => 0),
    rows: (sheet?.rows ?? []).map((r) => ({
      label: r.label,
      values: r.values.map((v) => v ?? 0)
    })),
    rules,
    actions: count.n
  }
}

export interface SimSummary {
  games: number
  ended: number
  /** I motivi per cui le partite si sono fermate, con quante volte */
  stuck: { reason: string; count: number }[]
  rounds: { mean: number; min: number; max: number }
  seats: {
    /** Vittorie: a pari merito, la vittoria si divide */
    wins: number
    mean: number
    min: number
    max: number
    rows: Record<string, number>
    rules: Record<string, number>
  }[]
  /** Vittorie per posizione nel giro: chi comincia, chi gioca secondo… */
  byPosition: number[]
}

/** I conti di tante partite (solo quelle finite contano per punti e vittorie) */
export function summarize(games: SimGame[], players: number): SimSummary {
  const fin = games.filter((g) => g.ended)
  const stuckCount = new Map<string, number>()
  for (const g of games) if (g.stuck) stuckCount.set(g.stuck, (stuckCount.get(g.stuck) ?? 0) + 1)
  const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
  const rounds = fin.map((g) => g.rounds)
  const seats = Array.from({ length: players }, (_, k) => {
    const tot = fin.map((g) => g.totals[k] ?? 0)
    const rows: Record<string, number> = {}
    const labels = [...new Set(fin.flatMap((g) => g.rows.map((r) => r.label)))]
    for (const l of labels)
      rows[l] = mean(fin.map((g) => g.rows.find((r) => r.label === l)?.values[k] ?? 0))
    const ruleCount: Record<string, number> = {}
    for (const g of games)
      for (const [r, n] of Object.entries(g.rules[k] ?? {})) ruleCount[r] = (ruleCount[r] ?? 0) + n
    return {
      wins: 0,
      mean: mean(tot),
      min: tot.length ? Math.min(...tot) : 0,
      max: tot.length ? Math.max(...tot) : 0,
      rows,
      rules: ruleCount
    }
  })
  const byPosition = Array.from({ length: players }, () => 0)
  for (const g of fin) {
    const top = Math.max(...g.totals)
    const winners = g.totals.map((v, k) => (v === top ? k : -1)).filter((k) => k >= 0)
    for (const k of winners) {
      seats[k].wins += 1 / winners.length
      byPosition[(k - g.first + players) % players] += 1 / winners.length
    }
  }
  return {
    games: games.length,
    ended: fin.length,
    stuck: [...stuckCount]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    rounds: {
      mean: mean(rounds),
      min: rounds.length ? Math.min(...rounds) : 0,
      max: rounds.length ? Math.max(...rounds) : 0
    },
    seats,
    byPosition
  }
}
