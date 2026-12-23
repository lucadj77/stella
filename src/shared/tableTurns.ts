// Turni, fasi e round del tavolo di gioco. Lo schema descrive la struttura (righe `turns`,
// `round`, `phase`, `step`); la partita parte con una copia della struttura nello stato, così il
// replay non dipende dallo schema di oggi. Ogni passo avanti è un'azione `turn`.

/** Una fase del round */
export interface FlowPhase {
  name: string
  /** turn: un giocatore alla volta; simultaneous: tutti insieme; auto: nessuno gioca */
  mode: 'turn' | 'simultaneous' | 'auto'
  /** I passi del turno di un giocatore (solo per `turn`), nell'ordine */
  steps: string[]
  /** Quante volte la fase fa il giro di tutti i giocatori (di base 1) */
  laps?: number
  /**
   * L'ordine dei giocatori in questa fase, al posto di quello dei turni: reverse = dall'ultimo al
   * primo, clockwise/counterclockwise = in quel senso a partire dal primo giocatore
   */
  order?: 'reverse' | 'clockwise' | 'counterclockwise'
}

/** La struttura dei turni, dallo schema */
export interface TableFlow {
  /**
   * choose: alla fine di ogni turno chi gioca dice a chi tocca, tra chi non ha ancora giocato;
   * free: chiunque, anche di nuovo lo stesso, finché qualcuno sceglie «Fine del round»
   */
  order: 'clockwise' | 'counterclockwise' | 'choose' | 'free'
  /** Il primo giocatore passa al posto dopo (nell'ordine) a ogni nuovo round */
  rotateFirst?: boolean
  /**
   * Il pezzo che fa da segnalino del primo giocatore (nome, senza @): va da solo nell'area di chi
   * diventa primo; senza, il primo ha «1st» in un angolo della sua area
   */
  firstMarker?: string
  /** Chi inizia: a caso, lo sceglie l'amministratore, o il posto (da 1) */
  first: 'random' | 'choose' | number
  /** Si può passare: chi passa salta i turni fino alla fine del round */
  pass: boolean
  /** Il nome del round (Round, Giro…) */
  roundLabel: string
  /** Quanti round dura la partita; null = finché non la si chiude */
  maxRounds: number | null
  /** Le fasi del round; senza righe `phase` una sola fase a turni */
  phases: FlowPhase[]
}

/** A che punto è la partita */
export interface TurnState {
  /** Da 1 */
  round: number
  /** Indice della fase */
  phase: number
  /** Indice del passo, nel turno del giocatore attivo */
  step: number
  /** Il giro della fase (da 0), con `laps=`; assente nelle partite salvate prima */
  lap?: number
  /** Il posto che gioca (fase a turni); null nelle fasi simultanee */
  active: number | null
  /** Il posto che ha iniziato la partita */
  first: number
  /** I posti che in questa fase a turni hanno già giocato */
  played: number[]
  /** I posti che hanno passato in questo round */
  passed: number[]
  /** I posti che hanno finito la fase simultanea */
  done: number[]
  ended: boolean
}

/** Cosa fa un'azione `turn` */
export type TurnOp =
  /** Inizia la partita, con chi parte */
  | { op: 'start'; first: number }
  /**
   * Il passo successivo del turno (dopo l'ultimo, fine turno). `next`: con `order=choose`, il
   * giocatore scelto per il turno dopo (se può giocare; se no si va in ordine)
   */
  | { op: 'step'; next?: number }
  /** Fine del turno del giocatore attivo; con `order=free`, next = -1 chiude la fase (o il round) */
  | { op: 'end'; next?: number }
  /** Il giocatore attivo passa */
  | { op: 'pass'; next?: number }
  /** Un giocatore ha finito la fase simultanea */
  | { op: 'done'; seat: number }
  /** L'amministratore corregge a mano il punto della partita */
  | { op: 'set'; round: number; phase: number; step: number; active: number | null }
  /** La partita finisce */
  | { op: 'finish' }

/** Le fasi, con quella implicita a turni se lo schema non ne ha */
export const flowPhases = (f: TableFlow): FlowPhase[] =>
  f.phases.length ? f.phases : [{ name: '', mode: 'turn', steps: [] }]

/** I posti nell'ordine di gioco, a partire da `first` */
export function seatOrder(f: TableFlow, players: number, first: number): number[] {
  const dir = f.order === 'counterclockwise' ? -1 : 1
  return Array.from(
    { length: players },
    (_, k) => (((first + dir * k) % players) + players) % players
  )
}

/** I posti nell'ordine della fase: quello dei turni, o quello proprio della fase */
export function phaseOrder(
  f: TableFlow,
  players: number,
  first: number,
  phase: FlowPhase | undefined
): number[] {
  const o = phase?.order
  if (o === 'clockwise' || o === 'counterclockwise')
    return seatOrder({ ...f, order: o }, players, first)
  const base = seatOrder(f, players, first)
  return o === 'reverse' ? base.reverse() : base
}

/** Quante volte gira la fase */
export const phaseLaps = (p: FlowPhase | undefined): number => Math.max(1, p?.laps ?? 1)

/** Il giocatore scelto, se è tra quelli che possono giocare; se no il primo in ordine */
const pick = (order: number[], next: number | undefined): number | undefined =>
  next !== undefined && order.includes(next) ? next : order[0]

/** Entra nella fase `phase` del round: il primo giocatore che può giocare, o nessuno */
function enterPhase(
  f: TableFlow,
  players: number,
  t: TurnState,
  phase: number,
  chosen?: number
): TurnState {
  const phases = flowPhases(f)
  if (phase >= phases.length) return enterRound(f, players, t, t.round + 1, chosen)
  const p = phases[phase]
  const base = { ...t, phase, step: 0, lap: 0, played: [], done: [] }
  // una fase automatica non aspetta nessuno: le sue automazioni, poi la successiva
  if (p.mode === 'auto') return enterPhase(f, players, base, phase + 1, chosen)
  if (p.mode === 'simultaneous') {
    if (seatOrder(f, players, t.first).every((s) => t.passed.includes(s)))
      return enterPhase(f, players, base, phase + 1, chosen)
    return { ...base, active: null }
  }
  const next = pick(
    phaseOrder(f, players, t.first, p).filter((s) => !t.passed.includes(s)),
    chosen
  )
  return next === undefined
    ? enterPhase(f, players, base, phase + 1, chosen)
    : { ...base, active: next }
}

function enterRound(
  f: TableFlow,
  players: number,
  t: TurnState,
  round: number,
  chosen?: number
): TurnState {
  if (f.maxRounds !== null && round > f.maxRounds) return { ...t, active: null, ended: true }
  // il segnalino del primo giocatore passa al posto dopo; il round parte da lui, senza scelta
  if (f.rotateFirst && round > t.round) {
    t = { ...t, first: seatOrder(f, players, t.first)[1] ?? t.first }
    chosen = undefined
  }
  // solo fasi automatiche: si resta al primo round, senza girare per sempre
  if (flowPhases(f).every((p) => p.mode === 'auto'))
    return {
      ...t,
      round,
      phase: 0,
      step: 0,
      lap: 0,
      active: null,
      passed: [],
      played: [],
      done: []
    }
  return enterPhase(f, players, { ...t, round, passed: [] }, 0, chosen)
}

/** Il prossimo giocatore della fase a turni, o la fase dopo */
function nextTurn(f: TableFlow, players: number, t: TurnState, chosen?: number): TurnState {
  const played = t.active === null ? t.played : [...t.played, t.active]
  // scelta libera: chiunque non abbia passato, anche chi ha già giocato; -1 = fine della fase
  if (f.order === 'free' && chosen !== undefined) {
    if (chosen < 0) return enterPhase(f, players, { ...t, played }, t.phase + 1)
    if (chosen < players && !t.passed.includes(chosen))
      return { ...t, played, active: chosen, step: 0 }
  }
  const phase = flowPhases(f)[t.phase]
  const order = phaseOrder(f, players, t.first, phase)
  const next = pick(
    order.filter((s) => !played.includes(s) && !t.passed.includes(s)),
    chosen
  )
  if (next !== undefined) return { ...t, played, active: next, step: 0 }
  // un altro giro della stessa fase, se ne mancano e qualcuno può ancora giocare
  const lap = t.lap ?? 0
  if (lap + 1 < phaseLaps(phase)) {
    const again = pick(
      order.filter((s) => !t.passed.includes(s)),
      chosen
    )
    if (again !== undefined) return { ...t, played: [], lap: lap + 1, active: again, step: 0 }
  }
  return enterPhase(f, players, { ...t, played }, t.phase + 1, chosen)
}

/**
 * Con `order=choose`: tra chi si sceglie il prossimo giocatore dopo questa azione (vuoto se non c'è
 * niente da scegliere: stesso turno, fase simultanea, partita finita, uno solo che può giocare)
 */
export function nextChoices(
  f: TableFlow,
  players: number,
  t: TurnState | undefined,
  a: TurnOp
): number[] {
  if (
    (f.order !== 'choose' && f.order !== 'free') ||
    !t ||
    (a.op !== 'step' && a.op !== 'end' && a.op !== 'pass')
  )
    return []
  const phase = flowPhases(f)[t.phase]
  if (f.order === 'free') {
    // solo quando il turno finisce: chiunque non abbia passato
    if (t.ended || phase?.mode !== 'turn' || t.active === null) return []
    if (a.op === 'step' && t.step + 1 < phase.steps.length) return []
    if (a.op === 'pass' && !f.pass) return []
    const passed = a.op === 'pass' ? [...t.passed, t.active] : t.passed
    return phaseOrder(f, players, t.first, phase).filter((s) => !passed.includes(s))
  }
  const r = applyTurn(f, players, t, a)
  if (!r || r === t || r.ended || r.active === null) return []
  const samePhase = r.round === t.round && r.phase === t.phase
  // un round nuovo con il segnalino del primo giocatore: parte lui, non si sceglie
  if (f.rotateFirst && r.round !== t.round) return []
  // un passo dentro lo stesso turno: nessuna scelta
  if (samePhase && r.active === t.active && a.op === 'step' && r.step > 0) return []
  const can = phaseOrder(f, players, r.first, flowPhases(f)[r.phase]).filter(
    (s) => !r.passed.includes(s) && (!samePhase || r.lap !== t.lap || !r.played.includes(s))
  )
  return can.length > 1 ? can : []
}

/** Il punto della partita dopo un'azione `turn`; lo stesso se l'azione non vale */
export function applyTurn(
  f: TableFlow,
  players: number,
  t: TurnState | undefined,
  a: TurnOp
): TurnState | undefined {
  if (a.op === 'start') {
    const first = Math.min(players - 1, Math.max(0, a.first))
    const blank: TurnState = {
      round: 1,
      phase: 0,
      step: 0,
      lap: 0,
      active: null,
      first,
      played: [],
      passed: [],
      done: [],
      ended: false
    }
    return enterRound(f, players, blank, 1)
  }
  if (!t || t.ended) return t
  const phase = flowPhases(f)[t.phase]
  switch (a.op) {
    case 'step':
      if (phase?.mode !== 'turn') return t
      return t.step + 1 < phase.steps.length
        ? { ...t, step: t.step + 1 }
        : nextTurn(f, players, t, a.next)
    case 'end':
      return phase?.mode === 'turn' ? nextTurn(f, players, t, a.next) : t
    case 'pass': {
      if (!f.pass || phase?.mode !== 'turn' || t.active === null) return t
      return nextTurn(f, players, { ...t, passed: [...t.passed, t.active] }, a.next)
    }
    case 'done': {
      if (phase?.mode !== 'simultaneous' || t.done.includes(a.seat)) return t
      const done = [...t.done, a.seat]
      const waiting = seatOrder(f, players, t.first).filter(
        (s) => !done.includes(s) && !t.passed.includes(s)
      )
      if (waiting.length) return { ...t, done }
      // un altro giro della fase simultanea: tutti di nuovo
      const lap = t.lap ?? 0
      if (lap + 1 < phaseLaps(phase)) return { ...t, done: [], lap: lap + 1 }
      return enterPhase(f, players, { ...t, done }, t.phase + 1)
    }
    case 'set': {
      const phases = flowPhases(f)
      const p = Math.min(phases.length - 1, Math.max(0, a.phase))
      const mode = phases[p].mode
      return {
        ...t,
        round: Math.max(1, a.round),
        phase: p,
        step:
          mode === 'turn'
            ? Math.min(Math.max(0, phases[p].steps.length - 1), Math.max(0, a.step))
            : 0,
        active: mode === 'turn' ? (a.active ?? t.first) : null,
        // chi viene prima del giocatore scelto ha già giocato in questa fase
        played:
          mode === 'turn'
            ? ((o) => o.slice(0, Math.max(0, o.indexOf(a.active ?? t.first))))(
                phaseOrder(f, players, t.first, phases[p])
              )
            : [],
        lap: p === t.phase ? t.lap : 0,
        done: [],
        ended: false
      }
    }
    case 'finish':
      return { ...t, active: null, ended: true }
  }
}

/** Chi guarda il tavolo: l'amministratore, un osservatore o un giocatore (posto da 0) */
export type TableRole = 'admin' | 'observer' | 'watcher' | number

/** Cosa può fare chi guarda con questo ruolo, adesso */
export function turnRights(
  flow: TableFlow,
  turn: TurnState | undefined,
  role: TableRole,
  disabled: boolean
): { step: boolean; end: boolean; pass: boolean; done: (seat: number) => boolean } {
  const none = { step: false, end: false, pass: false, done: () => false }
  if (disabled || role === 'observer' || role === 'watcher' || !turn || turn.ended) return none
  const phase = flowPhases(flow)[turn.phase]
  const mine = role === 'admin' || role === turn.active
  if (phase.mode === 'turn')
    return {
      step: mine && phase.steps.length > 0,
      end: mine,
      pass: mine && flow.pass,
      done: () => false
    }
  if (phase.mode === 'simultaneous')
    return {
      ...none,
      done: (seat) =>
        !turn.done.includes(seat) &&
        !turn.passed.includes(seat) &&
        (role === 'admin' || role === seat)
    }
  return none
}
