// Il server del tavolo in rete, nel processo principale dell'app (l'host). Serve agli ospiti la
// pagina del tavolo (la versione web di Stella, se c'è), il progetto in ZIP, gli aggiornamenti della
// partita (Server-Sent Events) e riceve le loro richieste (POST). La partita la tiene la finestra
// dell'host: il server le passa le richieste e manda a tutti quello che lei pubblica.
// Vedi src/shared/tableNet.ts.

import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'http'
import { randomUUID } from 'crypto'
import { readFile, stat } from 'fs/promises'
import { extname, join, normalize, resolve, sep } from 'path'
import {
  changePerson,
  joinPerson,
  parseRequest,
  type NetEvent,
  type NetGame,
  type NetHostEvent,
  type NetPerson
} from '../../shared/tableNet'

export interface HostOptions {
  /** 0 = una porta libera qualsiasi */
  port?: number
  /** La cartella della versione web (index.html), se si serve anche la pagina */
  webDir?: string | null
  projectName: string
  /** Il progetto in ZIP, per gli ospiti */
  zip(): Promise<Uint8Array>
  /** Persone e richieste, per la finestra dell'host */
  onEvent(e: NetHostEvent): void
}

export interface TableHost {
  port: number
  publish(game: NetGame): void
  /** Un avviso a tutti (id null) o a una persona */
  notice(id: string | null, text: string): void
  /** L'host cambia ruolo o nome a qualcuno */
  change(id: string, change: { name?: string; color?: string; role?: NetPerson['role'] }): void
  people(): NetPerson[]
  close(): Promise<void>
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm'
}

const MAX_BODY = 2 * 1024 * 1024

function cors(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function json(res: ServerResponse, code: number, body: unknown): void {
  res.writeHead(code, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((ok, fail) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > MAX_BODY) {
        fail(new Error('too big'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => {
      try {
        ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null'))
      } catch (e) {
        fail(e)
      }
    })
    req.on('error', fail)
  })
}

export async function startTableHost(opts: HostOptions): Promise<TableHost> {
  let people: NetPerson[] = []
  let game: NetGame | null = null
  /** Le connessioni aperte di ogni persona (una pagina può averne più di una per poco) */
  const streams = new Map<string, Set<ServerResponse>>()
  const players = (): number => game?.players ?? 0

  const send = (res: ServerResponse, e: NetEvent): void => {
    res.write(`data: ${JSON.stringify(e)}\n\n`)
  }
  const sendTo = (id: string, e: NetEvent): void => {
    for (const res of streams.get(id) ?? []) send(res, e)
  }
  const broadcast = (e: NetEvent): void => {
    for (const id of streams.keys()) sendTo(id, e)
  }
  const peopleChanged = (): void => {
    for (const p of people) if (streams.has(p.id)) sendTo(p.id, { type: 'people', people, you: p })
    opts.onEvent({ type: 'people', people })
  }
  const person = (id: unknown): NetPerson | undefined =>
    typeof id === 'string' ? people.find((p) => p.id === id) : undefined

  async function serveStatic(
    req: IncomingMessage,
    res: ServerResponse,
    path: string
  ): Promise<void> {
    if (!opts.webDir) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Stella table host: open the game link from the Stella web app')
      return
    }
    const root = resolve(opts.webDir)
    const rel = normalize(decodeURIComponent(path)).replace(/^([/\\])+/, '')
    let file = resolve(root, rel || 'index.html')
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403)
      res.end()
      return
    }
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
      const data = await readFile(file)
      res.writeHead(200, {
        'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache'
      })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      res.writeHead(404)
      res.end()
    }
  }

  /** I colori dei posti tenuti dall'host o da un bot: chi entra non li prende */
  function heldColors(): string[] {
    return Object.keys(game?.reserved ?? {})
      .map((n) => game?.seats[Number(n)]?.color?.toLowerCase())
      .filter((c): c is string => !!c)
  }
  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    cors(res)
    const url = new URL(req.url ?? '/', 'http://host')
    const path = url.pathname
    if (req.method === 'OPTIONS') {
      res.writeHead(204)
      res.end()
      return
    }
    if (path === '/api/hello' && req.method === 'GET') {
      json(res, 200, {
        stella: 'table',
        project: opts.projectName,
        hasGame: !!game,
        palette: game?.palette ?? null,
        // i colori già presi da chi è dentro e dai posti dell'host e dei bot
        taken: [...people.map((p) => p.color), ...heldColors()],
        // i posti, per scegliere dove sedersi: chi li tiene
        seats: Array.from({ length: players() }, (_, n) => ({
          name: game?.seats[n]?.name ?? '',
          color: game?.seats[n]?.color ?? '',
          held: game?.reserved?.[n] ?? people.find((p) => p.role === n)?.name ?? null
        }))
      })
      return
    }
    if (path === '/api/project.zip' && req.method === 'GET') {
      const data = await opts.zip()
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': data.length })
      res.end(Buffer.from(data))
      return
    }
    if (path === '/api/join' && req.method === 'POST') {
      const body = (await readBody(req)) as {
        id?: string
        name?: unknown
        color?: unknown
        role?: unknown
      } | null
      const r = joinPerson(
        people,
        players(),
        body ?? {},
        () => randomUUID(),
        game?.palette?.filter((c) => !heldColors().includes(c)),
        game?.reserved
      )
      people = r.people
      peopleChanged()
      json(res, 200, { person: r.person })
      return
    }
    if (path === '/api/events' && req.method === 'GET') {
      const p = person(url.searchParams.get('id'))
      if (!p) {
        json(res, 404, { error: 'unknown' })
        return
      }
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        // i proxy (e i tunnel) non devono trattenere gli eventi
        'X-Accel-Buffering': 'no'
      })
      res.write(': hi\n\n')
      let set = streams.get(p.id)
      if (!set) streams.set(p.id, (set = new Set()))
      set.add(res)
      if (!p.online) people = people.map((q) => (q.id === p.id ? { ...q, online: true } : q))
      const me = person(p.id)!
      send(res, { type: 'hello', you: me, people, game, project: opts.projectName })
      peopleChanged()
      // un commento ogni tanto: i tunnel chiudono le connessioni ferme
      const beat = setInterval(() => res.write(': beat\n\n'), 20000)
      req.on('close', () => {
        clearInterval(beat)
        set!.delete(res)
        if (!set!.size) {
          streams.delete(p.id)
          people = people.map((q) => (q.id === p.id ? { ...q, online: false } : q))
          peopleChanged()
        }
      })
      return
    }
    if (path === '/api/request' && req.method === 'POST') {
      const body = (await readBody(req)) as Record<string, unknown> | null
      const p = person(body?.id)
      const request = parseRequest(body)
      if (!p || !request) {
        json(res, 400, { error: 'bad request' })
        return
      }
      if (request.kind === 'person') {
        people = changePerson(people, players(), p.id, request, game?.reserved)
        peopleChanged()
      } else if (
        p.role === 'observer' &&
        !(request.kind === 'action' && request.body.type === 'note')
      ) {
        // chi guarda soltanto non muove (ma scrive note)
        json(res, 403, { error: 'observer' })
        return
      } else opts.onEvent({ type: 'request', from: p, request })
      json(res, 200, { ok: true })
      return
    }
    if (path.startsWith('/api/')) {
      json(res, 404, { error: 'not found' })
      return
    }
    if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res, path)
    res.writeHead(405)
    res.end()
  }

  const server: Server = createServer((req, res) => {
    handle(req, res).catch((e) => {
      if (!res.headersSent) json(res, 500, { error: String((e as Error)?.message ?? e) })
      else res.end()
    })
  })
  await new Promise<void>((ok, fail) => {
    server.once('error', fail)
    server.listen(opts.port ?? 0, ok)
  })
  const address = server.address()
  const port = typeof address === 'object' && address ? address.port : 0

  return {
    port,
    publish(g) {
      game = g
      // chi sedeva in un posto che ora tiene l'host o un bot, o che non c'è più, guarda soltanto
      const moved = people.map((p) =>
        typeof p.role === 'number' && (p.role >= g.players || g.reserved?.[p.role])
          ? { ...p, role: 'observer' as const }
          : p
      )
      if (moved.some((p, i) => p !== people[i])) {
        people = moved
        peopleChanged()
      }
      broadcast({ type: 'game', game: g })
    },
    notice(id, text) {
      if (id === null) broadcast({ type: 'notice', text })
      else sendTo(id, { type: 'notice', text })
    },
    change(id, change) {
      // l'host decide lui: i posti che tiene per sé o per i bot non lo fermano
      people = changePerson(people, players(), id, change)
      peopleChanged()
    },
    people: () => people,
    async close() {
      broadcast({ type: 'bye' })
      for (const set of streams.values()) for (const res of set) res.end()
      streams.clear()
      server.closeAllConnections?.()
      await new Promise<void>((ok) => server.close(() => ok()))
    }
  }
}
