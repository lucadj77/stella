import type { LocalFile, RemoteFile, SyncedFile } from './types'
import { skipped } from './types'

// Confronto a tre: com'è il file adesso sul dispositivo, com'era all'ultima sincronizzazione
// (registro) e com'è adesso su Drive. Ogni lato «è cambiato» se è diverso dal registro.
// Puro: niente disco né rete.

export interface LocalNow extends LocalFile {
  md5: string
}

export type SyncAction =
  /** caricare su Drive (existing = ID del file da aggiornare) */
  | { kind: 'upload'; path: string; existing?: string }
  /** scaricare da Drive */
  | { kind: 'download'; path: string; id: string }
  /** cancellato sul dispositivo: nel cestino di Drive */
  | { kind: 'trashRemote'; path: string; id: string }
  /** cancellato su Drive: nel cestino del dispositivo */
  | { kind: 'removeLocal'; path: string }
  /** cambiato da tutte e due le parti: si tiene quello del dispositivo e si salva l'altro accanto */
  | { kind: 'conflict'; path: string; id: string }
  /** uguale dalle due parti: si aggiorna solo il registro */
  | { kind: 'same'; path: string; id: string }

export function planSync(
  local: Map<string, LocalNow>,
  base: Record<string, SyncedFile>,
  remote: RemoteFile[],
  allFolders = false
): SyncAction[] {
  const r = new Map(remote.map((f) => [f.path, f]))
  const paths = new Set([...local.keys(), ...Object.keys(base), ...r.keys()])
  const out: SyncAction[] = []
  for (const path of [...paths].sort()) {
    if (skipped(path, allFolders)) continue
    const L = local.get(path)
    const B = base[path]
    const R = r.get(path)
    if (!L && !R) continue
    if (L && R && L.md5 === R.md5) {
      out.push({ kind: 'same', path, id: R.id })
      continue
    }
    const localChanged = L ? !B || B.md5 !== L.md5 : !!B
    const remoteChanged = R ? !B || B.md5 !== R.md5 || B.id !== R.id : !!B
    if (localChanged && remoteChanged) {
      // cancellato da una parte e cambiato dall'altra: vince la modifica
      if (!L && R) out.push({ kind: 'download', path, id: R.id })
      else if (L && !R) out.push({ kind: 'upload', path })
      else if (L && R) out.push({ kind: 'conflict', path, id: R.id })
      continue
    }
    if (localChanged) {
      if (L) out.push({ kind: 'upload', path, existing: R?.id })
      else if (R) out.push({ kind: 'trashRemote', path, id: R.id })
    } else if (remoteChanged) {
      if (R) out.push({ kind: 'download', path, id: R.id })
      else if (L) out.push({ kind: 'removeLocal', path })
    } else if (L && R) {
      // nessuno dei due è cambiato ma sono diversi: non succede se il registro è giusto
      out.push({ kind: 'conflict', path, id: R.id })
    }
  }
  return out
}

/** Nome della copia di Drive tenuta accanto in caso di conflitto: «carta (Drive 2026-12-15 18.05).png» */
export function conflictName(path: string, when: Date): string {
  const slash = path.lastIndexOf('/')
  const dir = path.slice(0, slash + 1)
  const name = path.slice(slash + 1)
  const dot = name.lastIndexOf('.')
  const stem = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot) : ''
  const p = (n: number): string => String(n).padStart(2, '0')
  const stamp = `${when.getFullYear()}-${p(when.getMonth() + 1)}-${p(when.getDate())} ${p(when.getHours())}.${p(when.getMinutes())}`
  return `${dir}${stem} (Drive ${stamp})${ext}`
}
