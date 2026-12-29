// Il collegamento pubblico del tavolo attraverso il ripetitore di Stella (cartella relay/ del
// repository, un Worker di Cloudflare): l'app apre un WebSocket verso una stanza nuova e ogni
// richiesta che gli ospiti mandano alla stanza la gira al server del tavolo su questo computer,
// come farebbe un tunnel. Il link è pronto appena la stanza risponde, senza aspettare DNS.

import { request } from 'http'
import { randomBytes } from 'crypto'

/** Il ripetitore pubblico di Stella; STELLA_RELAY lo cambia (per esempio wrangler dev in locale) */
export const RELAY_URL = 'https://stella-relay.lucadj77.workers.dev'

export const relayUrl = (): string | null => {
  const env = process.env.STELLA_RELAY?.trim()
  if (env === 'off') return null
  return (env || RELAY_URL).replace(/\/+$/, '')
}

/** Il sito di Stella: in v/<versione>/ la versione web di ognuna delle ultime versioni */
export const SITE = 'https://stella.lucadj.eu'

/**
 * La pagina da cui gli ospiti aprono un link del ripetitore: la versione web uguale a quella di chi
 * ospita, perché parlino allo stesso modo. Se il sito non la tiene più (versione vecchia), la beta
 * più recente, e chi ospita è invitato ad aggiornare. In sviluppo, `local` (la pagina del server
 * del tavolo, per provare sullo stesso computer) se c'è.
 */
export async function guestPage(
  version: string,
  packaged: boolean,
  local: string | null
): Promise<{ page: string; outdated: boolean }> {
  const env = process.env.STELLA_GUEST_PAGE?.trim()
  if (env) return { page: env.replace(/\/*$/, '/'), outdated: false }
  if (!packaged && local) return { page: local, outdated: false }
  const page = `${SITE}/v/${version}/`
  try {
    const r = await fetch(page, { method: 'HEAD', signal: AbortSignal.timeout(8000) })
    if (r.status === 404) return { page: `${SITE}/beta/`, outdated: true }
  } catch {
    // il sito non risponde adesso: la pagina della versione resta la scelta giusta
  }
  return { page, outdated: false }
}

export interface Relay {
  /** L'indirizzo della stanza per gli ospiti: https://…/r/<stanza> */
  url: string
  close(): void
}

/** Un pezzo di risposta, al massimo: i messaggi restano piccoli anche con il progetto in ZIP */
const CHUNK = 256 * 1024
/** Quanto si aspetta la stanza al primo collegamento */
const OPEN_MS = 15_000
/** Dopo una caduta si riprova così, poi il link si dà per chiuso */
const RETRY_MS = [1000, 2000, 4000, 8000, 15000, 30000, 60000]

/** Lettere e cifre minuscole a caso, per il nome della stanza */
const roomName = (): string => {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return [...randomBytes(16)].map((b) => abc[b % abc.length]).join('')
}

interface RelayRequest {
  t: 'req'
  rid: string
  m: string
  p: string
  b?: string
}

/** Gira una richiesta di un ospite al server del tavolo e ne raccoglie la risposta */
function forward(
  port: number,
  r: RelayRequest
): Promise<{ status: number; type: string; body: Buffer }> {
  return new Promise((ok) => {
    const body = r.b ? Buffer.from(r.b, 'base64') : null
    const req = request(
      {
        host: '127.0.0.1',
        port,
        method: r.m === 'POST' ? 'POST' : 'GET',
        path: r.p,
        headers: body
          ? { 'Content-Type': 'application/json', 'Content-Length': body.length }
          : undefined
      },
      (res) => {
        const parts: Buffer[] = []
        res.on('data', (c: Buffer) => parts.push(c))
        res.on('end', () =>
          ok({
            status: res.statusCode ?? 502,
            type: String(res.headers['content-type'] ?? ''),
            body: Buffer.concat(parts)
          })
        )
        res.on('error', () => ok({ status: 502, type: '', body: Buffer.alloc(0) }))
      }
    )
    req.on('error', () => ok({ status: 502, type: '', body: Buffer.alloc(0) }))
    req.end(body ?? undefined)
  })
}

/**
 * Apre una stanza del ripetitore per il server del tavolo sulla porta `port`. Errore
 * `relay-unreachable` se la stanza non risponde; `onExit` se il collegamento cade e non torna.
 */
export async function openRelay(
  port: number,
  base: string,
  opts: { onExit?: () => void } = {}
): Promise<Relay> {
  const room = roomName()
  const key = randomBytes(24).toString('base64url')
  const wsUrl = `${base.replace(/^http/, 'ws')}/host?room=${room}&key=${key}`
  let closed = false
  let socket: WebSocket | null = null
  let ping: ReturnType<typeof setInterval> | null = null

  const send = (s: WebSocket, msg: unknown): void => {
    if (s.readyState === WebSocket.OPEN) s.send(JSON.stringify(msg))
  }
  const handle = async (s: WebSocket, data: unknown): Promise<void> => {
    if (typeof data !== 'string') return
    let msg: RelayRequest
    try {
      msg = JSON.parse(data)
    } catch {
      return
    }
    if (msg.t !== 'req' || typeof msg.rid !== 'string' || typeof msg.p !== 'string') return
    if (!msg.p.startsWith('/api/')) return
    const res = await forward(port, msg)
    let at = 0
    do {
      const part = res.body.subarray(at, at + CHUNK)
      at += CHUNK
      send(s, {
        t: 'res',
        rid: msg.rid,
        ...(at <= CHUNK ? { s: res.status, ct: res.type } : {}),
        ...(part.length ? { b: part.toString('base64') } : {}),
        ...(at < res.body.length ? { more: true } : {})
      })
    } while (at < res.body.length)
  }

  /** Un collegamento alla stanza; si risolve quando la stanza dice che è pronta */
  const connect = (): Promise<WebSocket> =>
    new Promise((ok, fail) => {
      const s = new WebSocket(wsUrl)
      let ready = false
      const timer = setTimeout(() => {
        if (!ready) {
          s.close()
          fail(new Error('relay-unreachable'))
        }
      }, OPEN_MS)
      s.onmessage = (e) => {
        if (!ready) {
          if (typeof e.data === 'string' && e.data.includes('"ready"')) {
            ready = true
            clearTimeout(timer)
            ok(s)
          }
          return
        }
        void handle(s, e.data)
      }
      s.onerror = () => undefined
      s.onclose = (e) => {
        clearTimeout(timer)
        if (!ready) {
          fail(new Error(e.code === 1006 ? 'relay-unreachable' : `relay-refused ${e.code}`))
          return
        }
        if (socket === s) {
          socket = null
          if (!closed) void reconnect()
        }
      }
    })

  const keepAlive = (): void => {
    if (ping) clearInterval(ping)
    // un messaggio ogni tanto: la stanza lo risponde da sola, senza svegliarsi
    ping = setInterval(() => socket && send(socket, { t: 'ping' }), 30_000)
  }

  const reconnect = async (): Promise<void> => {
    for (const wait of RETRY_MS) {
      await new Promise((r) => setTimeout(r, wait))
      if (closed) return
      try {
        socket = await connect()
        return
      } catch {
        // si riprova
      }
    }
    if (ping) clearInterval(ping)
    if (!closed) opts.onExit?.()
  }

  socket = await connect()
  keepAlive()
  return {
    url: `${base}/r/${room}`,
    close() {
      closed = true
      if (ping) clearInterval(ping)
      socket?.close(1000, 'bye')
      socket = null
    }
  }
}
