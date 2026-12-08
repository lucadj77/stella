// Il collegamento pubblico del tavolo: un "quick tunnel" di Cloudflare (cloudflared), che non
// chiede un account. Se non è già installato, Stella lo scarica la prima volta dalle release
// ufficiali di Cloudflare su GitHub (licenza Apache 2.0) nella cartella dei dati dell'app. Dà un
// indirizzo https://….trycloudflare.com che porta alla porta del tavolo su questo computer, finché
// lo si tiene aperto.

import { spawn, type ChildProcess } from 'child_process'
import { access, chmod, mkdir, rename, rm, writeFile } from 'fs/promises'
import { delimiter, join } from 'path'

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

/** Dove sta cloudflared, se è installato (o già scaricato in ownDir) */
export async function findCloudflared(ownDir?: string): Promise<string | null> {
  const dirs = [
    ...(ownDir ? [ownDir] : []),
    ...(process.env.PATH ?? '').split(delimiter).filter(Boolean),
    ...EXTRA_DIRS
  ]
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

const RELEASES = 'https://github.com/cloudflare/cloudflared/releases/latest/download/'

/** Trova cloudflared o lo scarica in ownDir; l'errore 'cloudflared-missing' se non si può */
export async function ensureCloudflared(ownDir: string): Promise<string> {
  const found = await findCloudflared(ownDir)
  if (found) return found
  const asset = cloudflaredAsset()
  if (!asset) throw new Error('cloudflared-missing')
  await mkdir(ownDir, { recursive: true })
  const r = await fetch(RELEASES + asset)
  if (!r.ok) throw new Error(`cloudflared-download ${r.status}`)
  const data = Buffer.from(await r.arrayBuffer())
  const target = join(ownDir, NAMES[0])
  if (asset.endsWith('.tgz')) {
    // macOS: un archivio con dentro il programma
    const tgz = join(ownDir, asset)
    await writeFile(tgz, data)
    await new Promise<void>((ok, fail) => {
      const tar = spawn('tar', ['-xzf', tgz, '-C', ownDir], { stdio: 'ignore' })
      tar.on('error', fail)
      tar.on('exit', (code) => (code === 0 ? ok() : fail(new Error(`tar ${code}`))))
    })
    await rm(tgz, { force: true })
  } else {
    // scritto accanto e poi rinominato: un download a metà non resta come programma
    await writeFile(target + '.part', data)
    await rename(target + '.part', target)
  }
  if (process.platform !== 'win32') await chmod(target, 0o755)
  await access(target)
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
