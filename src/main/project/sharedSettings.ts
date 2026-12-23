import { app } from 'electron'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { writeFileSafe } from '../fs'
import { computerFolderPaths, setComputerFolders } from './sharedFolders'

// Dove stanno le cartelle condivise su questo computer (docs/specifica.md, 3.4): nei dati
// dell'app, non nel progetto, così lo stesso progetto vale sul Mac e su Windows.

export const sharedSettingsFile = (): string => join(app.getPath('userData'), 'shared-folders.json')

/** Legge le impostazioni e le rende valide per la ricerca delle immagini */
export async function loadSharedSettings(): Promise<Record<string, string>> {
  let folders: Record<string, string> = {}
  try {
    const data = JSON.parse(await readFile(sharedSettingsFile(), 'utf8'))
    if (data && typeof data.folders === 'object' && !Array.isArray(data.folders))
      folders = Object.fromEntries(
        Object.entries(data.folders).filter(
          (e): e is [string, string] => typeof e[1] === 'string' && !!e[1]
        )
      )
  } catch {
    // nessuna cartella condivisa ancora
  }
  setComputerFolders(folders)
  return folders
}

/** Collega (path) o scollega (null) una cartella condivisa su questo computer */
export async function saveSharedFolder(
  name: string,
  path: string | null
): Promise<Record<string, string>> {
  await loadSharedSettings()
  const folders = computerFolderPaths()
  if (path) folders[name] = path
  else delete folders[name]
  await writeFileSafe(sharedSettingsFile(), JSON.stringify({ folders }, null, 2) + '\n')
  setComputerFolders(folders)
  return folders
}

/** "Base=/percorso", una per riga (--shared ripetuto): valgono solo per questo comando */
export function parseSharedFlag(value: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const line of value.split('\n')) {
    const i = line.indexOf('=')
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim()
  }
  return out
}
