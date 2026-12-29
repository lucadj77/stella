// Il collegamento di un ospite al tavolo in rete, come lo vede la finestra del tavolo
import type { NetAsk, NetGame, NetPerson, NetRequest } from '../../../shared/tableNet'
import type { TableCard } from '../../../shared/table'

export interface GuestLink {
  you: NetPerson
  people: NetPerson[]
  game: NetGame | null
  request(r: NetRequest): void
  /** Un avviso dell'host (blocchi, automazioni) da mostrare, e chi lo ha mostrato lo toglie */
  notice: string | null
  clearNotice(): void
  /** Le facce nascoste che l'host ha mandato a chi guarda (Maiusc), per pezzo */
  faces: Record<string, TableCard>
  /** Una domanda dell'host per un'automazione della propria mossa (`ask` o `pick`) */
  ask: NetAsk | null
  /** Risponde alla domanda: ok false = annullata */
  answer(id: string, ok: boolean, piece?: string): void
}

/** La versione web pubblica, per gli ospiti quando l'app non ha la sua (beta: ha il tavolo) */
export const PUBLIC_WEB = 'https://stella.lucadj.eu/beta/'

/** Il link da dare agli ospiti per un indirizzo del server (page: la pagina scelta dall'app) */
export const guestLink = (address: string, servesPage: boolean, page?: string | null): string =>
  `${page ?? (servesPage && !isRelayAddress(address) ? `${address}/` : PUBLIC_WEB)}?join=${encodeURIComponent(address)}`

/** L'indirizzo dell'host dalla barra degli indirizzi, senza la barra finale */
export const joinAddress = (): string | null => {
  const v = new URLSearchParams(location.search).get('join')
  return v ? v.replace(/\/+$/, '') : null
}

/**
 * Un indirizzo del ripetitore di Stella (https://…/r/<stanza>) invece del server di chi ospita:
 * la pagina viene dal sito e le richieste passano da un WebSocket con la stanza
 */
export const isRelayAddress = (address: string): boolean => {
  try {
    return /^\/r\/[a-z0-9]{12,40}$/.test(new URL(address).pathname)
  } catch {
    return false
  }
}

/** La risposta di una richiesta all'host, come quella di fetch per quello che serve agli ospiti */
export interface HostReply {
  ok: boolean
  status: number
  json(): Promise<unknown>
  arrayBuffer(): Promise<ArrayBuffer>
}

export type HostCall = (
  path: string,
  init?: { method?: 'GET' | 'POST'; body?: string }
) => Promise<HostReply>

const reply = (status: number, data: Uint8Array): HostReply => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => JSON.parse(new TextDecoder().decode(data)),
  arrayBuffer: async () =>
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer
})

const toBase64 = (data: Uint8Array): string => {
  let s = ''
  for (let i = 0; i < data.length; i += 0x8000)
    s += String.fromCharCode(...data.subarray(i, i + 0x8000))
  return btoa(s)
}

const fromBase64 = (b64: string): Uint8Array => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

/**
 * Le richieste all'host: con fetch se l'indirizzo è il suo server (rete locale, tunnel), con un
 * WebSocket se è una stanza del ripetitore. Il WebSocket si riapre alla richiesta dopo una caduta.
 */
export function hostCaller(host: string): HostCall {
  if (!isRelayAddress(host))
    return (path, init) =>
      fetch(`${host}${path}`, {
        method: init?.method ?? 'GET',
        cache: 'no-store',
        ...(init?.body !== undefined
          ? { headers: { 'Content-Type': 'application/json' }, body: init.body }
          : {})
      })
  let ws: WebSocket | null = null
  let opening: Promise<WebSocket> | null = null
  let seq = 0
  const waiting = new Map<
    number,
    { status: number; parts: Uint8Array[]; ok(r: HostReply): void; fail(e: Error): void }
  >()
  const failAll = (why: string): void => {
    for (const w of waiting.values()) w.fail(new Error(why))
    waiting.clear()
  }
  const open = (): Promise<WebSocket> => {
    if (ws && ws.readyState === WebSocket.OPEN) return Promise.resolve(ws)
    if (opening) return opening
    opening = new Promise<WebSocket>((ok, fail) => {
      const s = new WebSocket(`${host.replace(/^http/, 'ws')}/ws`)
      let ping: ReturnType<typeof setInterval> | undefined
      s.onopen = () => {
        ws = s
        opening = null
        // un messaggio ogni tanto tiene aperto il collegamento (lo risponde la stanza da sola)
        ping = setInterval(() => s.send('{"t":"ping"}'), 30_000)
        ok(s)
      }
      s.onerror = () => undefined
      s.onclose = (e) => {
        clearInterval(ping)
        if (ws === s) ws = null
        if (opening) {
          opening = null
          fail(new Error(e.code === 4000 ? 'host gone' : `relay ${e.code}`))
        }
        failAll(e.code === 4000 ? 'host gone' : 'relay closed')
      }
      s.onmessage = (e) => {
        if (typeof e.data !== 'string') return
        let m: { t?: string; id?: number; s?: number; b?: string; more?: boolean }
        try {
          m = JSON.parse(e.data)
        } catch {
          return
        }
        if (m.t !== 'res' || typeof m.id !== 'number') return
        const w = waiting.get(m.id)
        if (!w) return
        if (typeof m.s === 'number' && !w.status) w.status = m.s
        if (m.b) w.parts.push(fromBase64(m.b))
        if (m.more) return
        waiting.delete(m.id)
        const size = w.parts.reduce((n, p) => n + p.length, 0)
        const all = new Uint8Array(size)
        let at = 0
        for (const p of w.parts) {
          all.set(p, at)
          at += p.length
        }
        w.ok(reply(w.status || 502, all))
      }
    })
    return opening
  }
  return async (path, init) => {
    const s = await open()
    const id = ++seq
    return new Promise<HostReply>((ok, fail) => {
      waiting.set(id, { status: 0, parts: [], ok, fail })
      s.send(
        JSON.stringify({
          t: 'req',
          id,
          m: init?.method ?? 'GET',
          p: path,
          ...(init?.body !== undefined ? { b: toBase64(new TextEncoder().encode(init.body)) } : {})
        })
      )
    })
  }
}
