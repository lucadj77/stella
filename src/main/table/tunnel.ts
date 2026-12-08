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
export const CLOUDFLARED_VERSION = '2026.10.4'
const CLOUDFLARED_SHA256: Record<string, string> = {
  'cloudflared-darwin-arm64.tgz':
    '49e7963072b2ca83fb44c09f4d4a7cda52d390c0c9c6f55bac83454a5bc43910',
  'cloudflared-darwin-amd64.tgz':
    'fdec0f9a1c726f4c10283fc0cd70e602d510c72887b737270433c81a08c883a9',
  'cloudflared-windows-amd64.exe':
    '411b16d40c8d872243efeb52c550053d00af0a8a97fbb32e730fb8aba429eaa8',
  'cloudflared-linux-amd64': 'ae5e8add7884b0531d66bbca4570d1de491ff6da51e4ebe7eb160cdf241d9e42',
  'cloudflared-linux-arm64': '2b7203b4fb0ba28a0c1e12f8855ce2c25f76d266a8d5edafac5540b6812acff6'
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

/** Apre il tunnel verso la porta; l'errore dice se manca il programma o se non risponde */
export async function openTunnel(port: number, ownDir: string, timeoutMs = 45000): Promise<Tunnel> {
  const bin = await ensureCloudflared(ownDir)
  const child: ChildProcess = spawn(
    bin,
    ['tunnel', '--no-autoupdate', '--url', `http://localhost:${port}`],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }
  )
  return new Promise((ok, fail) => {
    let done = false
    const finish = (err: Error | null, url?: string): void => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (err) {
        child.kill()
        fail(err)
      } else ok({ url: url!, close: () => child.kill() })
    }
    const timer = setTimeout(() => finish(new Error('cloudflared-timeout')), timeoutMs)
    const read = (chunk: Buffer): void => {
      const m = TUNNEL_URL.exec(chunk.toString('utf8'))
      if (m) finish(null, m[0])
    }
    child.stdout?.on('data', read)
    child.stderr?.on('data', read)
    child.on('error', (e) => finish(e))
    child.on('exit', (code) => finish(new Error(`cloudflared-exit ${code}`)))
  })
}
