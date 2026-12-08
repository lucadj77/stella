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
}

/** La struttura dei turni, dallo schema */
export interface TableFlow {
  order: 'clockwise' | 'counterclockwise'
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
  /** Il passo successivo del turno (dopo l'ultimo, fine turno) */
  | { op: 'step' }
  /** Fine del turno del giocatore attivo */
  | { op: 'end' }
  /** Il giocatore attivo passa */
  | { op: 'pass' }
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

/** Entra nella fase `phase` del round: il primo giocatore che può giocare, o nessuno */
function enterPhase(f: TableFlow, players: number, t: TurnState, phase: number): TurnState {
  const phases = flowPhases(f)
  if (phase >= phases.length) return enterRound(f, players, t, t.round + 1)
  const p = phases[phase]
  const base = { ...t, phase, step: 0, played: [], done: [] }
  // una fase automatica non aspetta nessuno: le sue automazioni, poi la successiva
  if (p.mode === 'auto') return enterPhase(f, players, base, phase + 1)
  if (p.mode === 'simultaneous') {
    if (seatOrder(f, players, t.first).every((s) => t.passed.includes(s)))
      return enterPhase(f, players, base, phase + 1)
    return { ...base, active: null }
  }
  const next = seatOrder(f, players, t.first).find((s) => !t.passed.includes(s))
  return next === undefined ? enterPhase(f, players, base, phase + 1) : { ...base, active: next }
}

function enterRound(f: TableFlow, players: number, t: TurnState, round: number): TurnState {
  if (f.maxRounds !== null && round > f.maxRounds) return { ...t, active: null, ended: true }
  // solo fasi automatiche: si resta al primo round, senza girare per sempre
  if (flowPhases(f).every((p) => p.mode === 'auto'))
    return { ...t, round, phase: 0, step: 0, active: null, passed: [], played: [], done: [] }
  return enterPhase(f, players, { ...t, round, passed: [] }, 0)
}

/** Il prossimo giocatore della fase a turni, o la fase dopo */
function nextTurn(f: TableFlow, players: number, t: TurnState): TurnState {
  const played = t.active === null ? t.played : [...t.played, t.active]
  const next = seatOrder(f, players, t.first).find(
    (s) => !played.includes(s) && !t.passed.includes(s)
  )
  return next === undefined
    ? enterPhase(f, players, { ...t, played }, t.phase + 1)
    : { ...t, played, active: next, step: 0 }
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
      return t.step + 1 < phase.steps.length ? { ...t, step: t.step + 1 } : nextTurn(f, players, t)
    case 'end':
      return phase?.mode === 'turn' ? nextTurn(f, players, t) : t
    case 'pass': {
      if (!f.pass || phase?.mode !== 'turn' || t.active === null) return t
      return nextTurn(f, players, { ...t, passed: [...t.passed, t.active] })
    }
    case 'done': {
      if (phase?.mode !== 'simultaneous' || t.done.includes(a.seat)) return t
      const done = [...t.done, a.seat]
      const waiting = seatOrder(f, players, t.first).filter(
        (s) => !done.includes(s) && !t.passed.includes(s)
      )
      return waiting.length ? { ...t, done } : enterPhase(f, players, { ...t, done }, t.phase + 1)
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
            ? seatOrder(f, players, t.first).slice(
                0,
                Math.max(0, seatOrder(f, players, t.first).indexOf(a.active ?? t.first))
              )
            : [],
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
