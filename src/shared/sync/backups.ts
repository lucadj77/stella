import { pool } from './engine'
import type { Remote } from './types'
import { BACKUPS_NAME, inBackup } from './types'

// Copie di sicurezza in StellaSync: una copia del progetto fatta da Drive stesso (files.copy, niente
// caricamenti), in StellaSync/Backups/<progetto>/<data ora>. Se ne tengono le ultime N.

export type BackupEvery = 'day' | 'week' | 'off'

export interface BackupInfo {
  id: string
  /** «2026-12-15 18.05» */
  name: string
  modified: string
}

/** È ora di fare una copia: la prima sincronizzazione del giorno (o della settimana) */
export function backupDue(last: string | undefined, every: BackupEvery, now: Date): boolean {
  if (every === 'off') return false
  if (!last) return true
  const prev = new Date(last)
  if (Number.isNaN(prev.getTime())) return true
  const day = (d: Date): number =>
    Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000)
  const gap = day(now) - day(prev)
  return every === 'day' ? gap >= 1 : gap >= 7
}

export function backupStamp(d: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}`
}

/** Cartella delle copie di un progetto (creata se manca, se create è vero) */
async function projectBackups(
  remote: Remote,
  projectId: string,
  name: string,
  create: boolean
): Promise<string | null> {
  const root = await remote.root()
  const all = (await remote.folders(root)).find((f) => f.props.stella === 'backups')
  if (!all && !create) return null
  const allId = all?.id ?? (await remote.createFolder(root, BACKUPS_NAME, { stella: 'backups' }))
  const mine = (await remote.folders(allId)).find(
    (f) => f.props.stella === 'backupProject' && f.props.project === projectId
  )
  if (mine) return mine.id
  if (!create) return null
  return remote.createFolder(allId, name, { stella: 'backupProject', project: projectId })
}

/**
 * Una copia si crea con partial=1 e lo perde solo alla fine: una copia interrotta (rete caduta,
 * comando fermato) resta riconoscibile e non si confonde con quelle buone. Le copie fatte prima
 * della 1.21.0 non hanno la proprietà e sono intere.
 */
const PARTIAL = 'partial'
/** Una copia a metà più vecchia di così non sta più crescendo: si toglie */
const PARTIAL_MAX_AGE = 60 * 60 * 1000

interface BackupFolder extends BackupInfo {
  partial: boolean
}

async function backupFolders(remote: Remote, projectId: string): Promise<BackupFolder[]> {
  const dir = await projectBackups(remote, projectId, '', false)
  if (!dir) return []
  return (await remote.folders(dir))
    .filter((f) => f.props.stella === 'backup')
    .map(({ id, name, modified, props }) => ({
      id,
      name,
      modified,
      partial: props[PARTIAL] === '1'
    }))
    .sort((a, b) => b.name.localeCompare(a.name))
}

/** Copie intere di un progetto, dalla più recente */
export async function listBackups(remote: Remote, projectId: string): Promise<BackupInfo[]> {
  return (await backupFolders(remote, projectId))
    .filter((b) => !b.partial)
    .map(({ id, name, modified }) => ({ id, name, modified }))
}

/** Avanzamento della copia: file copiati su file da copiare */
export type BackupProgress = (done: number, total: number) => void

/** Copia il progetto su Drive (vedi PROJECT_DIRS) e toglie le copie oltre le ultime `keep` e quelle rimaste a metà */
export async function makeBackup(
  remote: Remote,
  projectId: string,
  name: string,
  keep: number,
  now: Date,
  progress?: BackupProgress,
  allFolders = false
): Promise<BackupInfo> {
  const dir = (await projectBackups(remote, projectId, name, true))!
  const stamp = backupStamp(now)
  const existing = await backupFolders(remote, projectId)
  let label = stamp
  for (let i = 2; existing.some((b) => b.name === label); i++) label = `${stamp} (${i})`
  const id = await remote.createFolder(dir, label, { stella: 'backup', [PARTIAL]: '1' })
  const all = await remote.tree(projectId)
  // i file alla radice e le cartelle di Stella, non quelle messe nel progetto da altri (salvo
  // l'impostazione allFolders)
  const tree = allFolders
    ? all
    : {
        files: all.files.filter((f) => !f.path.includes('/') || inBackup(f.path)),
        folders: Object.fromEntries(Object.entries(all.folders).filter(([p]) => inBackup(p)))
      }
  progress?.(0, tree.files.length)
  const folders: Record<string, string> = { '': id }
  // cartelle per profondità: quelle allo stesso livello insieme, poche alla volta
  const byDepth = new Map<number, string[]>()
  for (const path of Object.keys(tree.folders)) {
    if (!path) continue
    const depth = path.split('/').length
    byDepth.set(depth, [...(byDepth.get(depth) ?? []), path])
  }
  for (const depth of [...byDepth.keys()].sort((a, b) => a - b))
    await pool(byDepth.get(depth)!, 4, async (path) => {
      const i = path.lastIndexOf('/')
      const parent = folders[i < 0 ? '' : path.slice(0, i)]
      folders[path] = await remote.createFolder(parent, path.slice(i + 1))
    })
  let done = 0
  await pool(tree.files, 8, async (f) => {
    const i = f.path.lastIndexOf('/')
    await remote.copy(f.id, folders[i < 0 ? '' : f.path.slice(0, i)], f.path.slice(i + 1))
    progress?.(++done, tree.files.length)
  })
  await remote.setProps(id, { [PARTIAL]: '0' })
  const whole = existing.filter((b) => !b.partial)
  for (const old of whole.slice(Math.max(0, keep - 1))) await remote.trash(old.id)
  for (const b of existing)
    if (b.partial && now.getTime() - new Date(b.modified).getTime() > PARTIAL_MAX_AGE)
      await remote.trash(b.id)
  return { id, name: label, modified: now.toISOString() }
}
