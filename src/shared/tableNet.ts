// Il tavolo di gioco in rete (fase 4). Chi apre il tavolo in Stella fa da host: tiene la partita
// (l'elenco delle mosse) e la manda a chi si collega dal browser; gli ospiti mandano all'host le
// loro mosse, che l'host mette in fila, fa passare dalle automazioni e rimanda a tutti.
// Il trasporto è HTTP semplice: gli aggiornamenti arrivano con Server-Sent Events (EventSource,
// che si ricollega da solo), le richieste con POST. Niente dipendenze e passa dai tunnel.
//
// Prima versione: ogni ospite riceve tutta la partita e la sua finestra nasconde quello che il
// suo posto non deve vedere (le mani degli altri, le aree coperte), come in Tabletop Simulator.

import type { TableAction, TableActionBody, TableState } from './table'

/** Il ruolo di chi è al tavolo: un posto (da 0), osservatore o amministratore */
export type NetRole = 'admin' | 'observer' | number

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
  seats: { name: string; color: string }[]
  /** I colori fra cui sceglie chi entra (li decide l'amministratore) */
  palette?: string[]
  start: TableState
  actions: TableAction[]
}

/** Quello che un ospite chiede all'host, oltre a entrare */
export type NetRequest =
  | { kind: 'action'; body: TableActionBody }
  /** Un pulsante del tavolo, che esegue un'automazione per un posto */
  | { kind: 'press'; auto: string; seat: number | null }
  /** Annulla l'ultima mossa, se è sua */
  | { kind: 'undo' }
  | { kind: 'person'; name?: string; color?: string; role?: NetRole }

/** Quello che l'host manda agli ospiti */
export type NetEvent =
  | { type: 'hello'; you: NetPerson; people: NetPerson[]; game: NetGame | null; project: string }
  | { type: 'game'; game: NetGame }
  | { type: 'people'; people: NetPerson[]; you?: NetPerson }
  | { type: 'notice'; text: string }
  /** L'host ha chiuso il tavolo */
  | { type: 'bye' }

/** Cosa l'host riceve dal server (nel processo principale) */
export type NetHostEvent =
  | { type: 'people'; people: NetPerson[] }
  | { type: 'request'; from: NetPerson; request: NetRequest }

/** Il primo posto libero, se c'è; se no si guarda soltanto */
export function freeRole(people: NetPerson[], players: number, except?: string): NetRole {
  const taken = new Set(people.filter((p) => p.id !== except).map((p) => p.role))
  for (let n = 0; n < players; n++) if (!taken.has(n)) return n
  return 'observer'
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
  ask: { id?: string; name?: unknown; color?: unknown },
  newId: () => string,
  /** Con una tavolozza, un colore fuori da lei diventa il primo libero */
  palette?: string[]
): { people: NetPerson[]; person: NetPerson } {
  const old = ask.id ? people.find((p) => p.id === ask.id) : undefined
  const name = clean(ask.name, 40) || old?.name || 'Guest'
  let color =
    typeof ask.color === 'string' && COLOR.test(ask.color) ? ask.color : (old?.color ?? '#2f6fde')
  if (palette?.length && !palette.includes(color.toLowerCase())) {
    const taken = new Set(people.filter((p) => p.id !== old?.id).map((p) => p.color))
    color = palette.find((c) => !taken.has(c)) ?? palette[0]
  }
  if (old) {
    const person = { ...old, name, color, online: true }
    return { people: people.map((p) => (p.id === old.id ? person : p)), person }
  }
  const person: NetPerson = {
    id: newId(),
    name,
    color,
    role: freeRole(people, players),
    online: true
  }
  return { people: [...people, person], person }
}

/** Un cambio di nome, colore o ruolo; un posto già preso da un altro non si prende */
export function changePerson(
  people: NetPerson[],
  players: number,
  id: string,
  change: { name?: unknown; color?: unknown; role?: unknown }
): NetPerson[] {
  return people.map((p) => {
    if (p.id !== id) return p
    const next = { ...p }
    const name = clean(change.name, 40)
    if (name) next.name = name
    if (typeof change.color === 'string' && COLOR.test(change.color)) next.color = change.color
    const r = change.role
    if (r === 'admin' || r === 'observer') next.role = r
    else if (
      typeof r === 'number' &&
      Number.isInteger(r) &&
      r >= 0 &&
      r < players &&
      !people.some((q) => q.id !== id && q.role === r)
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
    return { kind: 'press', auto: r.auto, seat }
  }
  if (r.kind === 'undo') return { kind: 'undo' }
  if (r.kind === 'person') {
    const out: NetRequest = { kind: 'person' }
    if (typeof r.name === 'string') out.name = r.name
    if (typeof r.color === 'string') out.color = r.color
    if (r.role === 'admin' || r.role === 'observer' || typeof r.role === 'number')
      out.role = r.role as NetRole
    return out
  }
  return null
}
