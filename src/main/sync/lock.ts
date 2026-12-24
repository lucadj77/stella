import { readFileSync, rmSync } from 'fs'
import { readFile, rm, stat, writeFile } from 'fs/promises'
import { hostname } from 'os'
import { join } from 'path'
import { MessageError, msg } from '../../shared/messages'
import { SYNC_LOCK_FILE } from '../../shared/sync/types'

// Una sola sincronizzazione per volta su un progetto, anche fra processi diversi: l'app e il
// comando stella sync scrivono tutti e due .stella-sync.json e i file del progetto. Chi sincronizza
// crea .stella-sync.lock (in modo esclusivo) e lo toglie alla fine; chi arriva dopo aspetta.
// Un blocco lasciato da un processo che non c'è più non conta. Chi lo tiene lo riscrive a
// intervalli: un blocco fermo da troppo tempo è abbandonato anche se il suo pid esiste, perché
// dopo un riavvio (un container, una macchina virtuale) lo stesso numero può essere di un altro
// processo.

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
/** Ogni quanto chi tiene il blocco lo riscrive */
const HEARTBEAT = 30 * 1000
/** Un blocco di questo computer non riscritto da così tanto è abbandonato */
const SAME_HOST_MAX_AGE = 3 * 60 * 1000

/** Blocchi tenuti da questo processo, da togliere anche se il processo viene fermato */
const held = new Map<string, LockInfo>()

function mine(file: string, info: LockInfo): boolean {
  try {
    const now = JSON.parse(readFileSync(file, 'utf8')) as LockInfo
    return now.pid === info.pid && now.host === info.host
  } catch {
    return false
  }
}

/**
 * Toglie subito i blocchi di questo processo: si chiama quando il processo viene fermato (Ctrl+C,
 * il tempo massimo di chi ha lanciato stella sync), così la sincronizzazione dopo non aspetta
 */
export function releaseHeldSyncLocks(): void {
  for (const [file, info] of held) if (mine(file, info)) rmSync(file, { force: true })
  held.clear()
}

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
  if (typeof info.at === 'number' && Date.now() - info.at > SAME_HOST_MAX_AGE) return true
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
      held.set(file, info)
      const beat = setInterval(() => {
        if (!mine(file, info)) return
        info.at = Date.now()
        writeFile(file, JSON.stringify(info) + '\n').catch(() => undefined)
      }, HEARTBEAT)
      beat.unref?.()
      return async () => {
        clearInterval(beat)
        held.delete(file)
        // toglie solo il proprio
        if (mine(file, info)) await rm(file, { force: true })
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
