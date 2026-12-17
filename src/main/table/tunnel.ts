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
