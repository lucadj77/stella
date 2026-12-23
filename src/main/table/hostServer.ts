// Il server del tavolo in rete, nel processo principale dell'app (l'host). Serve agli ospiti la
// pagina del tavolo (la versione web di Stella, se c'è), il progetto in ZIP, gli aggiornamenti della
// partita (long polling: i tunnel rapidi di Cloudflare non lasciano passare i Server-Sent Events) e
// riceve le loro richieste (POST). La partita la tiene la finestra
// dell'host: il server le passa le richieste e manda a tutti quello che lei pubblica.
// Vedi src/shared/tableNet.ts.

import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'http'
import { randomUUID } from 'crypto'
import { readFile, stat } from 'fs/promises'
import { promisify } from 'util'
import { brotliCompress, constants as zlib, gzip } from 'zlib'
import { extname, join, normalize, resolve, sep } from 'path'
import {
  changePerson,
  joinPerson,
  parseRequest,
  type NetAsk,
  type NetEvent,
  type NetGame,
  type NetHostEvent,
  type NetPerson,
  type NetPointer,
  type NetView
} from '../../shared/tableNet'
import { personKey, viewKey } from '../../shared/tableFilter'
import type { TableCard } from '../../shared/table'

export interface HostOptions {
  /** 0 = una porta libera qualsiasi */
  port?: number
  /** La cartella della versione web (index.html), se si serve anche la pagina */
  webDir?: string | null
  projectName: string
  /** Il codice che chi entra deve dare; '' = nessuno */
  pin?: string
  /** Il progetto in ZIP per gli ospiti: i file del gioco e il tavolo in uso */
  zip(table: string | null): Promise<Uint8Array>
  /** Persone e richieste, per la finestra dell'host */
  onEvent(e: NetHostEvent): void
}

export interface TableHost {
  port: number
  /**
   * La partita: le parti comuni e, per ogni ruolo (personKey), quello che vede; chi ha un ruolo senza
   * vista non riceve la partita finché l'host non la manda
   */
  publish(game: NetGame, views: Record<string, NetView>): void
  /** La faccia nascosta di un pezzo, solo a chi la sta guardando */
  face(id: string, piece: string, card: TableCard): void
  /** La faccia di una carta disegnata dalla finestra dell'host (SVG senza HTML), o null */
  faceDone(id: number, svg: string | null): void
  /** L'host indica un punto del tavolo: lo vedono tutti gli ospiti */
  point(pointer: NetPointer): void
  /** Un avviso a tutti (id null) o a una persona */
  notice(id: string | null, text: string): void
  /** Una domanda a una persona (conferma o scelta di un pezzo); ask null = non vale più */
  ask(id: string, ask: NetAsk | null, askId?: string): void
  /** L'host cambia ruolo o nome a qualcuno */
  change(id: string, change: { name?: string; color?: string; role?: NetPerson['role'] }): void
  people(): NetPerson[]
  close(): Promise<void>
}

const brotli = promisify(brotliCompress)
const gzipAsync = promisify(gzip)
/** I tipi di file che si comprimono (testo): le immagini lo sono già */
const PACK = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.wasm', '.webmanifest'])

/**
 * Comprime un file per gli ospiti (brotli o gzip, come accetta il browser), una volta sola per
 * versione del file: i tunnel gratuiti possono essere lenti e i file dell'app pesano qualche MB
 */
const packed = new Map<string, Promise<Buffer>>()
function pack(file: string, mtime: number, data: Buffer, how: 'br' | 'gzip'): Promise<Buffer> {
  const key = `${how}|${file}|${mtime}`
  let p = packed.get(key)
  if (!p) {
    p =
      how === 'br'
        ? brotli(data, {
            params: {
              [zlib.BROTLI_PARAM_QUALITY]: 9,
              [zlib.BROTLI_PARAM_SIZE_HINT]: data.length
            }
          })
        : gzipAsync(data, { level: 9 })
    packed.set(key, p)
    p.catch(() => packed.delete(key))
  }
  return p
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

const MAX_BODY = 512 * 1024
/** Le persone al tavolo, al massimo (giocatori e osservatori) */
export const MAX_PEOPLE = 24
/** Le richieste di una persona, al massimo, in RATE_MS */
const MAX_REQUESTS = 40
const RATE_MS = 10000
/** Una freccia (Tab) ogni tanto, per persona */
const POINT_MS = 80
/** Gli ingressi (anche falliti) di tutti, al massimo, in un minuto */
const MAX_JOINS = 30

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
  let views: Record<string, NetView> = {}
  /** La partita come la vede una persona (null = il suo ruolo non ha ancora una vista) */
  const gameFor = (p: NetPerson): NetGame | null => {
    const v = game && (views[personKey(p)] ?? views[viewKey(p.role)])
    return game && v ? { ...game, ...v, view: true } : null
  }
  /** Il ruolo per cui ognuno ha ricevuto la partita l'ultima volta */
  const sentAs = new Map<string, string>()
  const sendGame = (p: NetPerson): void => {
    const g = gameFor(p)
    if (!g) return
    sentAs.set(p.id, personKey(p))
    sendTo(p.id, { type: 'game', game: g })
  }
  /**
   * Gli eventi che aspettano ogni persona, numerati, e la sua richiesta in attesa (long polling):
   * la pagina chiede «dopo il numero N» e la risposta arriva appena c'è qualcosa, o vuota dopo un po'
   */
  const boxes = new Map<
    string,
    {
      queue: { seq: number; e: NetEvent }[]
      seq: number
      wait: ServerResponse | null
      seen: number
    }
  >()
  const players = (): number => game?.players ?? 0
  const pin = (opts.pin ?? '').trim()
  /** Gli ingressi dell'ultimo minuto e le richieste recenti di ognuno, per i limiti */
  const joins: number[] = []
  const rate = new Map<string, number[]>()
  const pointedAt = new Map<string, number>()

  const flush = (id: string): void => {
    const box = boxes.get(id)
    if (!box?.wait || !box.queue.length) return
    const res = box.wait
    box.wait = null
    json(res, 200, { events: box.queue.map((q) => q.e), last: box.seq })
  }
  const sendTo = (id: string, e: NetEvent): void => {
    const box = boxes.get(id)
    if (!box) return
    // della partita e delle persone conta solo l'ultima versione
    if (e.type === 'game' || e.type === 'people')
      box.queue = box.queue.filter((q) => q.e.type !== e.type)
    // della freccia di qualcuno conta solo l'ultima posizione
    if (e.type === 'point')
      box.queue = box.queue.filter((q) => q.e.type !== 'point' || q.e.pointer.who !== e.pointer.who)
    box.queue.push({ seq: ++box.seq, e })
    if (box.queue.length > 200) box.queue.splice(0, box.queue.length - 200)
    flush(id)
  }
  const broadcast = (e: NetEvent): void => {
    for (const id of boxes.keys()) sendTo(id, e)
  }
  const peopleChanged = (): void => {
    for (const p of people)
      if (boxes.has(p.id)) {
        sendTo(p.id, { type: 'people', people, you: p })
        // chi ha cambiato ruolo riceve la partita come la vede adesso
        if (sentAs.get(p.id) !== personKey(p)) sendGame(p)
      }
    opts.onEvent({ type: 'people', people })
  }
  /** Chi non chiede aggiornamenti da un po' è scollegato */
  const OFFLINE_MS = 45000
  const POLL_MS = 25000
  const sweep = setInterval(() => {
    const now = Date.now()
    let changed = false
    for (const [id, box] of boxes)
      if (!box.wait && now - box.seen > OFFLINE_MS) {
        boxes.delete(id)
        people = people.map((q) => {
          if (q.id !== id || !q.online) return q
          changed = true
          return { ...q, online: false }
        })
      }
    if (changed) peopleChanged()
  }, 5000)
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
      let info = await stat(file)
      if (info.isDirectory()) {
        file = join(file, 'index.html')
        info = await stat(file)
      }
      const ext = extname(file).toLowerCase()
      let data: Buffer = await readFile(file)
      const headers: Record<string, string> = {
        'Content-Type': TYPES[ext] ?? 'application/octet-stream',
        // i file in assets/ hanno l'impronta nel nome: non cambiano, il browser li tiene
        'Cache-Control': /^assets[/\\]/.test(rel)
          ? 'public, max-age=31536000, immutable'
          : 'no-cache'
      }
      const accepts = String(req.headers['accept-encoding'] ?? '')
      const how = /\bbr\b/.test(accepts) ? 'br' : /\bgzip\b/.test(accepts) ? 'gzip' : null
      if (how && PACK.has(ext) && data.length > 1024) {
        data = await pack(file, info.mtimeMs, data, how)
        headers['Content-Encoding'] = how
        headers['Vary'] = 'Accept-Encoding'
      }
      headers['Content-Length'] = String(data.length)
      res.writeHead(200, headers)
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
  /**
   * Le facce delle carte come immagini SVG senza HTML, per i browser che sbagliano i testi in
   * foreignObject (Safari): le disegna la finestra dell'host, una volta per chiave
   */
  const faces = new Map<string, Promise<string | null>>()
  const faceWaiting = new Map<number, (svg: string | null) => void>()
  let faceSeq = 0
  function faceFor(key: string): Promise<string | null> {
    const known = faces.get(key)
    if (known) return known
    const made = new Promise<string | null>((resolve) => {
      const id = ++faceSeq
      faceWaiting.set(id, resolve)
      opts.onEvent({ type: 'faceWanted', id, key })
      setTimeout(() => {
        if (!faceWaiting.has(id)) return
        faceWaiting.delete(id)
        resolve(null)
      }, 30_000)
    }).then((svg) => {
      // una faccia non riuscita si può chiedere di nuovo
      if (svg === null) faces.delete(key)
      return svg
    })
    faces.set(key, made)
    return made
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
        // serve un codice per entrare
        pin: !!pin,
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
      const data = await opts.zip(game?.table ?? null)
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': data.length })
      res.end(Buffer.from(data))
      return
    }
    if (path === '/api/join' && req.method === 'POST') {
      // chi prova troppe volte (un codice a tentativi, ingressi a raffica) aspetta
      const now = Date.now()
      while (joins.length && now - joins[0] > 60000) joins.shift()
      if (joins.length >= MAX_JOINS) {
        json(res, 429, { error: 'busy' })
        return
      }
      joins.push(now)
      const body = (await readBody(req)) as {
        id?: string
        name?: unknown
        color?: unknown
        role?: unknown
      } | null
      const back = typeof body?.id === 'string' && people.some((p) => p.id === body.id)
      if (pin && !back && String((body as { pin?: unknown } | null)?.pin ?? '').trim() !== pin) {
        json(res, 403, { error: 'pin' })
        return
      }
      if (!back && people.length >= MAX_PEOPLE) {
        json(res, 403, { error: 'full' })
        return
      }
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
    if (path === '/api/poll' && req.method === 'GET') {
      const p = person(url.searchParams.get('id'))
      if (!p) {
        json(res, 404, { error: 'unknown' })
        return
      }
      const after = Number(url.searchParams.get('after') ?? '-1')
      let box = boxes.get(p.id)
      // la prima volta (o dopo un buco): si riparte dalla partita intera
      const fresh = !box || after < 0 || after > box.seq
      if (!box) boxes.set(p.id, (box = { queue: [], seq: 0, wait: null, seen: Date.now() }))
      box.seen = Date.now()
      if (box.wait) json(box.wait, 200, { events: [], last: box.seq })
      box.wait = null
      if (fresh) {
        box.queue = []
        if (!p.online) people = people.map((q) => (q.id === p.id ? { ...q, online: true } : q))
        const me = person(p.id)!
        box.queue.push({
          seq: ++box.seq,
          e: { type: 'hello', you: me, people, game: gameFor(me), project: opts.projectName }
        })
        sentAs.set(me.id, personKey(me))
        peopleChanged()
      } else box.queue = box.queue.filter((q) => q.seq > after)
      box.wait = res
      if (box.queue.length) {
        flush(p.id)
        return
      }
      const mine = box
      const timer = setTimeout(() => {
        if (mine.wait === res) {
          mine.wait = null
          mine.seen = Date.now()
          json(res, 200, { events: [], last: mine.seq })
        }
      }, POLL_MS)
      req.on('close', () => {
        clearTimeout(timer)
        if (mine.wait === res) {
          mine.wait = null
          mine.seen = Date.now()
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
      const now = Date.now()
      if (request.kind === 'point') {
        // la freccia ha un suo limite: troppo spesso si ignora e basta
        if (now - (pointedAt.get(p.id) ?? 0) >= POINT_MS) {
          pointedAt.set(p.id, now)
          const pointer: NetPointer = {
            who: p.id,
            name: p.name,
            color: p.color,
            x: request.x,
            y: request.y
          }
          for (const id of boxes.keys()) if (id !== p.id) sendTo(id, { type: 'point', pointer })
          opts.onEvent({ type: 'point', pointer })
        }
        json(res, 200, { ok: true })
        return
      }
      // troppe richieste di fila: si rifiutano finché non rallenta
      const times = (rate.get(p.id) ?? []).filter((t) => now - t < RATE_MS)
      times.push(now)
      rate.set(p.id, times)
      if (times.length > MAX_REQUESTS) {
        json(res, 429, { error: 'slow down' })
        return
      }
      if (request.kind === 'person') {
        // un ospite sceglie un posto o di guardare: amministratore e osservatore completo li dà l'host
        const own =
          request.role === 'admin' || request.role === 'watcher'
            ? { ...request, role: undefined }
            : request
        people = changePerson(people, players(), p.id, own, game?.reserved)
        peopleChanged()
      } else if (
        (p.role === 'observer' || p.role === 'watcher') &&
        !(request.kind === 'action' && request.body.type === 'note')
      ) {
        // chi guarda soltanto non muove (ma scrive note)
        json(res, 403, { error: 'observer' })
        return
      } else opts.onEvent({ type: 'request', from: p, request })
      json(res, 200, { ok: true })
      return
    }
    if (path === '/api/face' && req.method === 'GET') {
      const key = url.searchParams.get('key') ?? ''
      const v = url.searchParams.get('v') ?? ''
      if (!key || key.length > 300 || v.length > 40) {
        json(res, 400, { error: 'key' })
        return
      }
      const svg = await faceFor(`${v}|${key}`)
      if (svg === null) {
        json(res, 404, { error: 'face' })
        return
      }
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'private, max-age=86400'
      })
      res.end(svg)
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
    publish(g, v) {
      game = g
      views = v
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
      for (const p of people) if (boxes.has(p.id)) sendGame(p)
    },
    faceDone(id, svg) {
      const resolve = faceWaiting.get(id)
      if (!resolve) return
      faceWaiting.delete(id)
      resolve(typeof svg === 'string' && svg.length < 20_000_000 ? svg : null)
    },
    face(id, piece, card) {
      sendTo(id, { type: 'face', id: piece, card })
    },
    point(pointer) {
      broadcast({ type: 'point', pointer: { ...pointer, who: 'host' } })
    },
    notice(id, text) {
      if (id === null) broadcast({ type: 'notice', text })
      else sendTo(id, { type: 'notice', text })
    },
    ask(id, ask, askId) {
      if (ask) sendTo(id, { type: 'ask', ask })
      else if (askId) sendTo(id, { type: 'askDone', id: askId })
    },
    change(id, change) {
      // l'host decide lui: i posti che tiene per sé o per i bot non lo fermano
      people = changePerson(people, players(), id, change)
      peopleChanged()
    },
    people: () => people,
    async close() {
      clearInterval(sweep)
      broadcast({ type: 'bye' })
      boxes.clear()
      server.closeAllConnections?.()
      await new Promise<void>((ok) => server.close(() => ok()))
    }
  }
}
