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
import { calcValue, countPieces, pieceMatches, type ScoreWorld, type TableCalc } from './tableScore'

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
  | 'flip'
  | 'counter'
  | 'deck.empty'
  | 'button'

/** I trigger che guardano un posto o un pezzo (`on enter @mercato`) */
export const PLACE_TRIGGERS: TriggerKind[] = ['enter', 'leave', 'flip', 'counter', 'deck.empty']

/** I trigger sui posti che accettano i filtri dei pezzi e `step "…"` */
export const PIECE_TRIGGERS: TriggerKind[] = ['enter', 'leave', 'flip']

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
  'flip',
  'counter',
  'deck.empty',
  'button'
]

export interface Trigger {
  kind: TriggerKind
  /** Per fasi e passi: quale (vuoto = tutti) */
  name?: string
  /** enter, leave, flip, counter, deck.empty: il posto o il pezzo (`@nome`) */
  ref?: string
  /** enter, leave, flip: solo i pezzi che passano i filtri (set=, face=, colonna=valore…) */
  filters?: Record<string, string>
  /** enter, leave, flip: solo durante quel passo (`step "Nome"`) */
  step?: string
  /** enter, leave, flip: solo durante quella fase (`phase "Nome"`) */
  phase?: string
}

/** Un trigger come chiave: due trigger uguali scattano insieme, due diversi no */
export const triggerKey = (o: Trigger): string =>
  [o.kind, o.ref ?? '', JSON.stringify(o.filters ?? {}), o.step ?? '', o.phase ?? ''].join('\u0001')

type Cmp = '=' | '!=' | '>' | '<' | '>=' | '<='

/** Una condizione: un numero letto dal tavolo confrontato con un altro */
export interface AutoCond {
  subject:
    | 'empty'
    | 'count'
    | 'placed'
    | 'round'
    | 'hand'
    | 'counter'
    | 'players'
    | 'score'
    | 'variant'
    | 'calc'
  /** Il posto o il pezzo (@nome); per `calc` il nome del calcolo */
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

/** Un ramo `else` / `else if`: le sue condizioni e le sue azioni */
export interface AutoBranch {
  conds: AutoCond[]
  steps: AutoStep[]
}

/** `pick @posto [filtri] ["domanda"]`: chi la fa partire sceglie un pezzo, che diventa `@this` */
export interface AutoPick {
  ref: string
  filters?: Record<string, string>
  prompt?: string
}

export interface Automation {
  name: string
  on: Trigger[]
  ask: boolean
  pick?: AutoPick
  conds: AutoCond[]
  steps: AutoStep[]
  /**
   * I rami dopo `else` / `else if`, in ordine: se le condizioni di sopra non valgono, si fa il
   * primo ramo le cui condizioni valgono (un `else` senza condizioni vale sempre)
   */
  alts?: AutoBranch[]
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

// un posto: @nome, anche con i campi della carta (`@riserva-{card.attore}`), o @this
const REF = /^@(?:[\p{L}\p{N}_-]|\{(?:card|piece)\.[^{}\s]+\})+$/u
const CMPS: Cmp[] = ['>=', '<=', '!=', '=', '>', '<']
const isThisRef = (ref: string | undefined): boolean => ref?.toLowerCase() === '@this'

/** Legge una riga dentro un'automazione; null se non si capisce */
export function parseAutoLine(a: Automation, line: string): boolean {
  const w = words(line)
  if (!w?.length || w[0].quoted) return false
  const head = w[0].text.toLowerCase()
  const rest = w.slice(1)
  // `else` apre un ramo nuovo; `else if …` un ramo con la sua prima condizione
  if (head === 'else') {
    const alts = (a.alts ??= [])
    alts.push({ conds: [], steps: [] })
    if (!rest.length) return true
    const tail = line.trim().replace(/^else\s+/i, '')
    if (rest[0].quoted || rest[0].text.toLowerCase() !== 'if' || !parseAutoLine(a, tail)) {
      alts.pop()
      if (!alts.length) delete a.alts
      return false
    }
    return true
  }
  // le condizioni e le azioni vanno nell'ultimo ramo aperto
  const cur: AutoBranch = a.alts?.length ? a.alts[a.alts.length - 1] : a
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
    if (!TRIGGERS.includes(kind)) return false
    if (PLACE_TRIGGERS.includes(kind)) {
      // on flip @griglia set=produzioni face=down step "Manda in scena"
      const piece = PIECE_TRIGGERS.includes(kind)
      const extra = free.slice(2)
      // step "…" o phase "…": vale solo durante quel passo o quella fase
      const within = extra.length === 1 ? extra[0].toLowerCase() : ''
      const scoped = piece && (within === 'step' || within === 'phase')
      if (!REF.test(free[1] ?? '') || /\{/.test(free[1]) || (extra.length && !scoped)) return false
      if (scoped !== (text !== undefined) || (scoped && !text?.trim())) return false
      if (Object.keys(opts).length && !piece) return false
      a.on.push({
        kind,
        ref: free[1],
        ...(Object.keys(opts).length ? { filters: opts } : {}),
        ...(scoped ? { [within]: text } : {})
      })
      return true
    }
    if (Object.keys(opts).length) return false
    if (free.length !== 1) return false
    a.on.push({ kind, ...(text ? { name: text } : {}) })
    return true
  }
  if (head === 'ask') {
    if (rest.length) return false
    a.ask = true
    return true
  }
  // pick @table set=Cestisti "A chi passi?": un pezzo scelto con un clic, poi @this
  if (head === 'pick') {
    if (a.pick || a.alts?.length || free.length !== 1 || !REF.test(free[0]) || isThisRef(free[0]))
      return false
    a.pick = {
      ref: free[0],
      ...(Object.keys(opts).length ? { filters: opts } : {}),
      ...(text?.trim() ? { prompt: text.trim() } : {})
    }
    return true
  }
  if (head === 'if') {
    const subject = free[0]?.toLowerCase()
    const needsRef =
      subject === 'empty' || subject === 'count' || subject === 'placed' || subject === 'counter'
    const isCalc = subject === 'calc'
    const ref = needsRef || isCalc ? free[1] : undefined
    if (needsRef && !REF.test(ref ?? '')) return false
    // if calc nome >= 3: il nome di un calcolo del tavolo, senza @
    if (isCalc && !/^[\p{L}\p{N}_]+$/u.test(ref ?? '')) return false
    const tail = free.slice(needsRef || isCalc ? 2 : 1)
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
        'variant',
        'calc'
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
    cur.conds.push({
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
    cur.steps.push({ verb: two, opts })
    return true
  }
  if (head === 'log' || head === 'message' || head === 'block') {
    if (!text) return false
    cur.steps.push({ verb: head, text, opts })
    return true
  }
  // take 1 from=@riserva to=@this: come `move @riserva to=@this count=1`
  if (head === 'take') {
    const n = Number(free[0])
    const { from, ...others } = opts
    if (free.length !== 1 || !Number.isInteger(n) || n < 1 || text !== undefined) return false
    if (!REF.test(from ?? '') || !REF.test(others.to ?? '') || others.count !== undefined)
      return false
    cur.steps.push({ verb: 'move', ref: from, n, opts: others })
    return true
  }
  if (head === 'deal') {
    const n = Number(free[0])
    if (!Number.isInteger(n) || n < 1 || !REF.test(opts.from ?? '')) return false
    cur.steps.push({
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
    cur.steps.push({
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
      cur.steps.push({ verb: 'counter', ref, text: v, opts })
      return true
    }
    if (free.length > 1) return false
    if (opts.count !== undefined && opts.count !== 'all') {
      n = Number(opts.count)
      if (!Number.isInteger(n) || n < 1) return false
    }
    cur.steps.push({ verb: head as AutoStep['verb'], ref, ...(n ? { n } : {}), opts })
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
  /** enter, leave, flip: la carta entrata, uscita o voltata, per `{card.campo}` */
  card?: TableCard
  /** enter, leave, flip: l'id di quel pezzo, per `@this` */
  piece?: string
  /** I trigger sui posti: quale trigger (triggerKey), così scattano solo le automazioni giuste */
  key?: string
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
      out.push({ kind: 'turn.start', name: ph[now.phase]?.name || undefined, seat: now.active })
      const st = stepName(now)
      if (st) out.push({ kind: 'step.start', name: st, seat: now.active })
    }
    return out
  }
  const roundChanged = was.round !== now.round || now.ended
  const phaseChanged = roundChanged || was.phase !== now.phase
  const turnChanged = phaseChanged || was.active !== now.active || (was.lap ?? 0) !== (now.lap ?? 0)
  const stepChanged = turnChanged || was.step !== now.step
  if (was.active !== null && stepChanged) {
    const st = stepName(was)
    if (st) out.push({ kind: 'step.end', name: st, seat: was.active })
  }
  if (was.active !== null && turnChanged)
    out.push({ kind: 'turn.end', name: ph[was.phase]?.name || undefined, seat: was.active })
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
  if (now.active !== null && turnChanged)
    out.push({ kind: 'turn.start', name: ph[now.phase]?.name || undefined, seat: now.active })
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
      (o) =>
        o.kind === ev.kind &&
        (ev.key !== undefined
          ? triggerKey(o) === ev.key
          : (!o.name || o.name === ev.name) && (!o.ref || o.ref === ev.ref))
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
      const br = readyBranch(a, state, world, ev.seat)
      const b = br?.steps.find((st) => st.verb === 'block')
      if (!b) continue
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
  /**
   * Un pezzo con quel nome (mazzo, riserva, segnalino, dado) e dove sta all'inizio; `single`: un
   * pezzo solo (una carta, una pedina), che le automazioni trovano dove sta adesso
   */
  | { kind: 'piece'; name: string; home?: { x: number; y: number }; single?: boolean }

/** La casella di una griglia dove sta un pezzo: righe e colonne da 1 */
export interface AutoCell {
  grid: string
  r: number
  c: number
  /** La griglia con il suo posto: due pezzi sono nella stessa griglia se la chiave è la stessa */
  key: string
}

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
  /** I calcoli dello schema (`calc nome = formula`), letti con {calc.nome} e `if calc nome` */
  calcs?: TableCalc[]
  /** Il numero di giocatori, per {players} nei calcoli */
  players?: number
  /** Il valore di una variabile del progetto (testo o valore), per `{nome}` nei testi */
  variable?(name: string): string | undefined
  /** Una voce o un interruttore delle varianti scelto per questa partita */
  variant?(name: string): boolean
  /** Le aree e i dati delle carte, per i posti @table/@common/@area e i filtri di lock e simili */
  pieces?: Pick<ScoreWorld, 'areas' | 'field' | 'tags'>
  /** La casella di griglia dove sta un pezzo, per `{cell.…}` e il filtro `near=` di `pick` */
  cellOf?(p: TablePiece): AutoCell | undefined
}

/**
 * I campi di un pezzo: `{card.<campo>}` della carta e `{cell.grid}`, `{cell.num}` (il numero in
 * fondo al nome della griglia: 7 per p7), `{cell.row}`, `{cell.col}` della sua casella (fuori da
 * una griglia: vuoto e 0). undefined se il campo non è di questi o manca il pezzo
 */
export function pieceFields(
  world: AutoWorld,
  s: TableState,
  card?: TableCard,
  piece?: string
): (name: string) => string | undefined {
  return (raw) => {
    const name = raw.trim()
    const cf = /^card\.(.+)$/i.exec(name)
    if (cf) return card ? (world.pieces?.field(card, cf[1].trim()) ?? '') : undefined
    const key = /^cell\.(grid|num|row|col)$/i.exec(name)?.[1].toLowerCase()
    if (!key) return undefined
    const p = piece ? pieceById(s, piece) : undefined
    if (!p) return undefined
    const cell = world.cellOf?.(p)
    if (key === 'grid') return cell?.grid ?? ''
    if (!cell) return '0'
    if (key === 'row') return String(cell.r)
    if (key === 'col') return String(cell.c)
    return /(\d+)$/.exec(cell.grid)?.[1] ?? '0'
  }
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
  card?: TableCard,
  /** Il pezzo dell'automazione (`@this`), per `{cell.…}` */
  piece?: string
): string {
  const own = pieceFields(world, s, card, piece)
  return text.replace(/\{([^{}]+)\}/g, (all, raw: string) => {
    const name = raw.trim()
    // {card.campo}: un campo della carta entrata o uscita (colonna del foglio o livello del template)
    const cf = /^card\.(.+)$/i.exec(name)
    if (cf) return (card && world.pieces?.field(card, cf[1].trim())) ?? all
    // {cell.num}…: la casella del pezzo
    if (/^cell\./i.test(name)) return own(name) ?? all
    // {calc.nome}: un calcolo del tavolo, fatto adesso per il giocatore (e per la carta, se c'è)
    const cc = /^calc\.(.+)$/i.exec(name)
    if (cc) {
      const v = calcOf(world, s, seat, cc[1], own)
      return v === undefined ? all : String(v)
    }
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

/**
 * Un calcolo del tavolo per un giocatore (null: nessuno, i posti personali valgono 0), sullo
 * stato di adesso; undefined se lo schema non ha quel calcolo
 */
export function calcOf(
  world: AutoWorld,
  s: TableState,
  seat: number | null,
  name: string,
  /** I campi del pezzo su cui si fa il calcolo (`{card.…}`, `{cell.…}`) */
  extra?: (name: string) => string | undefined
): number | undefined {
  if (!world.calcs?.length || !world.pieces) return undefined
  const pieces: ScoreWorld = { ...world.pieces, place: (ref, who) => world.place(ref, who) }
  return calcValue(world.calcs, name, s, pieces, seat, s.players ?? world.players ?? 1, extra)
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

/** Il pezzo solo con quel nome (una carta, una pedina), dove sta adesso */
function singleOf(s: TableState, place: AutoPlace | null): TablePiece | undefined {
  if (place?.kind !== 'piece' || !place.single) return undefined
  return s.pieces.find((p) => p.name === place.name && !p.zone && p.kind === 'card')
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
const matcher = (
  filters: Record<string, string> | undefined,
  world: AutoWorld
): ((p: TablePiece) => boolean) | undefined =>
  filters && Object.keys(filters).length && world.pieces
    ? (p) => pieceMatches(p, filters, world.pieces!)
    : undefined

/** Il pezzo e la carta che hanno fatto scattare l'automazione (`@this`, `{card.campo}`) */
export interface AutoCtx {
  card?: TableCard
  /** L'id del pezzo: la carta voltata, entrata o uscita */
  piece?: string
}

/** Un testo con i campi della carta al loro posto (`@riserva-{card.attore}`, `tipo={card.attore}`) */
export function cardFields(text: string, world: AutoWorld, card?: TableCard): string {
  if (!text.includes('{')) return text
  return text.replace(/\{card\.([^{}]+)\}/gi, (all, n: string) =>
    card && world.pieces ? (world.pieces.field(card, n.trim()) ?? '').trim() : all
  )
}

const fieldsIn = (
  o: Record<string, string> | undefined,
  world: AutoWorld,
  card?: TableCard
): Record<string, string> | undefined =>
  o && Object.fromEntries(Object.entries(o).map(([k, v]) => [k, cardFields(v, world, card)]))

/** Il riquadro di un pezzo sul tavolo, con la rotazione */
export const boxOf = (p: TablePiece): { x: number; y: number; w: number; h: number } => {
  const rotated = Math.abs(Math.round(p.rotate / 90)) % 2 === 1
  const w = rotated ? p.h : p.w
  const h = rotated ? p.w : p.h
  return { x: p.x - w / 2, y: p.y - h / 2, w, h }
}

/** I pezzi posati sopra un pezzo (più piccoli, con il centro dentro di lui), come `on` dei punti */
export function piecesOn(s: TableState, t: TablePiece): TablePiece[] {
  const b = boxOf(t)
  return s.pieces.filter(
    (q) =>
      q.id !== t.id &&
      !q.zone &&
      q.w * q.h < t.w * t.h &&
      q.x >= b.x &&
      q.x <= b.x + b.w &&
      q.y >= b.y &&
      q.y <= b.y + b.h
  )
}

/** Un pezzo copre quasi tutto l'altro (una carta su una carta, non una pedina) */
export const covers = (q: TablePiece, p: TablePiece): boolean => q.w * q.h >= 0.5 * p.w * p.h

/**
 * Il punto su una carta dove va un pezzo piccolo (una star): uno accanto all'altro, tre per fila
 * dal centro in giù, così non si coprono; un pezzo grande va al centro
 */
export function spotOnTop(s: TableState, t: TablePiece, p: TablePiece): { x: number; y: number } {
  if (covers(p, t)) return { x: t.x, y: t.y }
  const already = s.pieces.filter(
    (q) =>
      q.id !== p.id &&
      q.id !== t.id &&
      !q.zone &&
      !covers(q, t) &&
      Math.abs(q.x - t.x) < t.w / 2 &&
      Math.abs(q.y - t.y) < t.h / 2
  ).length
  const per = Math.max(1, Math.min(3, Math.floor(t.w / (p.w * 1.15))))
  const col = already % per
  const row = Math.floor(already / per)
  const x = t.x + (col - (per - 1) / 2) * p.w * 1.15
  const y = Math.min(t.y + t.h / 2 - p.h / 2, t.y + row * p.h * 1.15)
  return { x, y }
}

/** I pezzi che si contano o si spostano: non segnalini, note e sacchetti */
const movable = (p: TablePiece): boolean => !['counter', 'note', 'bag'].includes(p.kind)

/** Il numero che una condizione legge dal tavolo */
function measure(
  c0: AutoCond,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  ctx: AutoCtx = {}
): number {
  const c: AutoCond = c0.filters ? { ...c0, filters: fieldsIn(c0.filters, world, ctx.card) } : c0
  const ref = c.ref ? cardFields(c.ref, world, ctx.card) : undefined
  if (ref?.toLowerCase() === '@this' && (c.subject === 'count' || c.subject === 'empty')) {
    // i pezzi sopra la carta che ha fatto scattare l'automazione
    const t = ctx.piece ? pieceById(s, ctx.piece) : undefined
    const on = t ? piecesOn(s, t).filter(movable) : []
    const match = matcher(c.filters, world)
    const n = on
      .filter((p) => !match || match(p))
      .reduce((k, p) => k + (p.kind === 'supply' ? (p.count ?? 0) : p.cards.length), 0)
    return c.subject === 'empty' ? (n ? 0 : 1) : n
  }
  switch (c.subject) {
    case 'round':
      return s.turn?.round ?? 0
    case 'players':
      return s.players ?? 1
    case 'variant':
      return world.variant?.(c.label ?? '') ? 1 : 0
    case 'score':
      return seat === null ? 0 : (world.score?.(s, seat, c.label) ?? 0)
    case 'calc':
      return calcOf(world, s, seat, c.ref ?? '', pieceFields(world, s, ctx.card, ctx.piece)) ?? 0
    case 'empty':
      return emptyCells(s, world.place(ref!, seat), matcher(c.filters, world)).length
    case 'count': {
      // come COUNT dei punteggi: anche @area, @hand, @common, @table, pedine e pezzi delle riserve
      if (world.pieces) {
        const n = countPieces(
          s,
          {
            ...world.pieces,
            place: (ref, who) => world.place(ref.startsWith('@') ? ref : `@${ref}`, who)
          },
          ref!,
          seat,
          c.filters ?? {}
        )
        return n ?? 0
      }
      const place = world.place(ref!, seat)
      return cardsIn(s, place).reduce(
        (n, p) => n + (p.kind === 'supply' ? (p.count ?? 0) : p.cards.length),
        0
      )
    }
    case 'placed': {
      // le carte arrivate nel posto da quando è iniziato il passo (o il turno, la fase, il giro, la partita)
      const place = world.place(ref!, seat)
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
      const match = matcher(c.filters, world)
      return cardsIn(s, place)
        .filter((p) => !before.has(p.id) && (!match || match(p)))
        .reduce((n, p) => n + p.cards.length, 0)
    }
    case 'counter': {
      const place = world.place(ref!, seat)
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
  card?: TableCard,
  piece?: string
): number {
  if (c.expr === undefined) return c.value
  const text = fillText(c.expr, s, world, seat, card, piece)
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
const condsHold = (
  conds: AutoCond[],
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  ctx: AutoCtx
): boolean =>
  conds.every((c) =>
    compare(measure(c, s, world, seat, ctx), c.cmp, target(c, s, world, seat, ctx.card, ctx.piece))
  )

/**
 * Il ramo dell'automazione da fare adesso: le righe di sopra se le loro condizioni valgono, se no
 * il primo `else` / `else if` che vale; null se nessuno
 */
export function readyBranch(
  a: Automation,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  ctx: AutoCtx = {}
): AutoBranch | null {
  if (condsHold(a.conds, s, world, seat, ctx)) return a
  for (const b of a.alts ?? []) if (condsHold(b.conds, s, world, seat, ctx)) return b
  return null
}

/** Le condizioni dell'automazione valgono (le sue o quelle di un ramo `else`) */
export const autoReady = (
  a: Automation,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  card?: TableCard,
  piece?: string
): boolean => readyBranch(a, s, world, seat, { card, piece }) !== null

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
      : s.pieces.filter(
          (p) =>
            !p.zone &&
            (place.kind === 'cells' ? place.cells.some((c) => inBox(p, c)) : inBox(p, place.box))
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
  // il passo di adesso, per i trigger con `step "…"`
  const stepNow = ((): string | undefined => {
    const t = now.turn
    if (!t || !now.flow) return undefined
    const p = flowPhases(now.flow)[t.phase]
    return p?.mode === 'turn' ? p.steps[t.step] : undefined
  })()
  const phaseNow = now.turn && now.flow ? flowPhases(now.flow)[now.turn.phase]?.name : undefined
  for (const a of autos)
    for (const o of a.on) {
      if (!o.ref || !PLACE_TRIGGERS.includes(o.kind)) continue
      const key = triggerKey(o)
      if (seen.has(key)) continue
      seen.add(key)
      if (o.step !== undefined && o.step !== stepNow) continue
      if (o.phase !== undefined && o.phase !== phaseNow) continue
      const match = matcher(o.filters, world)
      // con dei filtri ma senza i dati delle carte non si può dire: non scatta
      if (o.filters && Object.keys(o.filters).length && !match) continue
      // ogni posto diverso una volta: quello di ogni giocatore, o quello comune
      const places = new Map<string, { place: AutoPlace; seat: number | null }>()
      for (let seat = 0; seat < Math.max(1, players); seat++) {
        // @common e @area: le aree comuni, o quelle del giocatore
        const lower = o.ref.slice(1).toLowerCase()
        const place: AutoPlace | null =
          world.place(o.ref, seat) ??
          (world.pieces && (lower === 'common' || lower === 'area')
            ? { kind: 'cells', cells: world.pieces.areas(lower === 'area' ? seat : null) }
            : null)
        if (!place) continue
        const id = JSON.stringify(place)
        const shared = places.get(id)
        if (shared) shared.seat = common
        else places.set(id, { place, seat })
      }
      for (const { place, seat } of places.values()) {
        const base = { kind: o.kind, ref: o.ref, seat, key }
        if (o.kind === 'flip') {
          // le carte che erano già lì e hanno cambiato faccia: un momento per ciascuna
          const before = contents(was, place)
          for (const id of contents(now, place).ids) {
            const p0 = before.ids.has(id) ? pieceById(was, id) : undefined
            const p = pieceById(now, id)
            if (!p0 || !p || p0.faceUp === p.faceUp || !p.cards.length) continue
            if (match && !match(p)) continue
            out.push({ ...base, card: topCard(p), piece: id })
          }
          continue
        }
        let fired: boolean
        let card: TableCard | undefined
        let pieceId: string | undefined
        if (o.kind === 'enter' || o.kind === 'leave') {
          const before = contents(was, place)
          const after = contents(now, place)
          // la carta: un pezzo nuovo (o andato via), se no quella in cima al mazzo cresciuto (o calato)
          const [from, to] = o.kind === 'enter' ? [before, after] : [after, before]
          const state = o.kind === 'enter' ? now : was
          const ok = (id: string): boolean => {
            const p = pieceById(state, id)
            return !match || (!!p && match(p))
          }
          const moved = [...to.ids].find((id) => !from.ids.has(id) && ok(id))
          const grown = moved
            ? undefined
            : [...to.ids].find(
                (id) => (to.sizes.get(id) ?? 0) > (from.sizes.get(id) ?? 0) && ok(id)
              )
          const id = moved ?? grown
          const piece = id ? pieceById(state, id) : undefined
          if (piece?.cards.length) card = topCard(piece)
          if (id) pieceId = id
          fired = match
            ? !!id
            : !!moved ||
              (o.kind === 'enter' ? after.units > before.units : after.units < before.units)
        } else if (o.kind === 'counter') {
          const name = place.kind === 'piece' ? place.name : null
          const v = (st: TableState): number | undefined =>
            st.pieces.find((p) => p.name === name)?.value
          fired = !!name && v(was) !== v(now)
        } else fired = !!deckOf(was, place) && !deckOf(now, place)
        if (fired)
          out.push({ ...base, ...(card ? { card } : {}), ...(pieceId ? { piece: pieceId } : {}) })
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
/**
 * I pezzi fra cui sceglie `pick`: quelli del posto (`@table`, `@common`, `@area`, una griglia, una
 * zona, un pezzo con nome) che passano i filtri; il pezzo scelto diventa `@this`
 */
export function pickCandidates(
  a: Automation,
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  ctx: AutoCtx = {}
): TablePiece[] {
  if (!a.pick) return []
  const ref = cardFields(a.pick.ref, world, ctx.card)
  // if=, near=, dist=, diag= non sono colonne: le altre chiavi sono i filtri di sempre
  const { if: test, near, dist, diag, ...rest } = a.pick.filters ?? {}
  const filters = fieldsIn(rest, world, ctx.card) ?? {}
  const name = ref.slice(1).toLowerCase()
  const onTable = s.pieces.filter((p) => !p.zone && p.kind !== 'note')
  const inAreas = (who: number | null): TablePiece[] => {
    const boxes = world.pieces?.areas(who) ?? []
    return onTable.filter((p) => boxes.some((b) => inBox(p, b)))
  }
  const list =
    name === 'table'
      ? onTable
      : name === 'common'
        ? inAreas(null)
        : name === 'area'
          ? seat === null
            ? []
            : inAreas(seat)
          : piecesIn(s, world.place(ref, seat)).filter((p) => p.kind !== 'note')
  let out = !Object.keys(filters).length
    ? list
    : world.pieces
      ? list.filter((p) => pieceMatches(p, filters, world.pieces!))
      : []
  if (near !== undefined) out = nearOnly(out, s, world, seat, ctx, near, dist, diag)
  if (test !== undefined) out = out.filter((p) => pickTest(test, p, s, world, seat))
  return out
}

/** `dist=` di `pick`: `2` = da 1 a 2 passi, `2..3` = da 2 a 3; null se non si capisce */
export function pickDist(dist: string | undefined): [number, number] | null {
  if (dist === undefined) return [1, 1]
  const m = /^\s*(\d+)\s*(?:\.\.\s*(\d+)\s*)?$/.exec(dist)
  if (!m) return null
  return m[2] === undefined ? [1, Number(m[1])] : [Number(m[1]), Number(m[2])]
}

/**
 * `near=@<pezzo> [dist=<n>] [diag=yes]`: i pezzi nella stessa griglia di quel pezzo, a quella
 * distanza in caselle (senza diagonali: passi in orizzontale e in verticale; con le diagonali
 * conta anche un passo in obliquo). Il pezzo può essere `@this`
 */
function nearOnly(
  list: TablePiece[],
  s: TableState,
  world: AutoWorld,
  seat: number | null,
  ctx: AutoCtx,
  near: string,
  dist: string | undefined,
  diag: string | undefined
): TablePiece[] {
  const range = pickDist(dist)
  if (!range || !world.cellOf) return []
  const ref = cardFields(near, world, ctx.card)
  let from: TablePiece | undefined
  if (isThisRef(ref)) from = ctx.piece ? pieceById(s, ctx.piece) : undefined
  else {
    const place = world.place(ref, seat)
    from =
      place?.kind === 'piece'
        ? s.pieces.find((p) => p.name === place.name && !p.zone)
        : piecesIn(s, place).find((p) => p.kind !== 'note')
  }
  const home = from && world.cellOf(from)
  if (!home) return []
  const diagonal = /^(yes|si|sì|true|1)$/i.test(diag ?? '')
  return list.filter((p) => {
    if (p.id === from!.id) return false
    const c = world.cellOf!(p)
    if (!c || c.key !== home.key) return false
    const dr = Math.abs(c.r - home.r)
    const dc = Math.abs(c.c - home.c)
    const d = diagonal ? Math.max(dr, dc) : dr + dc
    return d >= range[0] && d <= range[1]
  })
}

/**
 * `if=<formula>` di `pick`: la formula fatta per un pezzo candidato, che resta se il risultato è
 * vero (VERO, o un numero diverso da 0). Nella formula `{card.<campo>}` è la sua carta,
 * `{cell.grid}`, `{cell.num}`, `{cell.row}`, `{cell.col}` la sua casella, e `{calc.<nome>}` un
 * calcolo fatto su di lui (il calcolo vede gli stessi campi)
 */
function pickTest(
  formula: string,
  p: TablePiece,
  s: TableState,
  world: AutoWorld,
  seat: number | null
): boolean {
  const card = p.cards.length ? topCard(p) : undefined
  const text = fillText(formula, s, world, seat, card, p.id).trim()
  const r = evaluateFormula(text.startsWith('=') ? text : `=${text}`, {
    seat: seat === null ? '0' : String(seat + 1)
  })
  if (r.error) return false
  const v = String(r.value).trim()
  if (/^(true|vero)$/i.test(v)) return true
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) && v !== '' && n !== 0
}

export function runAutomation(
  a: Automation,
  state: TableState,
  world: AutoWorld,
  seat: number | null,
  opts: { skipBlocks?: boolean; card?: TableCard; piece?: string } = {}
): AutoRun | null {
  const card = opts.card
  const branch = readyBranch(a, state, world, seat, { card, piece: opts.piece })
  if (!branch) return null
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
  const say = (text: string): string => fillText(text, s, world, seat, card, opts.piece)
  const face = (o: Record<string, string>): boolean | undefined =>
    o.face === 'up' ? true : o.face === 'down' ? false : undefined

  /** La carta che ha fatto scattare l'automazione, dov'è adesso (`@this`) */
  const thisPiece = (): TablePiece | undefined =>
    opts.piece ? pieceById(s, opts.piece) : undefined
  const isThis = (ref: string | undefined): boolean => ref?.toLowerCase() === '@this'

  for (const raw of branch.steps) {
    // i campi della carta nei posti e nei filtri: @riserva-{card.attore}, tipo={card.attore}
    const st: AutoStep = {
      ...raw,
      ...(raw.ref ? { ref: cardFields(raw.ref, world, card) } : {}),
      opts: fieldsIn(raw.opts, world, card)!
    }
    const here = isThis(st.ref)
    const place = st.ref && !here ? world.place(st.ref, seat) : null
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
      if (here) {
        const t = thisPiece()
        for (const p of t ? piecesOn(s, t) : []) seen.set(p.id, p)
      }
      for (const who of here ? [] : seats) {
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
        const { to: toRef, count: _count, face: _face, ...filters } = st.opts
        void _count
        void _face
        // to=@this: sopra la carta che ha fatto scattare l'automazione (o quella scelta con pick);
        // to=@<pezzo con nome>: sopra di lui, dove sta adesso
        const named = isThis(toRef) ? null : world.place(toRef, seat)
        const onto = isThis(toRef) ? thisPiece() : singleOf(s, named)
        const to = onto ? null : named
        if (!to && !onto) break
        const match = matcher(filters, world)
        const supply =
          place?.kind === 'piece'
            ? s.pieces.find((p) => p.name === place.name && !p.zone && p.kind === 'supply')
            : undefined
        // da una riserva, senza count, se ne prende uno
        const max = st.n ?? (supply ? 1 : Infinity)
        let moved = 0
        const done = new Set<string>()
        // da un mazzo o da una riserva si prendono i pezzi in cima; da caselle, zone e @this quelli
        // che ci stanno (con i filtri, solo quelli che li passano)
        const next = (): TablePiece | undefined => {
          if (here) {
            const t = thisPiece()
            return t
              ? piecesOn(s, t).find((p) => movable(p) && !done.has(p.id) && (!match || match(p)))
              : undefined
          }
          if (supply) {
            const sp = pieceById(s, supply.id)
            if (!sp || sp.count === 0) return undefined
            const before = s
            if (!push({ type: 'take', id: sp.id, x: sp.x, y: sp.y })) return undefined
            return s === before ? undefined : s.pieces[s.pieces.length - 1]
          }
          if (place?.kind === 'piece') {
            const d = deckOf(s, place) ?? singleOf(s, place)
            if (!d) return undefined
            if (d.kind === 'card') return done.has(d.id) ? undefined : d
            const before = s
            if (!push({ type: 'take', id: d.id, x: d.x, y: d.y })) return undefined
            return s === before ? undefined : s.pieces[s.pieces.length - 1]
          }
          if (match)
            return piecesIn(s, place).find((p) => movable(p) && !done.has(p.id) && match(p))
          return cardsIn(s, place).find((p) => p.kind === 'card' && !done.has(p.id))
        }
        while (moved < max) {
          const p = next()
          if (!p) break
          done.add(p.id)
          moved++
          const f = face(st.opts)
          if (onto) {
            const t = pieceById(s, onto.id)
            if (!t || t.id === p.id) break
            const spot = spotOnTop(s, t, p)
            push({ type: 'move', id: p.id, x: spot.x, y: spot.y })
            if (f !== undefined && pieceById(s, p.id)?.faceUp !== f)
              push({ type: 'flip', id: p.id })
            continue
          }
          if (!to) break
          if (to.kind === 'piece') {
            // in una riserva: il pezzo ci rientra e il suo numero cresce
            const back = s.pieces.find(
              (q) => q.name === to.name && !q.zone && q.kind === 'supply' && q.id !== p.id
            )
            if (back && push({ type: 'stack', id: p.id, onto: back.id })) continue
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
        const t = here ? thisPiece() : undefined
        for (const p of here ? (t ? [t] : []) : cardsIn(s, place))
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
        // `reshuffle=@zona`: un mazzo finito si rifà con le carte di quella zona (gli scarti)
        if (st.opts.reshuffle && place && !deckOf(s, place)) reshuffle(place, st.opts.reshuffle)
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
