// Il collegamento pubblico del tavolo: un "quick tunnel" di Cloudflare (cloudflared), che non
// chiede un account. Se non è già installato, Stella lo scarica la prima volta dalle release
// ufficiali di Cloudflare su GitHub (licenza Apache 2.0), a versione fissa e con l'impronta
// controllata, nella cartella dei dati dell'app. Dà un indirizzo https://….trycloudflare.com che
// porta alla porta del tavolo su questo computer, finché lo si tiene aperto.

import { spawn, type ChildProcess } from 'child_process'
import { createHash } from 'crypto'
import { access, chmod, mkdir, readFile, rename, rm, writeFile } from 'fs/promises'
import { delimiter, join } from 'path'

const RELEASES = 'https://github.com/cloudflare/cloudflared/releases/download/'
const NAMES = process.platform === 'win32' ? ['cloudflared.exe'] : ['cloudflared']
const EXTRA_DIRS =
  process.platform === 'darwin'
    ? ['/opt/homebrew/bin', '/usr/local/bin']
    : process.platform === 'win32'
      ? [
          join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'cloudflared'),
          join(process.env.ProgramFiles ?? 'C:\\Program Files', 'cloudflared')
        ]
      : ['/usr/local/bin', '/usr/bin']

/** Dove sta cloudflared installato da chi usa il computer (Homebrew, winget, PATH), se c'è */
export async function findCloudflared(): Promise<string | null> {
  const dirs = [...(process.env.PATH ?? '').split(delimiter).filter(Boolean), ...EXTRA_DIRS]
  for (const d of dirs)
    for (const n of NAMES) {
      const file = join(d, n)
      try {
        await access(file)
        return file
      } catch {
        // non qui
      }
    }
  return null
}

/**
 * La versione di cloudflared che Stella scarica, e l'impronta SHA-256 del programma (per macOS
 * quella del programma dentro l'archivio), come le pubblica Cloudflare nella pagina della release:
 * un file diverso non si avvia. Per aggiornarla: nuova versione e nuove impronte da
 * https://github.com/cloudflare/cloudflared/releases
 */
export const CLOUDFLARED_VERSION = '2026.12.2'
const CLOUDFLARED_SHA256: Record<string, string> = {
  'cloudflared-darwin-arm64.tgz':
    'fc141a98e7ea45a691b9c5b72fde614b1e5f17bf4ae3e499084a8da6d6595082',
  'cloudflared-darwin-amd64.tgz':
    '9baf2bba0c2d8e7cf4e78e7a452cd69a045d4c02d4b46e2267d2bb8e5230bbe7',
  'cloudflared-windows-amd64.exe':
    '6957105acaf646bd45a85f651057bde93738a7124dc41d6324f8abfe530a7264',
  'cloudflared-linux-amd64': '758796d8fdea3c095a6899865e50a7a80b99d12d63a6e0e881ac14dcb1da51c2',
  'cloudflared-linux-arm64': '4dcab96c353485a9b7f3919c2762f2875560553469460c821a696b6f16e2d947'
}

/** Il file delle release di cloudflared per questo sistema; null = sistema non previsto */
export function cloudflaredAsset(
  platform: string = process.platform,
  arch: string = process.arch
): string | null {
  const a = arch === 'arm64' ? 'arm64' : arch === 'x64' ? 'amd64' : null
  if (!a) return null
  if (platform === 'darwin') return `cloudflared-darwin-${a}.tgz`
  if (platform === 'win32') return a === 'amd64' ? 'cloudflared-windows-amd64.exe' : null
  if (platform === 'linux') return `cloudflared-linux-${a}`
  return null
}

const sha256 = (data: Buffer): string => createHash('sha256').update(data).digest('hex')

/** Il programma scaricato da Stella, con la versione nel nome: cambiando versione si riscarica */
const ownFile = (ownDir: string): string =>
  join(ownDir, `cloudflared-${CLOUDFLARED_VERSION}${process.platform === 'win32' ? '.exe' : ''}`)

/** cloudflared c'è già (installato o scaricato), senza scaricarlo */
export async function hasCloudflared(ownDir: string): Promise<boolean> {
  if (await findCloudflared()) return true
  try {
    await access(ownFile(ownDir))
    return true
  } catch {
    return false
  }
}

/**
 * Trova cloudflared o lo scarica in ownDir dalla release ufficiale, controllandone l'impronta.
 * Errori: 'cloudflared-missing' (sistema non previsto), 'cloudflared-download' (rete),
 * 'cloudflared-checksum' (il file non è quello atteso: non si usa)
 */
export async function ensureCloudflared(ownDir: string): Promise<string> {
  const found = await findCloudflared()
  if (found) return found
  const target = ownFile(ownDir)
  try {
    await access(target)
    return target
  } catch {
    // da scaricare
  }
  const asset = cloudflaredAsset()
  const expected = asset && CLOUDFLARED_SHA256[asset]
  if (!asset || !expected) throw new Error('cloudflared-missing')
  await mkdir(ownDir, { recursive: true })
  let data: Buffer
  try {
    const r = await fetch(`${RELEASES}${CLOUDFLARED_VERSION}/${asset}`)
    if (!r.ok) throw new Error(String(r.status))
    data = Buffer.from(await r.arrayBuffer())
  } catch (e) {
    throw new Error(`cloudflared-download ${(e as Error)?.message ?? e}`, { cause: e })
  }
  if (asset.endsWith('.tgz')) {
    // macOS: un archivio con dentro il programma, aperto in una cartella a parte
    const work = join(ownDir, 'download')
    await rm(work, { recursive: true, force: true })
    await mkdir(work, { recursive: true })
    const tgz = join(work, asset)
    await writeFile(tgz, data)
    await new Promise<void>((ok, fail) => {
      const tar = spawn('tar', ['-xzf', tgz, '-C', work], { stdio: 'ignore' })
      tar.on('error', fail)
      tar.on('exit', (code) => (code === 0 ? ok() : fail(new Error(`tar ${code}`))))
    })
    data = await readFile(join(work, 'cloudflared'))
    await rm(work, { recursive: true, force: true })
  }
  if (sha256(data) !== expected) throw new Error('cloudflared-checksum')
  // scritto accanto e poi rinominato: un download a metà non resta come programma
  await writeFile(target + '.part', data, { mode: 0o755 })
  await rename(target + '.part', target)
  if (process.platform !== 'win32') await chmod(target, 0o755)
  return target
}

export const TUNNEL_URL = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i

export interface Tunnel {
  url: string
  close(): void
}

/**
 * Apre il tunnel verso la porta; l'errore dice se manca il programma o se non risponde.
 * onExit: cloudflared si è chiuso da solo dopo aver dato l'indirizzo (il link non va più)
 */
export async function openTunnel(
  port: number,
  ownDir: string,
  timeoutMs = 45000,
  onExit?: () => void
): Promise<Tunnel> {
  const bin = await ensureCloudflared(ownDir)
  const child: ChildProcess = spawn(
    bin,
    ['tunnel', '--no-autoupdate', '--url', `http://localhost:${port}`],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }
  )
  return new Promise((ok, fail) => {
    let done = false
    let closing = false
    let opened = false
    const finish = (err: Error | null, url?: string): void => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (err) {
        child.kill()
        fail(err)
      } else {
        opened = true
        ok({
          url: url!,
          close: () => {
            closing = true
            child.kill()
          }
        })
      }
    }
    const timer = setTimeout(() => finish(new Error('cloudflared-timeout')), timeoutMs)
    const read = (chunk: Buffer): void => {
      const m = TUNNEL_URL.exec(chunk.toString('utf8'))
      if (m) finish(null, m[0])
    }
    child.stdout?.on('data', read)
    child.stderr?.on('data', read)
    child.on('error', (e) => finish(e))
    child.on('exit', (code) => {
      if (opened && !closing) onExit?.()
      finish(new Error(`cloudflared-exit ${code}`))
    })
  })
}

/** yes = il nome del link esiste nel DNS pubblico; no = non ancora; unknown = non si sa */
export type Published = 'yes' | 'no' | 'unknown'

/**
 * Chiede al DNS pubblico di Cloudflare (DNS su HTTPS, senza passare dal DNS del computer, che
 * ricorderebbe la risposta negativa) se il nome del link esiste già. Cloudflare a volte dà il
 * link ma pubblica il nome in ritardo o mai (cloudflared issue #1835): finché il nome non c'è,
 * chi apre il link non trova niente.
 */
export async function dnsPublished(url: string, doFetch: typeof fetch = fetch): Promise<Published> {
  try {
    const host = new URL(url).hostname
    const r = await doFetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=A`,
      { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(5000) }
    )
    if (!r.ok) return 'unknown'
    const j = (await r.json()) as { Status?: number; Answer?: unknown[] }
    if (j.Status === 0 && Array.isArray(j.Answer) && j.Answer.length) return 'yes'
    if (j.Status === 0 || j.Status === 3) return 'no'
    return 'unknown'
  } catch {
    return 'unknown'
  }
}

export interface PublicTunnelOptions {
  /** Quanti link chiedere al massimo, uno dopo l'altro */
  attempts?: number
  /** Dopo quanto tempo senza nome pubblicato si chiede un altro link */
  waitMs?: number
  /** Ogni quanto si chiede al DNS */
  everyMs?: number
  /** Dopo quanto tempo in tutto si rinuncia (i link restano controllati fino ad allora) */
  maxMs?: number
  /**
   * A che tentativo si è (1, 2…), mentre si aspetta; slow = finiti i tentativi, si continua ad
   * aspettare quelli già chiesti
   */
  onStatus?: (attempt: number, slow?: boolean) => void
  /** Il link già dato si è chiuso */
  onExit?: () => void
  /** true = non serve più (partita chiusa): si chiude tutto */
  cancelled?: () => boolean
  /**
   * Il tunnel di riserva (localhost.run) da aprire se Cloudflare tarda; onUrl = il servizio ha
   * cambiato indirizzo
   */
  fallback?: (onExit: () => void, onUrl: (url: string) => void) => Promise<Tunnel>
  /** Dopo quanto tempo senza link di Cloudflare si prova la riserva */
  fallbackAfterMs?: number
  /** Il link già dato ha cambiato indirizzo (riserva) */
  onUrl?: (url: string) => void
  check?: (url: string) => Promise<Published>
  open?: (onExit: () => void) => Promise<Tunnel>
  sleep?: (ms: number) => Promise<void>
}

/**
 * Apre un link pubblico che funziona davvero: aspetta che Cloudflare pubblichi il nome e, se
 * tarda, chiede un altro link tenendo aperti anche i precedenti (a volte arrivano in ritardo):
 * vince il primo pubblicato, gli altri si chiudono. Finiti i tentativi si continua a controllare
 * i link già chiesti (Cloudflare ha pubblicato nomi anche dopo un quarto d'ora). Se il DNS non
 * risponde mai (rete che lo blocca) si dà il link senza poterlo controllare, come prima. Errore
 * 'cloudflared-unpublished' se nessun nome compare entro maxMs o se tutti i cloudflared si chiudono.
 */
export async function openPublicTunnel(
  port: number,
  ownDir: string,
  opts: PublicTunnelOptions = {}
): Promise<Tunnel> {
  const attempts = opts.attempts ?? 4
  const waitMs = opts.waitMs ?? 90000
  const everyMs = opts.everyMs ?? 5000
  const maxMs = opts.maxMs ?? 30 * 60000
  const fallbackAfterMs = opts.fallbackAfterMs ?? 120000
  let fallbackTried = !opts.fallback
  const check = opts.check ?? ((url: string) => dnsPublished(url))
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))
  const open = opts.open ?? ((onExit: () => void) => openTunnel(port, ownDir, 45000, onExit))
  const live: { tunnel: Tunnel; dead: boolean; unknown: number }[] = []
  let winner: (typeof live)[number] | null = null
  const closeOthers = (): void => {
    for (const l of live) if (l !== winner) l.tunnel.close()
  }
  let tries = 0
  const add = async (): Promise<void> => {
    tries++
    const entry = { tunnel: null as unknown as Tunnel, dead: false, unknown: 0 }
    try {
      entry.tunnel = await open(() => {
        entry.dead = true
        if (entry === winner) opts.onExit?.()
      })
    } catch (e) {
      // il primo errore si dice subito (programma mancante, rete); dopo si aspettano i link già dati
      if (!live.length) throw e
      return
    }
    live.push(entry)
    opts.onStatus?.(tries)
  }
  try {
    await add()
    let waited = 0
    let total = 0
    let slow = false
    for (;;) {
      if (opts.cancelled?.()) throw new Error('cloudflared-cancelled')
      for (const l of live) {
        if (l.dead) continue
        const p = await check(l.tunnel.url)
        if (p === 'yes' || (p === 'unknown' && ++l.unknown >= 3)) {
          winner = l
          break
        }
        if (p === 'no') l.unknown = 0
      }
      if (winner) {
        closeOthers()
        if (winner.dead) throw new Error('cloudflared-exit')
        return winner.tunnel
      }
      if (!fallbackTried && total >= fallbackAfterMs) {
        fallbackTried = true
        const entry = { tunnel: null as unknown as Tunnel, dead: false, unknown: 0 }
        try {
          entry.tunnel = await opts.fallback!(
            () => {
              entry.dead = true
              if (entry === winner) opts.onExit?.()
            },
            (url) => {
              if (entry === winner) opts.onUrl?.(url)
            }
          )
          if (opts.cancelled?.()) {
            entry.tunnel.close()
            throw new Error('cloudflared-cancelled')
          }
          live.push(entry)
          winner = entry
          closeOthers()
          return entry.tunnel
        } catch (e) {
          if ((e as Error)?.message === 'cloudflared-cancelled') throw e
          // la riserva non va (ssh mancante o bloccato): si continua ad aspettare Cloudflare
        }
      }
      if (total >= maxMs || (tries >= attempts && live.every((l) => l.dead)))
        throw new Error('cloudflared-unpublished')
      if (waited >= waitMs || live.every((l) => l.dead)) {
        if (tries < attempts) await add()
        else if (!slow) {
          slow = true
          opts.onStatus?.(tries, true)
        }
        waited = 0
      }
      await sleep(everyMs)
      waited += everyMs
      total += everyMs
    }
  } catch (e) {
    winner = null
    closeOthers()
    throw e
  }
}

/** L'indirizzo che dà localhost.run ai tunnel gratuiti (es. a7d56e622f432e.app.lhr.life) */
export const SSH_TUNNEL_URL = /\b((?:[a-z0-9-]+\.)+lhr\.life)\b/i

/** Dove sta ssh (c'è già su macOS, Windows 10 e successivi, Linux) */
async function findSsh(): Promise<string | null> {
  const names = process.platform === 'win32' ? ['ssh.exe'] : ['ssh']
  const dirs = [
    ...(process.env.PATH ?? '').split(delimiter).filter(Boolean),
    ...(process.platform === 'win32'
      ? [join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'OpenSSH')]
      : ['/usr/bin', '/usr/local/bin'])
  ]
  for (const d of dirs)
    for (const n of names) {
      const file = join(d, n)
      try {
        await access(file)
        return file
      } catch {
        // non qui
      }
    }
  return null
}

/**
 * Il tunnel di riserva: localhost.run, via ssh, senza account e senza installare niente.
 * L'indirizzo gratuito cambia dopo qualche ora: onUrl dà quello nuovo. La chiave del server si
 * ricorda in un file di Stella, non in quello di ssh di chi usa il computer.
 */
export async function openSshTunnel(
  port: number,
  ownDir: string,
  onExit?: () => void,
  onUrl?: (url: string) => void,
  timeoutMs = 30000
): Promise<Tunnel> {
  const bin = await findSsh()
  if (!bin) throw new Error('ssh-missing')
  await mkdir(ownDir, { recursive: true })
  const child: ChildProcess = spawn(
    bin,
    [
      '-T',
      '-o',
      'StrictHostKeyChecking=accept-new',
      '-o',
      `UserKnownHostsFile=${join(ownDir, 'known_hosts')}`,
      '-o',
      'ServerAliveInterval=30',
      '-o',
      'ExitOnForwardFailure=yes',
      '-o',
      'BatchMode=yes',
      '-R',
      `80:localhost:${port}`,
      'nokey@localhost.run'
    ],
    // detached: senza terminale ssh non può fermarsi a chiedere una password
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, detached: process.platform !== 'win32' }
  )
  /** Le ultime righe di ssh, per dire cosa non va se non arriva l'indirizzo */
  let said = ''
  return new Promise((ok, fail) => {
    let done = false
    let closing = false
    let opened = false
    let url = ''
    const finish = (err: Error | null): void => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (err) {
        child.kill()
        fail(err)
      } else {
        opened = true
        ok({
          get url() {
            return url
          },
          close: () => {
            closing = true
            child.kill()
          }
        })
      }
    }
    const tail = (): string => said.trim().split('\n').slice(-4).join(' | ')
    const timer = setTimeout(() => finish(new Error(`ssh-timeout ${tail()}`)), timeoutMs)
    const read = (chunk: Buffer): void => {
      const text = chunk.toString('utf8')
      said = (said + text).slice(-2000)
      const m = SSH_TUNNEL_URL.exec(text)
      if (!m || `https://${m[1].toLowerCase()}` === url) return
      url = `https://${m[1].toLowerCase()}`
      if (done) onUrl?.(url)
      else finish(null)
    }
    child.stdout?.on('data', read)
    child.stderr?.on('data', read)
    child.on('error', (e) => finish(e))
    child.on('exit', (code) => {
      if (opened && !closing) onExit?.()
      finish(new Error(`ssh-exit ${code} ${tail()}`))
    })
  })
}
