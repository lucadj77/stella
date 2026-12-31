import { copyFile, mkdir, readFile } from 'fs/promises'
import { dirname, join, resolve, sep } from 'path'
import { exists, writeFileSafe } from '../fs'
import { msg, MessageError } from '../../shared/messages'
import {
  LIBRARY_FILE,
  emptyLibrary,
  libraryJson,
  parseLibrary,
  type SharedLibrary
} from '../../shared/model/sharedLibrary'
import { sharedFolderRoot } from './sharedFolders'

// Il file della libreria di una cartella condivisa (docs/specifica.md, 3.5): si legge da dove sta
// la cartella per il progetto (su questo computer, o la copia dentro il progetto) e si scrive solo
// nella cartella vera, mai nella copia.

/** La libreria di una cartella condivisa e se da questo computer la si può cambiare */
export interface LibraryRead {
  library: SharedLibrary
  /** false: la cartella non c'è su questo computer (si vede solo la copia dentro il progetto) */
  writable: boolean
}

export async function readSharedLibrary(
  projectFolder: string,
  name: string
): Promise<LibraryRead | null> {
  const found = await sharedFolderRoot(projectFolder, name)
  if (!found) return null
  const file = join(found.root, LIBRARY_FILE)
  let library = emptyLibrary()
  if (await exists(file)) {
    try {
      library = parseLibrary(await readFile(file, 'utf8'))
    } catch {
      throw new MessageError(msg('sharedLibrary.unreadable', { name }))
    }
  }
  return { library, writable: !found.embedded }
}

/**
 * Scrive la libreria e porta nella cartella condivisa le immagini del progetto che le sue
 * variabili usano (`images`, percorsi sotto assets/), allo stesso percorso: quelle che ci sono
 * già non si toccano. Restituisce le immagini copiate.
 */
export async function writeSharedLibrary(
  projectFolder: string,
  name: string,
  library: SharedLibrary,
  images: string[] = []
): Promise<string[]> {
  const found = await sharedFolderRoot(projectFolder, name)
  if (!found || found.embedded) throw new MessageError(msg('sharedLibrary.notHere', { name }))
  const root = resolve(found.root)
  const assets = resolve(projectFolder, 'assets')
  const copied: string[] = []
  for (const path of images) {
    const from = resolve(assets, ...path.split('/'))
    const to = resolve(root, ...path.split('/'))
    if (!from.startsWith(assets + sep) || !to.startsWith(root + sep)) continue
    if (!(await exists(from)) || (await exists(to))) continue
    await mkdir(dirname(to), { recursive: true })
    await copyFile(from, to)
    copied.push(path)
  }
  await writeFileSafe(join(root, LIBRARY_FILE), libraryJson(library))
  return copied
}
