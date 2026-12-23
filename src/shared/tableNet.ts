// Il tavolo di gioco in rete (fase 4). Chi apre il tavolo in Stella fa da host: tiene la partita
// (l'elenco delle mosse) e la manda a chi si collega dal browser; gli ospiti mandano all'host le
// loro mosse, che l'host mette in fila, fa passare dalle automazioni e rimanda a tutti.
// Il trasporto è HTTP semplice: gli aggiornamenti arrivano con il long polling (la pagina chiede
// «cosa c'è dopo», la risposta arriva appena c'è), le richieste con POST. Niente dipendenze e
// passa dai tunnel.
//
// Ogni ospite riceve solo quello che il suo ruolo vede (tableFilter.ts): lo stato di adesso, già
// filtrato, le righe del log e i punteggi, non l'inizio della partita e le mosse complete.

import type { TableAction, TableActionBody, TableCard, TableState } from './table'
import type { ScoreSheet } from './tableScore'

/** Il ruolo di chi è al tavolo: un posto (da 0), osservatore o amministratore */
/** watcher = osservatore completo: vede tutto come l'amministratore, ma non muove */
export type NetRole = 'admin' | 'observer' | 'watcher' | number

export interface NetPerson {
  id: string
  name: string
  color: string
  role: NetRole
  /** Collegato adesso (le pagine chiuse restano nell'elenco, con il loro posto) */
  online: boolean
}

/** La partita come la manda l'host */
export interface NetGame {
  /** Il tavolo del progetto (nome in tables/) */
  table: string
  players: number
  /** Le varianti scelte (righe `variant` del tavolo) */
  picks?: Record<string, string | boolean>
  seats: { name: string; color: string }[]
  /** I colori fra cui sceglie chi entra (li decide l'amministratore) */
  palette?: string[]
  /**
   * L'host disegna le facce delle carte come immagini (/api/face?v=…&key=…): il valore cambia
   * quando cambia il progetto, così le immagini vecchie non restano in memoria
   */
  faces?: string
  /** I posti tenuti dall'amministratore per sé o per un bot: chi entra non li prende */
  reserved?: Reserved
  /** Con `view`: lo stato di adesso come lo vede chi riceve, non l'inizio */
  start: TableState
  /** Con `view`: solo il capo di ogni mossa (chi, cosa, su quale pezzo) */
  actions: TableAction[]
  /** La partita già filtrata per chi la riceve: `start` è lo stato attuale */
  view?: true
  /** Le righe del log come le vede chi riceve */
  log?: NetLogLine[]
  /** I punteggi, calcolati dall'host */
  sheet?: ScoreSheet | null
  /** «Fine test»: l'host chiede a chi gioca di rispondere alle domande di fine partita */
  ask?: true
}

/** Una riga del log per un ospite: la mossa (numero e chi) e il testo */
export interface NetLogLine {
  n: number
  by?: string
  /** Riga dei turni (senza il colore di chi muove) */
  turn?: boolean
  /** Una nota (la scheda Note mostra solo queste) */
  note?: boolean
  text: string
}

/** Quello che cambia da un ruolo all'altro */
export type NetView = Required<Pick<NetGame, 'start' | 'actions' | 'log' | 'sheet'>>

/** Posto (da 0) → chi lo tiene oltre agli ospiti: l'host stesso o un bot */
export type Reserved = Record<number, 'host' | 'bot'>

/** Quello che un ospite chiede all'host, oltre a entrare */
export type NetRequest =
  | { kind: 'action'; body: TableActionBody }
  /** Un pulsante del tavolo, che esegue un'automazione per un posto */
  | { kind: 'press'; auto: string; seat: number | null; piece?: string }
  /** Annulla l'ultima mossa, se è sua */
  | { kind: 'undo' }
  | { kind: 'person'; name?: string; color?: string; role?: NetRole }
  /** Indica un punto del tavolo (Tab): una freccia per tutti, per qualche secondo */
  | { kind: 'point'; x: number; y: number }
  /** La risposta a una domanda dell'host (NetAsk): ok false = annullata */
  | { kind: 'answer'; ask: string; ok: boolean; piece?: string }

/**
 * Una domanda dell'host a chi ha fatto la mossa, per un'automazione della sua catena: confermare
 * (`ask`) o scegliere un pezzo (`pick`). I testi li traduce chi riceve, nella sua lingua.
 */
export interface NetAsk {
  id: string
  /** Il nome dell'automazione */
  auto: string
  /** `pick`: i pezzi fra cui scegliere e il testo scritto nel tavolo, se c'è */
  pick?: { ids: string[]; prompt?: string }
}

/** Una freccia che indica un punto del tavolo: non è una mossa, non va nel registro */
export interface NetPointer {
  /** Chi indica: l'id della persona, 'host' o 'me' */
  who: string
  name: string
  color: string
  x: number
  y: number
}

/** Quello che l'host manda agli ospiti */
export type NetEvent =
  | { type: 'hello'; you: NetPerson; people: NetPerson[]; game: NetGame | null; project: string }
  | { type: 'game'; game: NetGame }
  | { type: 'people'; people: NetPerson[]; you?: NetPerson }
  | { type: 'notice'; text: string }
  /** La faccia nascosta di un pezzo che chi riceve sta guardando (Maiusc) */
  | { type: 'face'; id: string; card: TableCard }
  /** Qualcuno indica un punto del tavolo */
  | { type: 'point'; pointer: NetPointer }
  /** Una domanda a chi riceve, per un'automazione che ha fatto partire */
  | { type: 'ask'; ask: NetAsk }
  /** La domanda non vale più (risposta arrivata, tempo scaduto, annullata dall'host) */
  | { type: 'askDone'; id: string }
  /** L'host ha chiuso il tavolo */
  | { type: 'bye' }

/** Cosa l'host riceve dal server (nel processo principale) */
export type NetHostEvent =
  | { type: 'people'; people: NetPerson[] }
  | { type: 'request'; from: NetPerson; request: NetRequest }
  /** Un ospite vuole una faccia come immagine: la finestra la disegna e la rimanda (faceDone) */
  | { type: 'faceWanted'; id: number; key: string }
  /** Un ospite indica un punto del tavolo */
  | { type: 'point'; pointer: NetPointer }
  /**
   * Il link pubblico: attempt = si aspetta che Cloudflare pubblichi il link n° attempt;
   * slow = finiti i tentativi, si continua ad aspettare; closed = il link già dato si è chiuso;
   * url = il link già dato ha cambiato indirizzo (riserva localhost.run)
   */
  | { type: 'tunnel'; attempt?: number; slow?: boolean; closed?: boolean; url?: string }

/** Il primo posto libero, se c'è; se no si guarda soltanto */
export function freeRole(
  people: NetPerson[],
  players: number,
  except?: string,
  reserved: Reserved = {}
): NetRole {
  for (let n = 0; n < players; n++) if (seatFree(people, n, except, reserved)) return n
  return 'observer'
}

/** Un posto che nessun altro tiene: né un ospite, né l'host, né un bot */
export function seatFree(
  people: NetPerson[],
  seat: number,
  except?: string,
  reserved: Reserved = {}
): boolean {
  return !reserved[seat] && !people.some((p) => p.id !== except && p.role === seat)
}

const clean = (s: unknown, max: number): string =>
  typeof s === 'string'
    ? s
        .replace(/\p{Cc}/gu, ' ')
        .trim()
        .slice(0, max)
    : ''

const COLOR = /^#[0-9a-f]{6}$/i

/**
 * Chi entra: un nome, un colore e un posto libero (osservatore se i posti sono pieni). Chi torna
 * con lo stesso id riprende il suo posto.
 */
export function joinPerson(
  people: NetPerson[],
  players: number,
  ask: { id?: string; name?: unknown; color?: unknown; role?: unknown },
  newId: () => string,
  /** Con una tavolozza, un colore fuori da lei diventa il primo libero */
  palette?: string[],
  reserved: Reserved = {}
): { people: NetPerson[]; person: NetPerson } {
  const old = ask.id ? people.find((p) => p.id === ask.id) : undefined
  const name = clean(ask.name, 40) || old?.name || 'Guest'
  let color =
    typeof ask.color === 'string' && COLOR.test(ask.color) ? ask.color : (old?.color ?? '#2f6fde')
  if (palette?.length && !palette.includes(color.toLowerCase())) {
    const taken = new Set(people.filter((p) => p.id !== old?.id).map((p) => p.color))
    color = palette.find((c) => !taken.has(c)) ?? palette[0]
  }
  // il posto chiesto, se è libero; osservatore se lo chiede; se no il primo libero
  const r = ask.role
  const role: NetRole =
    r === 'observer'
      ? 'observer'
      : typeof r === 'number' &&
          Number.isInteger(r) &&
          r >= 0 &&
          r < players &&
          seatFree(people, r, old?.id, reserved)
        ? r
        : old &&
            (typeof old.role !== 'number' || seatFree(people, old.role as number, old.id, reserved))
          ? old.role
          : freeRole(people, players, old?.id, reserved)
  if (old) {
    const person = { ...old, name, color, role, online: true }
    return { people: people.map((p) => (p.id === old.id ? person : p)), person }
  }
  const person: NetPerson = { id: newId(), name, color, role, online: true }
  return { people: [...people, person], person }
}

/** Un cambio di nome, colore o ruolo; un posto già preso da un altro non si prende */
export function changePerson(
  people: NetPerson[],
  players: number,
  id: string,
  change: { name?: unknown; color?: unknown; role?: unknown },
  reserved: Reserved = {}
): NetPerson[] {
  return people.map((p) => {
    if (p.id !== id) return p
    const next = { ...p }
    const name = clean(change.name, 40)
    if (name) next.name = name
    if (typeof change.color === 'string' && COLOR.test(change.color)) next.color = change.color
    const r = change.role
    if (r === 'admin' || r === 'observer' || r === 'watcher') next.role = r
    else if (
      typeof r === 'number' &&
      Number.isInteger(r) &&
      r >= 0 &&
      r < players &&
      seatFree(people, r, id, reserved)
    )
      next.role = r
    return next
  })
}

/** Il nome con cui un ospite firma le mosse: quello del suo posto, se ne ha uno */
export const signature = (p: NetPerson, seatName: (n: number) => string): string =>
  typeof p.role === 'number' ? seatName(p.role) : p.name

/** I posti come li vede il tavolo: nome e colore di chi siede, se no quelli che c'erano */
export function seatsFrom(
  people: NetPerson[],
  seats: { name: string; color: string }[],
  players: number
): { name: string; color: string }[] {
  const out = Array.from(
    { length: Math.max(players, seats.length) },
    (_, n) => seats[n] ?? { name: '', color: '' }
  )
  for (const p of people)
    if (typeof p.role === 'number' && p.role < out.length)
      out[p.role] = { name: p.name, color: p.color }
  return out
}

/** Legge una richiesta arrivata in POST; null se non ha senso */
export function parseRequest(v: unknown): NetRequest | null {
  if (!v || typeof v !== 'object') return null
  const r = v as Record<string, unknown>
  if (r.kind === 'action') {
    const b = r.body as Record<string, unknown> | undefined
    if (!b || typeof b !== 'object' || typeof b.type !== 'string' || typeof b.id !== 'string')
      return null
    return { kind: 'action', body: b as unknown as TableActionBody }
  }
  if (r.kind === 'press') {
    if (typeof r.auto !== 'string') return null
    const seat = typeof r.seat === 'number' && Number.isInteger(r.seat) ? r.seat : null
    const piece = typeof r.piece === 'string' && r.piece.length < 100 ? r.piece : undefined
    return { kind: 'press', auto: r.auto, seat, ...(piece ? { piece } : {}) }
  }
  if (r.kind === 'undo') return { kind: 'undo' }
  if (r.kind === 'answer') {
    if (typeof r.ask !== 'string' || r.ask.length > 100) return null
    const piece = typeof r.piece === 'string' && r.piece.length < 100 ? r.piece : undefined
    return { kind: 'answer', ask: r.ask, ok: r.ok === true, ...(piece ? { piece } : {}) }
  }
  if (r.kind === 'point') {
    const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
    if (!ok(r.x) || !ok(r.y) || Math.abs(r.x) > 1e5 || Math.abs(r.y) > 1e5) return null
    return { kind: 'point', x: r.x, y: r.y }
  }
  if (r.kind === 'person') {
    const out: NetRequest = { kind: 'person' }
    if (typeof r.name === 'string') out.name = r.name
    if (typeof r.color === 'string') out.color = r.color
    if (
      r.role === 'admin' ||
      r.role === 'observer' ||
      r.role === 'watcher' ||
      typeof r.role === 'number'
    )
      out.role = r.role as NetRole
    return out
  }
  return null
}
