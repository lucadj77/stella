import { readFile, readdir, stat } from 'fs/promises'
import { join, relative, resolve, sep } from 'path'
import type { SourceEntry } from '../../shared/library'
import { SHARED_DIR, sharedPrefix, splitSharedPath } from '../../shared/model/sharedFolders'
import { LIBRARY_FILE, LIBRARY_TEMPLATES_DIR } from '../../shared/model/sharedLibrary'

// Cartelle di immagini condivise fra più progetti (docs/specifica.md, 3.4). Il progetto ne
// conosce solo il nome (stella.json, sharedFolders); dove stanno lo dice questo computer
// (impostazioni dell'app, setComputerFolders). Se il computer non la conosce vale la copia dentro
// il progetto, shared/<nome>/, che mettono lo ZIP del progetto e il tavolo in rete.
// Le immagini condivise entrano nell'elenco degli asset come "@<nome>/<percorso>".
// Usato anche dall'app web, che per ora vede solo le copie dentro il progetto.

let computerFolders: Record<string, string> = {}
let projectShared: { folder: string; names: string[] } | null = null

/** Dove stanno le cartelle condivise su questo computer: nome → percorso */
export function setComputerFolders(folders: Record<string, string>): void {
  computerFolders = { ...folders }
}

export function computerFolderPaths(): Record<string, string> {
  return { ...computerFolders }
}

/** Le cartelle condivise del progetto aperto (stella.json, anche se non ancora salvato) */
export function setProjectShared(folder: string, names: string[] | undefined): void {
  projectShared = { folder, names: [...(names ?? [])] }
}

export function projectSharedNames(folder: string): string[] {
  return projectShared && projectShared.folder === folder ? projectShared.names : []
}

async function isDir(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory()
  } catch {
    return false
  }
}

/** Dove si trova la cartella condivisa per il progetto: quella del computer, poi la copia nel progetto */
export async function sharedFolderRoot(
  projectFolder: string,
  name: string
): Promise<{ root: string; embedded: boolean } | null> {
  const own = computerFolders[name]
  if (own && (await isDir(own))) return { root: own, embedded: false }
  const copy = join(projectFolder, SHARED_DIR, name)
  if (await isDir(copy)) return { root: copy, embedded: true }
  return null
}

/** Elenca ricorsivamente i file sotto root, come percorsi relativi con "/" (senza file nascosti) */
export async function listFilesUnder(root: string): Promise<string[]> {
  const out: string[] = []
  const walk = async (dir: string): Promise<void> => {
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (e.name.startsWith('.')) continue
      const full = join(dir, e.name)
      // un collegamento a una cartella si segue: chi ne fa uno se lo aspetta
      const dirLike = e.isDirectory() || (!!e.isSymbolicLink?.() && (await isDir(full)))
      if (dirLike) await walk(full)
      else out.push(relative(root, full).split(sep).join('/'))
    }
  }
  await walk(root)
  return out.sort()
}

export interface SharedListing {
  /** File delle cartelle condivise, "@<nome>/<percorso>" */
  assets: string[]
  /** Cartelle che non si trovano né sul computer né nel progetto */
  missing: string[]
  /** Cartelle prese dalla copia dentro il progetto */
  embedded: string[]
}

export async function listSharedAssets(
  projectFolder: string,
  names: string[]
): Promise<SharedListing> {
  const out: SharedListing = { assets: [], missing: [], embedded: [] }
  for (const name of names) {
    const found = await sharedFolderRoot(projectFolder, name)
    if (!found) {
      out.missing.push(name)
      continue
    }
    if (found.embedded) out.embedded.push(name)
    const prefix = sharedPrefix(name)
    for (const f of await listFilesUnder(found.root))
      if (f !== 'sources.json' && f !== LIBRARY_FILE && !f.startsWith(LIBRARY_TEMPLATES_DIR + '/'))
        out.assets.push(prefix + f)
  }
  return out
}

/**
 * Il file sul disco di un asset: sotto assets/ del progetto, o in una cartella condivisa se il
 * percorso comincia con "@<nome>/". null se esce dalla sua cartella o la cartella non c'è
 */
export async function assetFilePath(projectFolder: string, path: string): Promise<string | null> {
  const shared = splitSharedPath(path)
  let root: string
  let rel: string
  if (shared) {
    const found = await sharedFolderRoot(projectFolder, shared.name)
    if (!found) return null
    root = resolve(found.root)
    rel = shared.rest
  } else {
    root = resolve(projectFolder, 'assets')
    rel = path
  }
  const file = resolve(root, ...rel.split('/'))
  return file.startsWith(root + sep) ? file : null
}

/**
 * Le voci di sources.json alla radice delle cartelle condivise, con i percorsi come nell'elenco
 * degli asset ("@Base/icons/spada.svg"): i crediti le citano come quelle del progetto
 */
export async function readSharedSources(
  projectFolder: string,
  names: string[]
): Promise<Record<string, SourceEntry>> {
  const out: Record<string, SourceEntry> = {}
  for (const name of names) {
    const found = await sharedFolderRoot(projectFolder, name)
    if (!found) continue
    try {
      const data = JSON.parse(await readFile(join(found.root, 'sources.json'), 'utf8'))
      if (!data || typeof data !== 'object' || Array.isArray(data)) continue
      for (const [path, entry] of Object.entries(data))
        out[sharedPrefix(name) + path] = entry as SourceEntry
    } catch {
      // niente sources.json: va bene
    }
  }
  return out
}

/**
 * La cartella sul disco per le immagini nuove: sub è una cartella sotto assets/ ("images") o in
 * una cartella condivisa ("@Base", "@Base/eroi"). prefix è come cominciano i loro percorsi
 */
export async function imagesDir(
  projectFolder: string,
  sub: string
): Promise<{ dir: string; prefix: string }> {
  const m = /^@([^/]+)(?:\/(.*))?$/.exec(sub)
  if (m) {
    const found = await sharedFolderRoot(projectFolder, m[1])
    if (!found) throw new Error(`shared folder ${m[1]} not found`)
    const rest = (m[2] ?? '').replace(/\/+$/, '')
    return {
      dir: rest ? join(found.root, ...rest.split('/')) : found.root,
      prefix: sharedPrefix(m[1]) + (rest ? rest + '/' : '')
    }
  }
  return { dir: join(projectFolder, 'assets', ...sub.split('/')), prefix: sub ? sub + '/' : '' }
}

/**
 * Il percorso "@<nome>/..." di un file che sta già in una cartella condivisa del progetto, su
 * questo computer: non serve copiarlo. null se il file è altrove
 */
export async function sharedPathOf(projectFolder: string, file: string): Promise<string | null> {
  const abs = resolve(file)
  for (const name of projectSharedNames(projectFolder)) {
    const found = await sharedFolderRoot(projectFolder, name)
    if (!found) continue
    const root = resolve(found.root)
    if (abs.startsWith(root + sep))
      return sharedPrefix(name) + relative(root, abs).split(sep).join('/')
  }
  return null
}
