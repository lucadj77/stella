// Client dell'API locale di Tabletop Simulator 2 (la stessa che usa l'eseguibile ~/.tts/tts).
// Il gioco ascolta solo su 127.0.0.1, sulla porta scritta in ~/.tts/automation.json insieme a una
// chiave di 32 byte. Ogni richiesta è una riga JSON firmata con HMAC-SHA256 (nonce e orario nuovi
// ogni volta); il gioco firma anche la risposta ("proof"), che va controllata prima di fidarsi.
// Una connessione per richiesta. I comandi diventano operazioni: invoke, poi poll fino alla fine.

import { createHmac, randomBytes, timingSafeEqual } from 'crypto'
import { readFile } from 'fs/promises'
import { connect } from 'net'
import { join } from 'path'

export interface TtsConnection {
  port: number
  /** Chiave HMAC, i 32 byte del token esadecimale */
  key: Buffer
}

/** Errore dell'API, con il codice del gioco (unauthorized, invalid_arguments…) o uno nostro */
export class TtsError extends Error {
  constructor(
    readonly code: string,
    message: string
  ) {
    super(message)
  }
}

/** Cartella dove il gioco scrive automation.json e installa la CLI */
export function ttsConfigFile(home: string): string {
  return join(home, '.tts', 'automation.json')
}

/** Legge porta e chiave; errore "not_installed" se il file manca (TTS 2 mai avviato) */
export async function readConnection(file: string): Promise<TtsConnection> {
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch {
    throw new TtsError('not_installed', file)
  }
  const data = JSON.parse(text) as { port?: unknown; token?: unknown }
  const token = typeof data.token === 'string' ? data.token : ''
  if (!/^[0-9a-f]{64}$/i.test(token) || typeof data.port !== 'number')
    throw new TtsError('bad_config', file)
  return { port: data.port, key: Buffer.from(token, 'hex') }
}

const hmac = (key: Buffer, text: string): string =>
  createHmac('sha256', key).update(text, 'utf8').digest('hex')

/**
 * Riga firmata: il JSON della richiesta con "mac" come ultimo membro, calcolato sulla riga stessa
 * senza ,"mac":"…"
 */
export function signRequest(
  key: Buffer,
  body: Record<string, unknown>,
  nonce = randomBytes(16).toString('hex'),
  timestamp = Math.floor(Date.now() / 1000)
): { line: string; nonce: string } {
  const unsigned = JSON.stringify({ version: 1, ...body, nonce, timestamp })
  const mac = hmac(key, unsigned)
  return { line: unsigned.slice(0, -1) + `,"mac":"${mac}"}`, nonce }
}

/**
 * Controlla la firma della risposta: "proof" è l'HMAC di "server", del nonce della richiesta e
 * della riga senza ,"proof":"…". Senza proof valida la risposta non vale nulla (potrebbe essere
 * un altro programma sulla stessa porta).
 */
export function verifyReply(key: Buffer, nonce: string, reply: string): boolean {
  const line = reply.replace(/\r?\n$/, '')
  const m = /,"proof":"([0-9a-f]{64})"\}$/.exec(line)
  if (!m) return false
  const stripped = line.slice(0, m.index) + '}'
  const expected = Buffer.from(hmac(key, 'server' + nonce + stripped), 'hex')
  return timingSafeEqual(expected, Buffer.from(m[1], 'hex'))
}

interface Reply {
  version: number
  ok: boolean
  result?: unknown
  error?: { code: string; message: string }
}

/** Invia una richiesta e aspetta una riga di risposta */
export function request(
  conn: TtsConnection,
  body: Record<string, unknown>,
  timeoutMs = 10_000
): Promise<unknown> {
  const { line, nonce } = signRequest(conn.key, body)
  return new Promise((resolve, reject) => {
    const socket = connect({ host: '127.0.0.1', port: conn.port })
    let data = ''
    let done = false
    const finish = (e: Error | null, value?: unknown): void => {
      if (done) return
      done = true
      socket.destroy()
      if (e) reject(e)
      else resolve(value)
    }
    socket.setTimeout(timeoutMs, () => finish(new TtsError('timeout', 'Tabletop Simulator')))
    socket.on('error', (e: NodeJS.ErrnoException) =>
      finish(
        new TtsError(
          e.code === 'ECONNREFUSED' ? 'not_running' : 'connection',
          e.message || 'Tabletop Simulator'
        )
      )
    )
    socket.on('connect', () => socket.write(line + '\n'))
    const parse = (): void => {
      const text = data.split('\n')[0]
      if (!verifyReply(conn.key, nonce, text)) {
        // gli errori di firma (unauthorized) arrivano senza proof: li si legge solo per il codice
        try {
          const r = JSON.parse(text) as Reply
          if (r.error?.code === 'unauthorized')
            return finish(new TtsError('unauthorized', r.error.message))
        } catch {
          // nulla
        }
        return finish(new TtsError('authentication_failed', 'Tabletop Simulator'))
      }
      const r = JSON.parse(text) as Reply
      if (!r.ok) return finish(new TtsError(r.error?.code ?? 'failed', r.error?.message ?? ''))
      finish(null, r.result)
    }
    socket.on('data', (chunk) => {
      data += chunk.toString('utf8')
      if (data.includes('\n')) parse()
    })
    socket.on('end', () => {
      if (!done && data) parse()
      else finish(new TtsError('connection', 'Tabletop Simulator'))
    })
  })
}

/** Busta di un'operazione, come la restituiscono invoke e poll */
export interface Operation {
  operationId: string
  instanceId?: string
  state: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'
  result?: unknown
  error?: { code: string; message: string } | null
}

const FINAL = new Set(['succeeded', 'failed', 'cancelled'])

/** Quanto si aspetta un tavolo che sta ancora caricando (not_ready) */
const NOT_READY_WAIT = 30_000

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** Collegamento al gioco aperto: istanza (dal saluto) e comandi */
export class TtsClient {
  private constructor(
    private readonly conn: TtsConnection,
    readonly instanceId: string
  ) {}

  /** Si collega e saluta il gioco; errori chiari se il gioco è chiuso o l'accesso è spento */
  static async open(home: string): Promise<TtsClient> {
    const conn = await readConnection(ttsConfigFile(home))
    const hello = (await request(conn, { method: 'hello', instanceId: null })) as {
      instanceId?: string
    }
    if (!hello?.instanceId) throw new TtsError('bad_reply', 'hello')
    return new TtsClient(conn, hello.instanceId)
  }

  /**
   * Esegue un comando e ne aspetta la fine. timeoutMs è l'attesa totale: i caricamenti sul cloud
   * hanno fino a 10 minuti dal gioco. Un'attesa scaduta non annulla l'operazione.
   */
  async run<T>(command: string, args: Record<string, unknown>, timeoutMs = 30_000): Promise<T> {
    // il gioco risponde not_ready mentre il tavolo finisce di caricarsi: si riprova per un po'
    const until = Date.now() + NOT_READY_WAIT
    for (;;) {
      try {
        return await this.once<T>(command, args, timeoutMs)
      } catch (e) {
        if (!(e instanceof TtsError) || e.code !== 'not_ready' || Date.now() > until) throw e
        await sleep(1000)
      }
    }
  }

  private async once<T>(
    command: string,
    args: Record<string, unknown>,
    timeoutMs: number
  ): Promise<T> {
    const operationId = randomBytes(16).toString('hex')
    let op = (await request(this.conn, {
      method: 'invoke',
      instanceId: this.instanceId,
      operationId,
      command,
      arguments: args
    })) as Operation
    const deadline = Date.now() + timeoutMs
    let wait = 100
    while (!FINAL.has(op.state)) {
      if (Date.now() > deadline) throw new TtsError('timeout', command)
      await sleep(wait)
      wait = Math.min(wait * 2, 1000)
      op = (await request(this.conn, {
        method: 'poll',
        instanceId: this.instanceId,
        operationId
      })) as Operation
    }
    if (op.state !== 'succeeded')
      throw new TtsError(op.error?.code ?? op.state, op.error?.message ?? command)
    return op.result as T
  }
}
