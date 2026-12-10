// Le automazioni del tavolo di gioco: un nome, i trigger (`on`), le condizioni (`if`) e le azioni,
// una per riga. Qui c'è la lettura delle righe e l'esecuzione: un'automazione non cambia il tavolo
// da sé, produce le mosse normali che farebbe un giocatore (prendere, spostare, girare…), che
// finiscono tutte in un'unica azione `auto` del log. Così annulla e replay funzionano come sempre.

import { evaluateFormula } from './model/formula'
import {
  applyAction,
  pieceById,
  topCard,
  type TableAction,
  type TableCard,
  type TableActionBody,
  type TablePiece,
  type TableState
} from './table'
import { flowPhases, type TableFlow, type TurnOp, type TurnState } from './tableTurns'
import { countPieces, pieceMatches, type ScoreWorld } from './tableScore'

/** Quando scatta un'automazione */
export type TriggerKind =
  | 'game.start'
  | 'game.end'
  | 'round.start'
  | 'round.end'
  | 'turn.start'
  | 'turn.end'
  | 'phase.start'
  | 'phase.end'
  | 'step.start'
  | 'step.end'
  | 'enter'
  | 'leave'
  | 'counter'
  | 'deck.empty'
  | 'button'

/** I trigger che guardano un posto o un pezzo (`on enter @mercato`) */
export const PLACE_TRIGGERS: TriggerKind[] = ['enter', 'leave', 'counter', 'deck.empty']

export const TRIGGERS: TriggerKind[] = [
  'game.start',
  'game.end',
  'round.start',
  'round.end',
  'turn.start',
  'turn.end',
  'phase.start',
  'phase.end',
  'step.start',
  'step.end',
  'enter',
  'leave',
  'counter',
  'deck.empty',
  'button'
]

export interface Trigger {
  kind: TriggerKind
  /** Per fasi e passi: quale (vuoto = tutti) */
  name?: string
  /** enter, leave, counter, deck.empty: il posto o il pezzo (`@nome`) */
  ref?: string
}

type Cmp = '=' | '!=' | '>' | '<' | '>=' | '<='

/** Una condizione: un numero letto dal tavolo confrontato con un altro */
export interface AutoCond {
  subject:
    'empty' | 'count' | 'placed' | 'round' | 'hand' | 'counter' | 'players' | 'score' | 'variant'
  ref?: string
  /** placed: da quando si contano le carte arrivate (manca = dall'inizio del passo) */
  since?: 'turn' | 'phase' | 'round' | 'game'
  /** count, empty, placed: solo i pezzi che passano i filtri (set=, tag=, face=, shape=, color=, colonna=valore) */
  filters?: Record<string, string>
  /** score: la riga del foglio (manca = il totale); variant: la voce o l'interruttore */
  label?: string
  cmp: Cmp
  value: number
  /**
   * Un calcolo al posto del numero: campi come `{round}`, `{players}`, `{seat}`, `{score}`,
   * `{@segnalino}`, le variabili del progetto, e le formule di Stella con `=` davanti
   */
  expr?: string
}

/** Un'azione dell'automazione, come scritta: il verbo, i riferimenti, le opzioni */
export interface AutoStep {
  verb:
    | 'refill'
    | 'deal'
    | 'move'
    | 'flip'
    | 'rotate'
    | 'lock'
    | 'unlock'
    | 'raise'
    | 'lower'
    | 'shuffle'
    | 'counter'
    | 'roll'
    | 'log'
    | 'message'
    | 'block'
    | 'next step'
    | 'end turn'
    | 'end game'
  ref?: string
  n?: number
  text?: string
  opts: Record<string, string>
}

export interface Automation {
  name: string
  on: Trigger[]
  ask: boolean
  conds: AutoCond[]
  steps: AutoStep[]
  /** Le righe com'erano scritte (senza rientro), per riscriverle uguali */
  lines: string[]
}

/** Le parole di una riga: le virgolette tengono insieme un testo */
function words(line: string): { text: string; quoted: boolean }[] | null {
  const out: { text: string; quoted: boolean }[] = []
  // chiave="testo con spazi" resta una parola sola (chiave=testo con spazi)
  const re = /([^\s"=]+=)"((?:[^"\\]|\\.)*)"|"((?:[^"\\]|\\.)*)"|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(line))) {
    if (m[1] !== undefined) {
      out.push({ text: m[1] + m[2].replace(/\\(["\\])/g, '$1'), quoted: false })
      continue
    }
    if (m[3] !== undefined) out.push({ text: m[3].replace(/\\(["\\])/g, '$1'), quoted: true })
    else if (m[4].startsWith('"')) return null
    else out.push({ text: m[4], quoted: false })
  }
  return out
}

const REF = /^@[\p{L}\p{N}_-]+$/u
const CMPS: Cmp[] = ['>=', '<=', '!=', '=', '>', '<']

/** Legge una riga dentro un'automazione; null se non si capisce */
export function parseAutoLine(a: Automation, line: string): boolean {
  const w = words(line)
  if (!w?.length || w[0].quoted) return false
  const head = w[0].text.toLowerCase()
  const rest = w.slice(1)
  const plain = rest.filter((x) => !x.quoted).map((x) => x.text)
  const text = rest.find((x) => x.quoted)?.text
  const opts: Record<string, string> = {}
  const free: string[] = []
  for (const p of plain) {
    const kv = /^([\p{L}\p{N}_]+)=(.+)$/su.exec(p)
    if (kv) opts[kv[1].toLowerCase()] = kv[2]
    else free.push(p)
  }
  if (head === 'on') {
    const kind = free[0]?.toLowerCase() as TriggerKind
    if (!TRIGGERS.includes(kind) || Object.keys(opts).length) return false
    if (PLACE_TRIGGERS.includes(kind)) {
      if (free.length !== 2 || !REF.test(free[1]) || text !== undefined) return false
      a.on.push({ kind, ref: free[1] })
      return true
    }
    if (free.length !== 1) return false
    a.on.push({ kind, ...(text ? { name: text } : {}) })
    return true
  }
  if (head === 'ask') {
    if (rest.length) return false
    a.ask = true
    return true
  }
  if (head === 'if') {
    const subject = free[0]?.toLowerCase()
    const needsRef =
      subject === 'empty' || subject === 'count' || subject === 'placed' || subject === 'counter'
    const ref = needsRef ? free[1] : undefined
    if (needsRef && !REF.test(ref ?? '')) return false
    const tail = free.slice(needsRef ? 2 : 1)
    let cmp: Cmp = '>'
    let value = 0
    let expr: string | undefined
    if (tail.length) {
      // `> 3`, `>3`, oppure un calcolo: `< 6 + {round}`, `>= =MAX(2; {players})`
      const joined = tail.join(' ').trim()
      const op = CMPS.find((c) => joined.startsWith(c))
      if (!op) return false
      cmp = op
      const right = joined.slice(op.length).trim()
      if (!right) return false
      value = Number(right)
      if (!Number.isFinite(value)) {
        value = 0
        expr = right
      }
    }
    if (
      ![
        'empty',
        'count',
        'placed',
        'round',
        'hand',
        'counter',
        'players',
        'score',
        'variant'
      ].includes(subject ?? '')
    )
      return false
    if (text !== undefined && subject !== 'score' && subject !== 'variant') return false
    if (subject === 'variant' && !text?.trim()) return false
    // placed @posto since=turn|phase|round|game: le carte arrivate da quel momento, non solo nel passo
    const { since: sinceOpt, ...filters } = opts
    const since = sinceOpt?.toLowerCase()
    const filtered = subject === 'count' || subject === 'empty' || subject === 'placed'
    if (Object.keys(filters).length && !filtered) return false
    if (
      since !== undefined &&
      (subject !== 'placed' || !['step', 'turn', 'phase', 'round', 'game'].includes(since))
    )
      return false
    a.conds.push({
      subject: subject as AutoCond['subject'],
      ...(ref ? { ref } : {}),
      ...(since && since !== 'step' ? { since: since as AutoCond['since'] } : {}),
      ...(Object.keys(filters).length ? { filters } : {}),
      ...(text !== undefined ? { label: text } : {}),
      cmp,
      value,
      ...(expr !== undefined ? { expr } : {})
    })
    return true
  }
  const two = `${head} ${free[0]?.toLowerCase() ?? ''}`
  if (two === 'next step' || two === 'end turn' || two === 'end game') {
    if (free.length !== 1) return false
    a.steps.push({ verb: two, opts })
    return true
  }
  if (head === 'log' || head === 'message' || head === 'block') {
    if (!text) return false
    a.steps.push({ verb: head, text, opts })
    return true
  }
  if (head === 'deal') {
    const n = Number(free[0])
    if (!Number.isInteger(n) || n < 1 || !REF.test(opts.from ?? '')) return false
    a.steps.push({
      verb: 'deal',
      n,
      ...(text ? { text } : {}),
      opts: { ...opts, ...(free.includes('each') ? { each: 'yes' } : {}) }
    })
    return true
  }
  if (['lock', 'unlock', 'raise', 'lower', 'rotate'].includes(head)) {
    // `each`: il posto di ogni giocatore, non solo quello di turno
    const each = free.includes('each')
    const args = free.filter((w) => w !== 'each')
    const ref = args[0]
    if (!REF.test(ref ?? '') || args.length > (head === 'rotate' ? 2 : 1)) return false
    // rotate @posto 90: gradi in senso orario (-90 antiorario), 90 se mancano
    const deg = head === 'rotate' ? (args[1] ?? '90') : undefined
    if (deg !== undefined && !/^-?\d+$/.test(deg)) return false
    a.steps.push({
      verb: head as AutoStep['verb'],
      ref,
      ...(deg ? { text: deg } : {}),
      opts: { ...opts, ...(each ? { each: 'yes' } : {}) }
    })
    return true
  }
  if (['refill', 'move', 'flip', 'shuffle', 'counter', 'roll'].includes(head)) {
    const ref = free[0]
    if (!REF.test(ref ?? '')) return false
    if (head === 'refill' && !REF.test(opts.from ?? '')) return false
    if (head === 'move' && !REF.test(opts.to ?? '')) return false
    let n: number | undefined
    if (head === 'counter') {
      const v = free[1] ?? ''
      if (!COUNTER_DELTA.test(v)) return false
      a.steps.push({ verb: 'counter', ref, text: v, opts })
      return true
    }
    if (free.length > 1) return false
    if (opts.count !== undefined && opts.count !== 'all') {
      n = Number(opts.count)
      if (!Number.isInteger(n) || n < 1) return false
    }
    a.steps.push({ verb: head as AutoStep['verb'], ref, ...(n ? { n } : {}), opts })
    return true
  }
  return false
}

/** Di quanto cambia un segnalino: +1, -2, =0, oppure un campo: -{card.costo} */
export const COUNTER_DELTA = /^[+=-]?(\d+|\{[^{}\s]+\})$/

export const newAutomation = (name: string): Automation => ({
  name,
  on: [],
  ask: false,
  conds: [],
  steps: [],
  lines: []
})

// ——— cosa succede nei turni ———

/** Un momento della partita che può far scattare automazioni */
export interface TurnEvent {
  kind: TriggerKind
  name?: string
  /** Il giocatore di cui si parla (turno, passo) o quello di turno */
  seat: number | null
  /** enter, leave, counter, deck.empty: il posto o il pezzo dell'automazione */
  ref?: string
  /** enter, leave: la carta entrata o uscita (la prima, se sono più d'una), per `{card.campo}` */
  card?: TableCard
}

/** I momenti tra un punto della partita e il successivo, nell'ordine in cui accadono */
export function turnEvents(
  flow: TableFlow,
  was: TurnState | undefined,
  now: TurnState | undefined
): TurnEvent[] {
  if (!now || was === now) return []
  const ph = flowPhases(flow)
  const out: TurnEvent[] = []
  const stepName = (t: TurnState): string | undefined => {
    const p = ph[t.phase]
    return p?.mode === 'turn' ? p.steps[t.step] : undefined
  }
  // le fasi automatiche passano subito: si fanno scattare lo stesso, per le loro automazioni
  const autoPhases = (from: number, to: number, seat: number | null): void => {
    for (let k = from; k < to; k++)
      if (ph[k]?.mode === 'auto' && ph[k].name) {
        out.push({ kind: 'phase.start', name: ph[k].name, seat })
        out.push({ kind: 'phase.end', name: ph[k].name, seat })
      }
  }
  if (!was) {
    out.push({ kind: 'game.start', seat: now.first })
    out.push({ kind: 'round.start', seat: now.active ?? now.first })
    autoPhases(0, now.phase, now.active ?? now.first)
    if (ph[now.phase]?.name)
      out.push({ kind: 'phase.start', name: ph[now.phase].name, seat: now.active })
    if (now.active !== null) {
      out.push({ kind: 'turn.start', seat: now.active })
      const st = stepName(now)
      if (st) out.push({ kind: 'step.start', name: st, seat: now.active })
    }
    return out
  }
  const roundChanged = was.round !== now.round || now.ended
  const phaseChanged = roundChanged || was.phase !== now.phase
  const turnChanged = phaseChanged || was.active !== now.active
  const stepChanged = turnChanged || was.step !== now.step
  if (was.active !== null && stepChanged) {
    const st = stepName(was)
    if (st) out.push({ kind: 'step.end', name: st, seat: was.active })
  }
  if (was.active !== null && turnChanged) out.push({ kind: 'turn.end', seat: was.active })
  if (phaseChanged && ph[was.phase]?.name)
    out.push({ kind: 'phase.end', name: ph[was.phase].name, seat: was.active })
  if (phaseChanged) autoPhases(was.phase + 1, roundChanged ? ph.length : now.phase, was.active)
  if (roundChanged) out.push({ kind: 'round.end', seat: was.active ?? was.first })
  if (now.ended) {
    out.push({ kind: 'game.end', seat: null })
    return out
  }
  if (roundChanged) out.push({ kind: 'round.start', seat: now.active ?? now.first })
  if (roundChanged) autoPhases(0, now.phase, now.active ?? now.first)
  if (phaseChanged && ph[now.phase]?.name)
    out.push({ kind: 'phase.start', name: ph[now.phase].name, seat: now.active })
  if (now.active !== null && turnChanged) out.push({ kind: 'turn.start', seat: now.active })
  if (now.active !== null && stepChanged) {
    const st = stepName(now)
    if (st) out.push({ kind: 'step.start', name: st, seat: now.active })
  }
  return out
}

/** Le automazioni che scattano in quel momento, nell'ordine dello schema */
export const triggered = (autos: Automation[], ev: TurnEvent): Automation[] =>
  autos.filter((a) =>
    a.on.some(
      (o) => o.kind === ev.kind && (!o.name || o.name === ev.name) && (!o.ref || o.ref === ev.ref)
    )
  )

/**
 * Se un passaggio di turno è vietato: un'automazione con `block` che scatta alla fine del momento
 * che si lascia (passo, turno, fase, round) e le cui condizioni valgono sullo stato di adesso.
 * Dà il testo del blocco, o null se si può andare avanti.
 */
export function blockedBy(
  autos: Automation[],
  events: TurnEvent[],
  state: TableState,
  world: AutoWorld
): string | null {
  for (const ev of events) {
    if (!ev.kind.endsWith('.end')) continue
    for (const a of triggered(autos, ev)) {
      const b = a.steps.find((st) => st.verb === 'block')
      if (!b || !autoReady(a, state, world, ev.seat)) continue
      return fillText(b.text ?? a.name, state, world, ev.seat)
    }
  }
  return null
}

// ——— esecuzione ———

export interface AutoBox {
  x: number
  y: number
  w: number
  h: number
  cx: number
  cy: number
  rotate: number
  /** La faccia che la casella vuole (fill), se la dice */
  faceUp?: boolean
  /** Le regole della casella: accetta questa carta? (manca = tutte) */
  ok?: (card: TableCard) => boolean
}

/** Un posto nominato dello schema, per il posto di un giocatore */
export type AutoPlace =
  | { kind: 'cells'; cells: AutoBox[] }
  | { kind: 'zone'; box: AutoBox }
  /** Un pezzo con quel nome (mazzo, riserva, segnalino, dado) e dove sta all'inizio */
  | { kind: 'piece'; name: string; home?: { x: number; y: number } }

/** Quello che l'esecuzione chiede al tavolo disegnato */
export interface AutoWorld {
  place(ref: string, seat: number | null): AutoPlace | null
  /** Le aree nascoste di un giocatore (mano…), nell'ordine dello schema */
  hands(seat: number): { name: string; zone: string }[]
  /** Numero a caso tra 0 e n-1 */
  random(n: number): number
  /** Il nome di un giocatore, per `{player}` nei testi */
  seatName?(seat: number): string
  /** Il punteggio di un giocatore in quello stato: una riga del foglio o il totale */
  score?(s: TableState, seat: number, label?: string): number
  /** Il valore di una variabile del progetto (testo o valore), per `{nome}` nei testi */
  variable?(name: string): string | undefined
  /** Una voce o un interruttore delle varianti scelto per questa partita */
  variant?(name: string): boolean
  /** Le aree e i dati delle carte, per i posti @table/@common/@area e i filtri di lock e simili */
  pieces?: Pick<ScoreWorld, 'areas' | 'field' | 'tags'>
}

/**
 * Un testo di `message`, `log` o `block` con i campi al loro posto: `{player}`, `{round}`,
 * `{players}`, `{phase}`, `{step}`, `{score}` (il totale del giocatore), `{@nome}` (un segnalino o
 * un dado) e `{nome}` di una variabile del progetto; quelli che non conosce restano come sono
 */
export function fillText(
  text: string,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  card?: TableCard
): string {
  return text.replace(/\{([^{}]+)\}/g, (all, raw: string) => {
    const name = raw.trim()
    // {card.campo}: un campo della carta entrata o uscita (colonna del foglio o livello del template)
    const cf = /^card\.(.+)$/i.exec(name)
    if (cf) return (card && world.pieces?.field(card, cf[1].trim())) ?? all
    const turn = s.turn
    const phase = turn && s.flow ? s.flow.phases[turn.phase] : undefined
    switch (name) {
      case 'player':
        return seat !== null && world.seatName ? world.seatName(seat) : all
      case 'round':
        return turn ? String(turn.round) : all
      case 'players':
        return String(s.players ?? 1)
      case 'phase':
        return phase?.name ?? all
      case 'step':
        return phase?.steps[turn!.step] ?? all
      case 'score':
        return seat !== null && world.score ? String(world.score(s, seat)) : all
    }
    if (name.startsWith('@')) {
      const place = world.place(name, seat)
      const p = place?.kind === 'piece' ? s.pieces.find((q) => q.name === place.name) : undefined
      return p?.value !== undefined ? String(p.value) : all
    }
    return world.variable?.(name) ?? all
  })
}

export interface AutoRun {
  steps: TableActionBody[]
  messages: string[]
  /** Righe da scrivere solo nel log */
  logs: string[]
}

const inBox = (p: TablePiece, b: AutoBox): boolean =>
  !p.zone && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h

const isCard = (p: TablePiece): boolean =>
  (p.kind === 'card' || p.kind === 'deck') && !p.cards[0]?.set.startsWith('@')

/** Le carte (e i mazzi) che stanno in un posto: caselle o zona, dalla più bassa */
function cardsIn(s: TableState, place: AutoPlace | null): TablePiece[] {
  if (!place) return []
  if (place.kind === 'cells')
    return s.pieces.filter((p) => isCard(p) && place.cells.some((c) => inBox(p, c)))
  if (place.kind === 'zone') return s.pieces.filter((p) => isCard(p) && inBox(p, place.box))
  return s.pieces.filter((p) => p.name === place.name && !p.zone)
}

/** Tutti i pezzi di un posto (carte, mazzi, pedine, segnalini…), fuori dalle mani */
function piecesIn(s: TableState, place: AutoPlace | null): TablePiece[] {
  if (!place) return []
  const out = s.pieces.filter((p) => !p.zone)
  if (place.kind === 'cells') return out.filter((p) => place.cells.some((c) => inBox(p, c)))
  if (place.kind === 'zone') return out.filter((p) => inBox(p, place.box))
  return out.filter((p) => p.name === place.name)
}

/** Il mazzo con quel nome, se è ancora al suo posto (una carta presa da lì non lo è più) */
function deckOf(s: TableState, place: AutoPlace | null): TablePiece | undefined {
  if (place?.kind !== 'piece') return undefined
  return s.pieces.find(
    (p) =>
      p.name === place.name &&
      !p.zone &&
      (p.kind === 'deck' ||
        (p.kind === 'card' &&
          (!place.home || (Math.abs(p.x - place.home.x) < 1 && Math.abs(p.y - place.home.y) < 1))))
  )
}

const emptyCells = (
  s: TableState,
  place: AutoPlace | null,
  /** Con dei filtri: vuota = senza un pezzo che li passa */
  match?: (p: TablePiece) => boolean
): AutoBox[] =>
  place?.kind === 'cells'
    ? place.cells.filter(
        (c) => !s.pieces.some((p) => (match ? match(p) : isCard(p)) && !p.zone && inBox(p, c))
      )
    : []

/** I filtri di una condizione come prova su un pezzo; senza filtri undefined */
const matcher = (c: AutoCond, world: AutoWorld): ((p: TablePiece) => boolean) | undefined =>
  c.filters && world.pieces ? (p) => pieceMatches(p, c.filters!, world.pieces!) : undefined

/** Il numero che una condizione legge dal tavolo */
function measure(c: AutoCond, s: TableState, world: AutoWorld, seat: number | null): number {
  switch (c.subject) {
    case 'round':
      return s.turn?.round ?? 0
    case 'players':
      return s.players ?? 1
    case 'variant':
      return world.variant?.(c.label ?? '') ? 1 : 0
    case 'score':
      return seat === null ? 0 : (world.score?.(s, seat, c.label) ?? 0)
    case 'empty':
      return emptyCells(s, world.place(c.ref!, seat), matcher(c, world)).length
    case 'count': {
      // come COUNT dei punteggi: anche @area, @hand, @common, @table, pedine e pezzi delle riserve
      if (world.pieces) {
        const n = countPieces(
          s,
          {
            ...world.pieces,
            place: (ref, who) => world.place(ref.startsWith('@') ? ref : `@${ref}`, who)
          },
          c.ref!,
          seat,
          c.filters ?? {}
        )
        return n ?? 0
      }
      const place = world.place(c.ref!, seat)
      return cardsIn(s, place).reduce(
        (n, p) => n + (p.kind === 'supply' ? (p.count ?? 0) : p.cards.length),
        0
      )
    }
    case 'placed': {
      // le carte arrivate nel posto da quando è iniziato il passo (o il turno, la fase, il giro, la partita)
      const place = world.place(c.ref!, seat)
      const mark = (c.since ? s.marks?.[c.since] : s.mark) ?? s.mark ?? {}
      const before = new Set(
        cardsIn(
          {
            ...s,
            pieces: s.pieces.map((p) =>
              mark[p.id] ? { ...p, ...mark[p.id] } : { ...p, x: -1e9, y: -1e9 }
            )
          },
          place
        ).map((p) => p.id)
      )
      const match = matcher(c, world)
      return cardsIn(s, place)
        .filter((p) => !before.has(p.id) && (!match || match(p)))
        .reduce((n, p) => n + p.cards.length, 0)
    }
    case 'counter': {
      const place = world.place(c.ref!, seat)
      const p = place?.kind === 'piece' ? s.pieces.find((q) => q.name === place.name) : undefined
      return p?.value ?? 0
    }
    case 'hand': {
      if (seat === null) return 0
      const zones = new Set(world.hands(seat).map((h) => h.zone))
      return s.pieces.filter((p) => p.zone && zones.has(p.zone)).length
    }
  }
}

/** Il numero con cui una condizione confronta: quello scritto, o il calcolo fatto adesso */
function target(
  c: AutoCond,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  card?: TableCard
): number {
  if (c.expr === undefined) return c.value
  const text = fillText(c.expr, s, world, seat, card)
  const r = evaluateFormula(text, { seat: seat === null ? '0' : String(seat + 1) })
  const n = Number(r.value)
  return Number.isFinite(n) ? n : NaN
}

function compare(a: number, cmp: Cmp, b: number): boolean {
  switch (cmp) {
    case '=':
      return a === b
    case '!=':
      return a !== b
    case '>':
      return a > b
    case '<':
      return a < b
    case '>=':
      return a >= b
    case '<=':
      return a <= b
  }
}

/** Le condizioni dell'automazione, tutte vere */
export const autoReady = (
  a: Automation,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  card?: TableCard
): boolean =>
  a.conds.every((c) => compare(measure(c, s, world, seat), c.cmp, target(c, s, world, seat, card)))

// ——— cosa succede nei posti ———

/** Quanti pezzi (le carte di un mazzo una per una) ci sono in un posto, e quali */
function contents(
  s: TableState,
  place: AutoPlace | null
): { ids: Set<string>; units: number; sizes: Map<string, number> } {
  const ps = !place
    ? []
    : place.kind === 'piece'
      ? s.pieces.filter((p) => p.name === place.name && !p.zone)
      : s.pieces.filter((p) =>
          place.kind === 'cells' ? place.cells.some((c) => inBox(p, c)) : inBox(p, place.box)
        )
  const size = (p: TablePiece): number => (p.kind === 'supply' ? (p.count ?? 0) : p.cards.length)
  return {
    ids: new Set(ps.map((p) => p.id)),
    units: ps.reduce((n, p) => n + size(p), 0),
    sizes: new Map(ps.map((p) => [p.id, size(p)]))
  }
}

/**
 * I momenti che una mossa fa scattare nei posti delle automazioni: un pezzo entrato o uscito
 * (`enter`, `leave`), un segnalino cambiato (`counter`), un mazzo finito (`deck.empty`). Per un posto
 * di un giocatore, il momento è suo; per uno comune, di chi è di turno (se no di chi ha mosso).
 */
export function placeEvents(
  autos: Automation[],
  was: TableState,
  now: TableState,
  world: AutoWorld,
  players: number,
  mover: number | null
): TurnEvent[] {
  if (was.pieces === now.pieces) return []
  const out: TurnEvent[] = []
  const common = now.turn?.active ?? mover
  const seen = new Set<string>()
  for (const a of autos)
    for (const o of a.on) {
      if (!o.ref || !PLACE_TRIGGERS.includes(o.kind)) continue
      const key = `${o.kind} ${o.ref}`
      if (seen.has(key)) continue
      seen.add(key)
      // ogni posto diverso una volta: quello di ogni giocatore, o quello comune
      const places = new Map<string, { place: AutoPlace; seat: number | null }>()
      for (let seat = 0; seat < Math.max(1, players); seat++) {
        const place = world.place(o.ref, seat)
        if (!place) continue
        const id = JSON.stringify(place)
        const shared = places.get(id)
        if (shared) shared.seat = common
        else places.set(id, { place, seat })
      }
      for (const { place, seat } of places.values()) {
        let fired: boolean
        let card: TableCard | undefined
        if (o.kind === 'enter' || o.kind === 'leave') {
          const before = contents(was, place)
          const after = contents(now, place)
          // la carta: un pezzo nuovo (o andato via), se no quella in cima al mazzo cresciuto (o calato)
          const [from, to] = o.kind === 'enter' ? [before, after] : [after, before]
          const moved = [...to.ids].find((id) => !from.ids.has(id))
          const grown = moved
            ? undefined
            : [...to.ids].find((id) => (to.sizes.get(id) ?? 0) > (from.sizes.get(id) ?? 0))
          const id = moved ?? grown
          const piece = id ? pieceById(o.kind === 'enter' ? now : was, id) : undefined
          if (piece?.cards.length) card = topCard(piece)
          fired =
            !!moved ||
            (o.kind === 'enter' ? after.units > before.units : after.units < before.units)
        } else if (o.kind === 'counter') {
          const name = place.kind === 'piece' ? place.name : null
          const v = (st: TableState): number | undefined =>
            st.pieces.find((p) => p.name === name)?.value
          fired = !!name && v(was) !== v(now)
        } else fired = !!deckOf(was, place) && !deckOf(now, place)
        if (fired) out.push({ kind: o.kind, ref: o.ref, seat, ...(card ? { card } : {}) })
      }
    }
  return out
}

/** Le automazioni hanno trigger sui posti: ogni mossa va controllata */
export const watchesPlaces = (autos: Automation[] | undefined): boolean =>
  !!autos?.some((a) => a.on.some((o) => PLACE_TRIGGERS.includes(o.kind)))

/** Un ordine a caso di n elementi (Fisher-Yates) */
function shuffled(n: number, random: (n: number) => number): number[] {
  const order = Array.from({ length: n }, (_, k) => k)
  for (let i = n - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/**
 * Esegue un'automazione sullo stato: le mosse che produce, gli avvisi e le righe di log. Le
 * condizioni si controllano prima; false = non fa niente (null).
 */
export function runAutomation(
  a: Automation,
  state: TableState,
  world: AutoWorld,
  seat: number | null,
  opts: { skipBlocks?: boolean; card?: TableCard } = {}
): AutoRun | null {
  const card = opts.card
  if (!autoReady(a, state, world, seat, card)) return null
  let s = state
  const steps: TableActionBody[] = []
  const messages: string[] = []
  const logs: string[] = []
  const push = (b: TableActionBody): boolean => {
    const next = applyAction(s, { ...b, n: 0, at: '', by: '' } as TableAction)
    if (next === s) return false
    steps.push(b)
    s = next
    return true
  }
  const turn = (op: TurnOp): void => {
    push({ type: 'turn', id: '', ...op } as TableActionBody)
  }
  /** Rimette nel mazzo le carte di una zona (scarti), coperte e mescolate */
  const reshuffle = (deckPlace: AutoPlace, zoneRef: string): boolean => {
    if (deckPlace.kind !== 'piece' || !deckPlace.home) return false
    const pile = cardsIn(s, world.place(zoneRef, seat))
    if (!pile.length) return false
    const cards = pile.flatMap((p) => (p.faceUp ? [...p.cards].reverse() : p.cards))
    return push({
      type: 'gather',
      id: '',
      name: deckPlace.name,
      ids: pile.map((p) => p.id),
      x: deckPlace.home.x,
      y: deckPlace.home.y,
      order: shuffled(cards.length, world.random)
    } as TableActionBody)
  }
  /** La carta in cima al mazzo, posata in x, y con la faccia chiesta */
  const drawTo = (
    deckPlace: AutoPlace,
    x: number,
    y: number,
    faceUp: boolean | undefined,
    again?: string
  ): boolean => {
    let d = deckOf(s, deckPlace)
    if (!d && again && reshuffle(deckPlace, again)) d = deckOf(s, deckPlace)
    if (!d) return false
    let id: string
    if (d.kind === 'deck') {
      if (!push({ type: 'take', id: d.id, x, y })) return false
      id = s.pieces[s.pieces.length - 1].id
    } else {
      if (!push({ type: 'move', id: d.id, x, y })) return false
      id = d.id
    }
    const p = pieceById(s, id)
    if (p && faceUp !== undefined && p.faceUp !== faceUp) push({ type: 'flip', id })
    return true
  }
  /** Il testo con i campi al loro posto, sullo stato di quel momento */
  const say = (text: string): string => fillText(text, s, world, seat, card)
  const face = (o: Record<string, string>): boolean | undefined =>
    o.face === 'up' ? true : o.face === 'down' ? false : undefined

  for (const st of a.steps) {
    const place = st.ref ? world.place(st.ref, seat) : null
    /**
     * I pezzi del posto che passano i filtri; con `each` quelli del posto di ogni giocatore. Posti
     * speciali: @table (tutto il tavolo), @common (le aree comuni), @area (le aree del giocatore)
     */
    const everyone = (): TablePiece[] => {
      if (!st.ref) return []
      const { each, ...filters } = st.opts
      const name = st.ref.slice(1).toLowerCase()
      const onTable = s.pieces.filter((p) => !p.zone)
      const inAreas = (who: number | null): TablePiece[] => {
        const boxes = world.pieces?.areas(who) ?? []
        return onTable.filter((p) => boxes.some((b) => inBox(p, b)))
      }
      const seats = each === 'yes' ? Array.from({ length: s.players ?? 1 }, (_, k) => k) : [seat]
      const seen = new Map<string, TablePiece>()
      for (const who of seats) {
        const list =
          name === 'table'
            ? onTable
            : name === 'common'
              ? inAreas(null)
              : name === 'area'
                ? who === null
                  ? []
                  : inAreas(who)
                : piecesIn(s, who === seat ? place : world.place(st.ref, who))
        for (const p of list) seen.set(p.id, p)
      }
      const all = [...seen.values()]
      return world.pieces ? all.filter((p) => pieceMatches(p, filters, world.pieces!)) : all
    }
    switch (st.verb) {
      case 'log':
        logs.push(say(st.text ?? ''))
        break
      // un blocco, quando non ferma niente (es. all'inizio di un passo), avvisa e basta
      case 'message':
        messages.push(say(st.text ?? ''))
        break
      case 'block':
        // dopo una fine già controllata (blockedBy) il blocco non dice più niente
        if (!opts.skipBlocks) messages.push(say(st.text ?? ''))
        break
      case 'next step':
        turn({ op: 'step' })
        break
      case 'end turn':
        turn({ op: 'end' })
        break
      case 'end game':
        turn({ op: 'finish' })
        break
      case 'refill': {
        const from = world.place(st.opts.from, seat)
        if (!from) break
        for (const c of emptyCells(s, place))
          if (!drawTo(from, c.cx, c.cy, face(st.opts) ?? c.faceUp, st.opts.reshuffle)) break
        break
      }
      case 'deal': {
        const from = world.place(st.opts.from, seat)
        if (!from || seat === null) break
        const players = s.players ?? 1
        const seats =
          st.opts.each === 'yes'
            ? Array.from({ length: players }, (_, k) => (seat + k) % players)
            : [seat]
        for (const who of seats) {
          const hands = world.hands(who)
          const hand = (st.text ? hands.find((h) => h.name === st.text) : undefined) ?? hands[0]
          if (!hand) continue
          for (let k = 0; k < (st.n ?? 1); k++) {
            let d = deckOf(s, from)
            if (!d && st.opts.reshuffle && reshuffle(from, st.opts.reshuffle)) d = deckOf(s, from)
            if (!d) break
            push({ type: 'draw', id: d.id, zone: hand.zone, count: 1 })
          }
        }
        break
      }
      case 'move': {
        const to = world.place(st.opts.to, seat)
        if (!to) break
        const max = st.n ?? Infinity
        let moved = 0
        // da un mazzo si prendono le carte in cima, da caselle e zone le carte che ci stanno
        const next = (): TablePiece | undefined => {
          if (place?.kind === 'piece') {
            const d = deckOf(s, place)
            if (!d) return undefined
            if (d.kind === 'card') return d
            const before = s
            if (!push({ type: 'take', id: d.id, x: d.x, y: d.y })) return undefined
            return s === before ? undefined : s.pieces[s.pieces.length - 1]
          }
          return cardsIn(s, place).find((p) => p.kind === 'card')
        }
        while (moved < max) {
          const p = next()
          if (!p) break
          moved++
          const f = face(st.opts)
          if (to.kind === 'piece') {
            const d = deckOf(s, to)
            if (d) {
              if (f !== undefined && p.faceUp !== f) push({ type: 'flip', id: p.id })
              push({ type: 'stack', id: p.id, onto: d.id })
            } else if (to.home) {
              push({ type: 'move', id: p.id, x: to.home.x, y: to.home.y })
              if (f !== undefined && p.faceUp !== f) push({ type: 'flip', id: p.id })
            }
          } else if (to.kind === 'zone') {
            const there = cardsIn(s, to).find((q) => q.id !== p.id)
            if (f !== undefined && pieceById(s, p.id)?.faceUp !== f)
              push({ type: 'flip', id: p.id })
            if (there) push({ type: 'stack', id: p.id, onto: there.id })
            else push({ type: 'move', id: p.id, x: to.box.cx, y: to.box.cy })
          } else {
            const c = emptyCells(s, to)[0]
            if (!c) break
            push({ type: 'move', id: p.id, x: c.cx, y: c.cy })
            const want = f ?? c.faceUp
            if (want !== undefined && pieceById(s, p.id)?.faceUp !== want)
              push({ type: 'flip', id: p.id })
          }
        }
        break
      }
      case 'flip': {
        const want = face(st.opts)
        for (const p of cardsIn(s, place))
          if (want === undefined || p.faceUp !== want) push({ type: 'flip', id: p.id })
        break
      }
      case 'lock':
      case 'unlock': {
        const locked = st.verb === 'lock'
        for (const p of everyone())
          if (!!p.locked !== locked) push({ type: 'lock', id: p.id, locked })
        break
      }
      case 'rotate': {
        const deg = Number(st.text ?? 90)
        if (deg % 360) for (const p of everyone()) push({ type: 'rotate', id: p.id, deg })
        break
      }
      case 'raise':
      case 'lower':
        for (const p of everyone()) push({ type: st.verb, id: p.id })
        break
      case 'shuffle': {
        const d = deckOf(s, place)
        if (d && d.cards.length > 1)
          push({ type: 'shuffle', id: d.id, order: shuffled(d.cards.length, world.random) })
        break
      }
      case 'counter': {
        const p =
          place?.kind === 'piece'
            ? s.pieces.find((q) => q.name === place.name && q.kind === 'counter')
            : undefined
        if (!p) break
        // +n, -n, =n; n può essere un campo: -{card.costo}
        const m = /^([=+-]?)(.*)$/.exec(say(st.text ?? '+0').trim())!
        const n = Number(m[2])
        if (!Number.isFinite(n)) break
        const value = m[1] === '=' ? n : (p.value ?? 0) + (m[1] === '-' ? -n : n)
        push({ type: 'count', id: p.id, value })
        break
      }
      case 'roll': {
        for (const p of s.pieces.filter(
          (q) => place?.kind === 'piece' && q.name === place.name && q.kind === 'die'
        ))
          push({ type: 'roll', id: p.id, value: world.random(p.cards.length) })
        break
      }
    }
  }
  return { steps, messages, logs }
}
