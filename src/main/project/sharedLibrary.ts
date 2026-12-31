import { copyFile, mkdir, readFile } from 'fs/promises'
import { dirname, join, resolve, sep } from 'path'
import { exists, writeFileSafe } from '../fs'
import { msg, MessageError } from '../../shared/messages'
import {
  LIBRARY_FILE,
  LIBRARY_TEMPLATES_DIR,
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

/** Il nome del file del pacchetto di un template: senza i caratteri vietati nei nomi di file */
const packageFile = (name: string): string =>
  `${LIBRARY_TEMPLATES_DIR}/${name.replace(/[<>:"/\\|?*]/g, '_').trim() || 'template'}.zip`

/**
 * Mette nella libreria il pacchetto di un template (`data`, lo ZIP della sezione 8.4) e lo segna
 * nel file della libreria con la sua impronta. Il file della libreria si rilegge dal disco, così
 * non si perde quello che un altro computer ha scritto nel frattempo. Restituisce la libreria.
 */
export async function sendLibraryTemplate(
  projectFolder: string,
  name: string,
  template: string,
  data: Uint8Array,
  print: string
): Promise<SharedLibrary> {
  const found = await sharedFolderRoot(projectFolder, name)
  if (!found || found.embedded) throw new MessageError(msg('sharedLibrary.notHere', { name }))
  const root = resolve(found.root)
  const read = await readSharedLibrary(projectFolder, name)
  const library = read?.library ?? emptyLibrary()
  const file = library.templates[template]?.file ?? packageFile(template)
  const target = resolve(root, ...file.split('/'))
  if (!target.startsWith(join(root, LIBRARY_TEMPLATES_DIR) + sep))
    throw new MessageError(msg('sharedLibrary.unreadable', { name }))
  await mkdir(dirname(target), { recursive: true })
  await writeFileSafe(target, data)
  const next: SharedLibrary = {
    ...library,
    templates: { ...library.templates, [template]: { file, print } }
  }
  await writeFileSafe(join(root, LIBRARY_FILE), libraryJson(next))
  return next
}

/** Il pacchetto di un template della libreria, da importare nel progetto come gli altri pacchetti */
export async function readLibraryTemplate(
  projectFolder: string,
  name: string,
  template: string
): Promise<{ name: string; data: Uint8Array } | null> {
  const found = await sharedFolderRoot(projectFolder, name)
  const read = found ? await readSharedLibrary(projectFolder, name) : null
  const entry = read?.library.templates[template]
  if (!found || !entry) return null
  const root = resolve(found.root)
  const file = resolve(root, ...entry.file.split('/'))
  if (!file.startsWith(root + sep) || !(await exists(file))) return null
  return { name: `${template}.zip`, data: new Uint8Array(await readFile(file)) }
}
