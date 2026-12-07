// Il collegamento pubblico del tavolo: un "quick tunnel" di Cloudflare (cloudflared), che non
// chiede un account. Il programma va installato a parte (macOS: brew install cloudflared;
// Windows: winget install Cloudflare.cloudflared). Dà un indirizzo https://….trycloudflare.com
// che porta alla porta del tavolo su questo computer, finché lo si tiene aperto.

import { spawn, type ChildProcess } from 'child_process'
import { access } from 'fs/promises'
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

/** Dove sta cloudflared, se è installato */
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

export const TUNNEL_URL = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/i

export interface Tunnel {
  url: string
  close(): void
}

/** Apre il tunnel verso la porta; l'errore dice se manca il programma o se non risponde */
export async function openTunnel(port: number, timeoutMs = 45000): Promise<Tunnel> {
  const bin = await findCloudflared()
  if (!bin) throw new Error('cloudflared-missing')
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
