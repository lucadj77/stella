// Il ripetitore dei tavoli in rete di Stella. Chi ospita apre da Stella un WebSocket verso una
// stanza (un Durable Object per tavolo); gli ospiti, nel browser, entrano nella stessa stanza con un
// WebSocket o con normali richieste HTTP. La stanza non tiene la partita e non salva niente: passa
// ogni richiesta degli ospiti al computer di chi ospita e gli rimanda la risposta.
//
// Indirizzi (R = questo Worker, CODE = la stanza):
//   wss://R/host?room=CODE&key=SEGRETO   chi ospita (il primo che arriva con una chiave la tiene)
//   wss://R/r/CODE/ws                    un ospite: messaggi {t:'req'} e risposte {t:'res'}
//   https://R/r/CODE/api/...             un ospite con HTTP (per esempio le immagini delle facce)
//
// Messaggi (JSON, corpi in base64):
//   ospite → stanza   {t:'req', id, m, p, b?}
//   stanza → host     {t:'req', rid, m, p, b?}
//   host → stanza     {t:'res', rid, s, ct?, b?, more?}   (more = seguono altri pezzi)
//   stanza → ospite   {t:'res', id, s, ct?, b?, more?}

import { DurableObject } from 'cloudflare:workers'

interface Env {
  ROOMS: DurableObjectNamespace<Room>
}

/** Le stanze hanno nomi lunghi e casuali, come i link dei tunnel */
const ROOM = /^[a-z0-9]{12,40}$/
const KEY = /^[A-Za-z0-9_-]{16,80}$/
/** Un messaggio di un ospite, al massimo (il server del tavolo accetta corpi fino a 512 KB) */
const MAX_GUEST_FRAME = 768 * 1024
/** Ospiti collegati alla stessa stanza, al massimo (il tavolo ne accetta 24) */
const MAX_GUESTS = 40
/** Una richiesta HTTP aspetta la risposta di chi ospita al massimo così */
const HTTP_WAIT_MS = 60_000
/** Una stanza senza chi ospita si dimentica dopo un giorno */
const FORGET_MS = 24 * 3600_000

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
}

const text = (status: number, body: string): Response =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...cors } })

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (url.pathname === '/') return text(200, 'Stella table relay')
    if (url.pathname === '/host') {
      const room = url.searchParams.get('room') ?? ''
      if (!ROOM.test(room) || !KEY.test(url.searchParams.get('key') ?? ''))
        return text(400, 'bad room')
      return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(req)
    }
    const m = /^\/r\/([a-z0-9]+)(\/.*)$/.exec(url.pathname)
    if (!m || !ROOM.test(m[1])) return text(404, 'not found')
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req)
  }
}

interface Pending {
  status: number
  type: string
  parts: Uint8Array[]
  done(r: Response): void
}

export class Room extends DurableObject<Env> {
  /** Le richieste HTTP degli ospiti che aspettano chi ospita (solo in memoria: sono brevi) */
  private pending = new Map<string, Pending>()
  private seq = 0

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    // i messaggi per tenere aperto il collegamento li risponde Cloudflare, senza svegliare la stanza
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'))
  }

  private host(): WebSocket | null {
    return this.ctx.getWebSockets('host')[0] ?? null
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url)
    const upgrade = req.headers.get('Upgrade') === 'websocket'
    if (url.pathname === '/host') {
      if (!upgrade) return text(426, 'websocket only')
      const key = url.searchParams.get('key') ?? ''
      const owner = await this.ctx.storage.get<string>('key')
      if (owner && owner !== key) return text(403, 'room taken')
      if (!owner) await this.ctx.storage.put('key', key)
      await this.ctx.storage.deleteAlarm()
      // chi ospita si ricollega (rete caduta): il collegamento vecchio non serve più
      for (const old of this.ctx.getWebSockets('host')) old.close(4001, 'replaced')
      const [client, server] = Object.values(new WebSocketPair())
      this.ctx.acceptWebSocket(server, ['host'])
      server.send(JSON.stringify({ t: 'ready', guests: this.ctx.getWebSockets('guest').length }))
      return new Response(null, { status: 101, webSocket: client })
    }
    const path = url.pathname.replace(/^\/r\/[a-z0-9]+/, '')
    if (path === '/ws') {
      if (!upgrade) return text(426, 'websocket only')
      if (!this.host()) return text(404, 'no table')
      if (this.ctx.getWebSockets('guest').length >= MAX_GUESTS) return text(503, 'full')
      const [client, server] = Object.values(new WebSocketPair())
      const cid = crypto.randomUUID().slice(0, 8)
      this.ctx.acceptWebSocket(server, ['guest', `g:${cid}`])
      server.serializeAttachment({ cid })
      return new Response(null, { status: 101, webSocket: client })
    }
    if (!path.startsWith('/api/')) return text(404, 'not found')
    const host = this.host()
    if (!host) return text(404, 'no table')
    const body = req.method === 'POST' ? new Uint8Array(await req.arrayBuffer()) : null
    if (body && body.length > MAX_GUEST_FRAME) return text(413, 'too big')
    const rid = `h:${++this.seq}`
    return new Promise<Response>((done) => {
      const timer = setTimeout(() => {
        if (this.pending.delete(rid)) done(text(504, 'host did not answer'))
      }, HTTP_WAIT_MS)
      this.pending.set(rid, {
        status: 0,
        type: '',
        parts: [],
        done: (r) => {
          clearTimeout(timer)
          done(r)
        }
      })
      host.send(
        JSON.stringify({
          t: 'req',
          rid,
          m: req.method,
          p: path + url.search,
          ...(body?.length ? { b: toBase64(body) } : {})
        })
      )
    })
  }

  async webSocketMessage(ws: WebSocket, data: string | ArrayBuffer): Promise<void> {
    if (typeof data !== 'string') return
    const tags = this.ctx.getTags(ws)
    if (tags.includes('host')) return this.fromHost(data)
    if (data.length > MAX_GUEST_FRAME) {
      ws.close(1009, 'too big')
      return
    }
    let msg: { t?: unknown; id?: unknown; m?: unknown; p?: unknown; b?: unknown }
    try {
      msg = JSON.parse(data)
    } catch {
      return
    }
    if (msg.t === 'ping') {
      ws.send('{"t":"pong"}')
      return
    }
    if (msg.t !== 'req' || typeof msg.id !== 'number' || typeof msg.p !== 'string') return
    if (!msg.p.startsWith('/api/')) return
    const { cid } = ws.deserializeAttachment() as { cid: string }
    const host = this.host()
    if (!host) {
      ws.send(JSON.stringify({ t: 'res', id: msg.id, s: 503 }))
      return
    }
    host.send(
      JSON.stringify({
        t: 'req',
        rid: `${cid}|${msg.id}`,
        m: msg.m === 'POST' ? 'POST' : 'GET',
        p: msg.p,
        ...(typeof msg.b === 'string' ? { b: msg.b } : {})
      })
    )
  }

  private fromHost(data: string): void {
    let msg: { t?: unknown; rid?: unknown; s?: unknown; ct?: unknown; b?: unknown; more?: unknown }
    try {
      msg = JSON.parse(data)
    } catch {
      return
    }
    if (msg.t === 'ping') {
      this.host()?.send('{"t":"pong"}')
      return
    }
    if (msg.t !== 'res' || typeof msg.rid !== 'string') return
    const rid = msg.rid
    if (rid.startsWith('h:')) {
      const p = this.pending.get(rid)
      if (!p) return
      if (typeof msg.s === 'number' && !p.status) p.status = msg.s
      if (typeof msg.ct === 'string' && !p.type) p.type = msg.ct
      if (typeof msg.b === 'string') p.parts.push(fromBase64(msg.b))
      if (msg.more) return
      this.pending.delete(rid)
      p.done(
        new Response(concat(p.parts), {
          status: p.status || 502,
          headers: { 'Content-Type': p.type || 'application/octet-stream', ...cors }
        })
      )
      return
    }
    const bar = rid.indexOf('|')
    const guest = this.ctx.getWebSockets(`g:${rid.slice(0, bar)}`)[0]
    if (!guest) return
    // all'ospite il messaggio com'è, con il suo numero di richiesta
    guest.send(JSON.stringify({ ...msg, rid: undefined, id: Number(rid.slice(bar + 1)) }))
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    if (!this.ctx.getTags(ws).includes('host') || code === 4001) return
    if (this.ctx.getWebSockets('host').some((h) => h !== ws)) return
    // chi ospita ha chiuso: gli ospiti lo sanno subito, la stanza si dimentica fra un giorno
    for (const g of this.ctx.getWebSockets('guest')) g.close(4000, 'host gone')
    for (const p of this.pending.values()) p.done(text(503, 'host gone'))
    this.pending.clear()
    await this.ctx.storage.setAlarm(Date.now() + FORGET_MS)
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    await this.webSocketClose(ws, 1006)
  }

  async alarm(): Promise<void> {
    if (!this.host()) await this.ctx.storage.deleteAll()
  }
}

function toBase64(data: Uint8Array): string {
  let s = ''
  for (let i = 0; i < data.length; i += 0x8000)
    s += String.fromCharCode(...data.subarray(i, i + 0x8000))
  return btoa(s)
}

function fromBase64(b64: string): Uint8Array {
  const s = atob(b64)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) {
    out.set(p, at)
    at += p.length
  }
  return out
}
