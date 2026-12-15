import { pool } from './engine'
import type { Remote } from './types'
import { BACKUPS_NAME } from './types'

// Copie di sicurezza in StellaSync: una copia del progetto fatta da Drive stesso (files.copy, niente
// caricamenti), in StellaSync/Copie di sicurezza/<progetto>/<data ora>. Se ne tengono le ultime N.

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

/** Copie di un progetto, dalla più recente */
export async function listBackups(remote: Remote, projectId: string): Promise<BackupInfo[]> {
  const dir = await projectBackups(remote, projectId, '', false)
  if (!dir) return []
  return (await remote.folders(dir))
    .filter((f) => f.props.stella === 'backup')
    .map(({ id, name, modified }) => ({ id, name, modified }))
    .sort((a, b) => b.name.localeCompare(a.name))
}

/** Copia il progetto su Drive e toglie le copie oltre le ultime `keep` */
export async function makeBackup(
  remote: Remote,
  projectId: string,
  name: string,
  keep: number,
  now: Date
): Promise<BackupInfo> {
  const dir = (await projectBackups(remote, projectId, name, true))!
  const stamp = backupStamp(now)
  const existing = await listBackups(remote, projectId)
  let label = stamp
  for (let i = 2; existing.some((b) => b.name === label); i++) label = `${stamp} (${i})`
  const id = await remote.createFolder(dir, label, { stella: 'backup' })
  const tree = await remote.tree(projectId)
  const folders: Record<string, string> = { '': id }
  // cartelle prima, dalla meno profonda
  for (const path of Object.keys(tree.folders).sort(
    (a, b) => a.split('/').length - b.split('/').length
  )) {
    if (!path) continue
    const i = path.lastIndexOf('/')
    const parent = folders[i < 0 ? '' : path.slice(0, i)]
    folders[path] = await remote.createFolder(parent, path.slice(i + 1))
  }
  await pool(tree.files, 4, async (f) => {
    const i = f.path.lastIndexOf('/')
    await remote.copy(f.id, folders[i < 0 ? '' : f.path.slice(0, i)], f.path.slice(i + 1))
  })
  const all = await listBackups(remote, projectId)
  for (const old of all.slice(Math.max(1, keep))) await remote.trash(old.id)
  return { id, name: label, modified: now.toISOString() }
}
