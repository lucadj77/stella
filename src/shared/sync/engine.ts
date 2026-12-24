import { conflictName, planSync, type LocalNow, type SyncAction } from './plan'
import type { LocalFs, Remote, RemoteFile, SyncManifest } from './types'
import type { SyncCopyState } from '../api'
import { MARKER_FILE, skipped } from './types'

// Motore della sincronizzazione: legge i due lati, fa il confronto e lo esegue.
// Se si interrompe a metà il registro resta quello di prima, e la volta dopo i file già passati
// risultano uguali dalle due parti: si riprende senza rifare niente.

export interface SyncProgress {
  done: number
  total: number
  path?: string
}

export interface SyncResult {
  uploaded: string[]
  downloaded: string[]
  removedLocal: string[]
  trashedRemote: string[]
  /** file cambiati da tutte e due le parti: [file, copia di Drive tenuta accanto] */
  conflicts: Array<[string, string]>
  errors: Array<[string, string]>
}

/** Esegue i lavori con al massimo n richieste insieme */
export async function pool<T>(
  items: T[],
  n: number,
  work: (item: T) => Promise<void>
): Promise<void> {
  let next = 0
  const run = async (): Promise<void> => {
    while (next < items.length) await work(items[next++])
  }
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, run))
}

const dirOf = (path: string): string => {
  const i = path.lastIndexOf('/')
  return i < 0 ? '' : path.slice(0, i)
}
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1)

/** Cartelle su Drive per percorso, create quando servono (una alla volta, per non farne doppie) */
function folderMaker(
  remote: Remote,
  folders: Record<string, string>
): (dir: string) => Promise<string> {
  const pending = new Map<string, Promise<string>>()
  const make = (dir: string): Promise<string> => {
    if (folders[dir]) return Promise.resolve(folders[dir])
    let p = pending.get(dir)
    if (!p) {
      p = make(dirOf(dir)).then(async (parent) => {
        const id = await remote.createFolder(parent, nameOf(dir))
        folders[dir] = id
        return id
      })
      pending.set(dir, p)
    }
    return p
  }
  return make
}

export interface SyncOptions {
  onProgress?: (p: SyncProgress) => void
  /** richieste insieme (Drive regge bene 4-6) */
  parallel?: number
  now?: () => Date
  /** anche le cartelle che Stella non usa (impostazione allFolders) */
  allFolders?: boolean
}

/** Dispositivo: l'impronta (MD5) si ricalcola solo se dimensione o data sono cambiate */
async function scanLocal(
  local: LocalFs,
  base: SyncManifest['files'],
  allFolders = false
): Promise<Map<string, LocalNow>> {
  const files = await local.list()
  const localNow = new Map<string, LocalNow>()
  for (const [path, f] of files) {
    if (skipped(path, allFolders)) continue
    const b = base[path]
    const md5 = b && b.size === f.size && b.mtime === f.mtime ? b.md5 : await local.hash(path)
    localNow.set(path, { ...f, md5 })
  }
  return localNow
}

/**
 * Confronta senza cambiare niente: 'same' tutto uguale, 'remote' su Drive c'è di più recente,
 * 'local' sul dispositivo ci sono modifiche non ancora su Drive, 'both' cambiato dalle due parti
 */
export async function compareProject(
  local: LocalFs,
  remote: Remote,
  manifest: SyncManifest,
  allFolders = false
): Promise<SyncCopyState> {
  const tree = await remote.tree(manifest.folderId)
  const actions = planSync(
    await scanLocal(local, manifest.files, allFolders),
    manifest.files,
    tree.files,
    allFolders
  )
  const up = actions.some((a) => a.kind === 'upload' || a.kind === 'trashRemote')
  const down = actions.some((a) => a.kind === 'download' || a.kind === 'removeLocal')
  const conflict = actions.some((a) => a.kind === 'conflict')
  return conflict || (up && down) ? 'both' : up ? 'local' : down ? 'remote' : 'same'
}

/** Sincronizza il progetto con la sua cartella su Drive; aggiorna e salva il registro */
export async function syncProject(
  local: LocalFs,
  remote: Remote,
  manifest: SyncManifest,
  opts: SyncOptions = {}
): Promise<SyncResult> {
  const now = opts.now ?? ((): Date => new Date())
  const base = manifest.files
  const result: SyncResult = {
    uploaded: [],
    downloaded: [],
    removedLocal: [],
    trashedRemote: [],
    conflicts: [],
    errors: []
  }

  const localNow = await scanLocal(local, base, opts.allFolders)
  const tree = await remote.tree(manifest.folderId)
  const folders = { ...tree.folders, '': manifest.folderId }
  const remoteByPath = new Map<string, RemoteFile>(tree.files.map((f) => [f.path, f]))
  const actions = planSync(localNow, base, tree.files, opts.allFolders)
  const work = actions.filter((a) => a.kind !== 'same')
  const files2: SyncManifest['files'] = {}
  const keep = (
    path: string,
    l: { size: number; mtime: number },
    md5: string,
    id: string
  ): void => {
    files2[path] = { md5, size: l.size, mtime: l.mtime, id }
  }

  for (const a of actions) {
    if (a.kind === 'same') {
      const l = localNow.get(a.path)!
      keep(a.path, l, l.md5, a.id)
    }
  }

  const folderFor = folderMaker(remote, folders)
  let done = 0
  opts.onProgress?.({ done, total: work.length })

  const upload = async (path: string, existing?: string): Promise<void> => {
    const l = localNow.get(path)!
    const parent = await folderFor(dirOf(path))
    const r = await remote.upload(parent, nameOf(path), await local.read(path), existing)
    keep(path, l, l.md5, r.id)
  }

  await pool(work, opts.parallel ?? 4, async (a: SyncAction) => {
    try {
      switch (a.kind) {
        case 'upload':
          await upload(a.path, a.existing)
          result.uploaded.push(a.path)
          break
        case 'download': {
          const data = await remote.download(a.id)
          const l = await local.write(a.path, data)
          keep(a.path, l, remoteByPath.get(a.path)!.md5, a.id)
          result.downloaded.push(a.path)
          break
        }
        case 'trashRemote':
          await remote.trash(a.id)
          result.trashedRemote.push(a.path)
          break
        case 'removeLocal':
          await local.remove(a.path)
          result.removedLocal.push(a.path)
          break
        case 'conflict': {
          // si tiene la versione del dispositivo; quella di Drive resta accanto con la data
          const r = remoteByPath.get(a.path)!
          const copy = conflictName(a.path, new Date(r.modified || now().toISOString()))
          await local.write(copy, await remote.download(a.id))
          await upload(a.path, a.id)
          result.conflicts.push([a.path, copy])
          break
        }
      }
    } catch (e) {
      // il file resta com'era nel registro: si riprova alla prossima sincronizzazione
      const b = base[a.path]
      if (b && a.kind !== 'trashRemote' && a.kind !== 'removeLocal') files2[a.path] = b
      result.errors.push([a.path, e instanceof Error ? e.message : String(e)])
    }
    opts.onProgress?.({ done: ++done, total: work.length, path: a.path })
  })

  manifest.files = files2
  manifest.lastSync = now().toISOString()
  await local.writeManifest(manifest)
  return result
}

/** Nome libero fra quelli già usati: «Progetto», «Progetto 2», … */
export function freeName(name: string, used: string[]): string {
  const taken = new Set(used.map((n) => n.toLowerCase()))
  if (!taken.has(name.toLowerCase())) return name
  for (let i = 2; ; i++) if (!taken.has(`${name} ${i}`.toLowerCase())) return `${name} ${i}`
}

/** Progetti in StellaSync */
export async function listProjects(
  remote: Remote
): Promise<Array<{ id: string; name: string; modified: string }>> {
  const root = await remote.root()
  return (await remote.folders(root))
    .filter((f) => f.props.stella === 'project')
    .map(({ id, name, modified }) => ({ id, name, modified }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Crea la cartella del progetto in StellaSync, con il file segnale, e il registro vuoto */
export async function attachProject(
  local: LocalFs,
  remote: Remote,
  name: string,
  account?: string
): Promise<SyncManifest> {
  const root = await remote.root()
  const used = (await remote.folders(root)).map((f) => f.name)
  const folderName = freeName(name, used)
  const folderId = await remote.createFolder(root, folderName, { stella: 'project' })
  await remote.upload(
    folderId,
    MARKER_FILE,
    new TextEncoder().encode(
      'Questa cartella è sincronizzata da Stella (StellaSync). Non aprirla con Stella: apri il progetto originale.\n' +
        'This folder is synced by Stella (StellaSync). Do not open it in Stella: open the original project.\n'
    )
  )
  const m: SyncManifest = { version: 1, folderId, name: folderName, account, files: {} }
  await local.writeManifest(m)
  return m
}

/** Registro per scaricare un progetto di StellaSync in una cartella vuota */
export function manifestForDownload(
  folderId: string,
  name: string,
  account?: string
): SyncManifest {
  return { version: 1, folderId, name, account, files: {} }
}
