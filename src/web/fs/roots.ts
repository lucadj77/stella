import { MessageError, msg } from '../../shared/messages'
import { ROOTS, getAll, put } from './idb'
import { NativeFolder, isNativeApp, pickNativeFolder } from './native'

// Cartelle che l'utente ha scelto nel browser. Il browser non dà percorsi veri: ogni cartella
// scelta diventa /<nome>, e i file sotto di essa /<nome>/sotto/file. Così il codice del progetto
// (src/main/project) lavora con percorsi come nell'app desktop, attraverso shims/fs.ts.

const roots = new Map<string, FileSystemDirectoryHandle>()

/**
 * Dati dell'app (impostazioni dei backup, cataloghi): nello spazio privato del sito, che il
 * browser non mostra e non chiede di autorizzare. Il punto all'inizio lo separa dalle cartelle
 * scelte, che non possono chiamarsi così.
 */
const DATA_KEY = '.stella'
export const DATA_ROOT = '/' + DATA_KEY

/** Le cartelle già autorizzate in passato, da leggere prima di avviare l'app */
export async function loadRoots(): Promise<void> {
  const native = isNativeApp()
  try {
    // nell'app per tablet e telefono i dati stanno nella cartella privata dell'app
    roots.set(
      DATA_KEY,
      native
        ? (new NativeFolder('data', '', DATA_KEY) as unknown as FileSystemDirectoryHandle)
        : await navigator.storage.getDirectory()
    )
  } catch (e) {
    console.error(e)
  }
  if (native)
    roots.set(APP_KEY, new NativeFolder('app', '', APP_KEY) as unknown as FileSystemDirectoryHandle)
  else
    try {
      // nel browser: i progetti scaricati da Drive (e tutti, dove non si aprono cartelle) stanno
      // nello spazio privato del sito, che non chiede permessi e non compare fra i file
      const space = await navigator.storage.getDirectory()
      roots.set(APP_KEY, await space.getDirectoryHandle(APP_KEY, { create: true }))
    } catch (e) {
      console.error(e)
    }
  try {
    for (const { key, value } of await getAll<FileSystemDirectoryHandle>(ROOTS))
      roots.set(key, (NativeFolder.revive(value) as unknown as FileSystemDirectoryHandle) ?? value)
  } catch (e) {
    console.error(e)
  }
}

/**
 * App per tablet e telefono: la cartella dei documenti dell'app, che l'app File mostra come
 * «Sul mio iPad › Stella Game Center». Ci stanno i progetti copiati sul dispositivo.
 */
export const APP_KEY = 'Stella'
export const APP_ROOT = '/' + APP_KEY

/** Il browser lascia aprire le cartelle del computer (Chrome, Edge, Opera; non Safari e Firefox) */
export const hasFolderAccess = (): boolean => isNativeApp() || 'showDirectoryPicker' in window

/** Spazi che non hanno bisogno del permesso del browser */
const ownSpace = (path: string): boolean =>
  [DATA_ROOT, APP_ROOT, '/.guest'].some((r) => path === r || path.startsWith(r + '/'))

/**
 * Una cartella solo in memoria (l'ospite di un tavolo in rete): si perde chiudendo la pagina.
 * Il punto all'inizio la separa dalle cartelle scelte.
 */
export function addMemoryRoot(key: string, handle: FileSystemDirectoryHandle): string {
  roots.set(key, handle)
  return '/' + key
}

/** Percorso virtuale di una cartella scelta; la stessa cartella scelta di nuovo ha lo stesso */
export async function addRoot(handle: FileSystemDirectoryHandle): Promise<string> {
  for (const [key, h] of roots) if (await h.isSameEntry(handle)) return '/' + key
  const base = handle.name.replace(/[/\\]/g, '_').replace(/^\./, '_') || 'folder'
  let key = base
  for (let n = 2; roots.has(key); n++) key = `${base} (${n})`
  roots.set(key, handle)
  await put(ROOTS, key, handle).catch((e) => console.error(e))
  return '/' + key
}

export function rootOf(path: string): { handle: FileSystemDirectoryHandle; parts: string[] } {
  const parts = path.split('/').filter((p) => p && p !== '.')
  const handle = parts.length ? roots.get(parts[0]) : undefined
  if (!handle) throw fsError('ENOENT', path)
  return { handle, parts: parts.slice(1) }
}

/**
 * Chiede il permesso di lettura e scrittura sulla cartella del percorso. Il browser lo chiede
 * di nuovo a ogni sessione, e solo dopo un clic: va chiamata subito dopo il gesto dell'utente.
 */
export async function ensurePermission(path: string): Promise<boolean> {
  const { handle } = rootOf(path)
  if (ownSpace(path)) return true
  const opts = { mode: 'readwrite' as const }
  if ((await handle.queryPermission(opts)) === 'granted') return true
  return (await handle.requestPermission(opts)) === 'granted'
}

/** Il permesso c'è già, senza chiederlo: per ciò che parte da solo, come il backup automatico */
export async function hasPermission(path: string): Promise<boolean> {
  if (ownSpace(path)) return true
  try {
    return (await rootOf(path).handle.queryPermission({ mode: 'readwrite' })) === 'granted'
  } catch {
    return false
  }
}

export function fsError(code: string, path: string): Error {
  const e = new Error(`${code}: ${path}`) as Error & { code: string; path: string }
  e.code = code
  e.path = path
  return e
}

/** Sceglie una cartella con la finestra del browser; null se l'utente annulla */
export async function pickFolder(id = 'stella'): Promise<string | null> {
  if (isNativeApp()) {
    const folder = await pickNativeFolder()
    return folder ? await addRoot(folder as unknown as FileSystemDirectoryHandle) : null
  }
  if (!hasFolderAccess()) throw new MessageError(msg('web.noFolders'))
  try {
    const handle = await window.showDirectoryPicker({ id, mode: 'readwrite' })
    return await addRoot(handle)
  } catch (e) {
    if ((e as DOMException).name === 'AbortError') return null
    throw e
  }
}
