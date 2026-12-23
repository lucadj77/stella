import { join } from './shims/path'
import { getFile } from './shims/fs'
import { listAssets } from '../main/project/assets'
import { assetFilePath, listSharedAssets, projectSharedNames } from '../main/project/sharedFolders'
import { SHARED_DIR } from '../shared/model/sharedFolders'
import { isRemoteImage } from '../shared/model/assets'

// Immagini e font del progetto aperto come URL blob:, al posto del protocollo gc-asset:// dell'app
// desktop. Un URL blob di un File non copia i dati: il browser legge il file quando serve.

let folder: string | null = null
const urls = new Map<string, string>()

function clear(): void {
  for (const url of urls.values()) URL.revokeObjectURL(url)
  urls.clear()
}

async function add(path: string): Promise<void> {
  if (!folder) return
  const old = urls.get(path)
  try {
    const file = await assetFilePath(folder, path)
    if (!file) throw new Error('outside')
    urls.set(path, URL.createObjectURL(await getFile(file)))
  } catch {
    urls.delete(path)
  }
  if (old) URL.revokeObjectURL(old)
}

/** Prepara gli URL di tutti i file sotto assets/ del progetto e delle sue cartelle condivise */
export async function openAssets(projectFolder: string): Promise<void> {
  clear()
  folder = projectFolder
  const shared = await listSharedAssets(projectFolder, projectSharedNames(projectFolder))
  for (const path of [...(await listAssets(projectFolder)), ...shared.assets]) await add(path)
}

/** Un file del progetto è cambiato: se è sotto assets/ il suo URL si rifà */
export async function assetChanged(path: string): Promise<void> {
  if (!folder) return
  const prefix = join(folder, 'assets') + '/'
  if (path.startsWith(prefix)) await add(path.slice(prefix.length))
  // copia di una cartella condivisa dentro il progetto: shared/<nome>/...
  const copies = join(folder, SHARED_DIR) + '/'
  if (path.startsWith(copies)) await add('@' + path.slice(copies.length))
}

export function assetUrl(path: string): string {
  // un'immagine collegata si carica dal suo indirizzo
  if (isRemoteImage(path)) return path.trim()
  return urls.get(path) ?? ''
}
