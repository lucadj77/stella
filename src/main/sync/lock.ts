import { readFile, rm, stat, writeFile } from 'fs/promises'
import { hostname } from 'os'
import { join } from 'path'
import { MessageError, msg } from '../../shared/messages'
import { SYNC_LOCK_FILE } from '../../shared/sync/types'

// Una sola sincronizzazione per volta su un progetto, anche fra processi diversi: l'app e il
// comando stella sync scrivono tutti e due .stella-sync.json e i file del progetto. Chi sincronizza
// crea .stella-sync.lock (in modo esclusivo) e lo toglie alla fine; chi arriva dopo aspetta.
// Un blocco lasciato da un processo che non c'è più non conta.

interface LockInfo {
  pid: number
  host: string
  at: number
}

/** Un blocco scritto da un altro computer (disco condiviso) vale al massimo questo */
const OTHER_HOST_MAX_AGE = 30 * 60 * 1000
/** Un file illeggibile (scritto a metà) più vecchio di questo è abbandonato */
const BROKEN_MAX_AGE = 60 * 1000
const POLL = 500

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM'
  }
}

/** Il blocco esistente è abbandonato: il processo che l'ha scritto non c'è più */
async function stale(file: string): Promise<boolean> {
  let info: LockInfo | null
  try {
    info = JSON.parse(await readFile(file, 'utf8')) as LockInfo
  } catch {
    info = null
  }
  if (!info || typeof info.pid !== 'number') {
    const s = await stat(file).catch(() => null)
    return !s || Date.now() - s.mtimeMs > BROKEN_MAX_AGE
  }
  if (info.host && info.host !== hostname()) return Date.now() - (info.at ?? 0) > OTHER_HOST_MAX_AGE
  return !alive(info.pid)
}

/**
 * Prende il blocco della sincronizzazione del progetto, aspettando al massimo `waitMs` che chi
 * sincronizza finisca; restituisce la funzione che lo lascia
 */
export async function lockSync(folder: string, waitMs = 60_000): Promise<() => Promise<void>> {
  const file = join(folder, SYNC_LOCK_FILE)
  const info: LockInfo = { pid: process.pid, host: hostname(), at: Date.now() }
  const until = Date.now() + waitMs
  for (;;) {
    try {
      await writeFile(file, JSON.stringify(info) + '\n', { flag: 'wx' })
      return async () => {
        // toglie solo il proprio
        try {
          const now = JSON.parse(await readFile(file, 'utf8')) as LockInfo
          if (now.pid !== info.pid || now.host !== info.host) return
        } catch {
          return
        }
        await rm(file, { force: true })
      }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e
    }
    if (await stale(file)) {
      await rm(file, { force: true })
      continue
    }
    if (Date.now() >= until) throw new MessageError(msg('sync.busy'))
    await new Promise((r) => setTimeout(r, POLL))
  }
}
