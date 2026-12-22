import { app } from 'electron'
import { mkdir, readFile, stat, writeFile } from 'fs/promises'
import { dirname, join } from 'path'

// L'ultima cartella da cui si è importato, per tipo di file: la finestra di scelta riparte da lì,
// anche dopo il riavvio, invece che da Download o dalla cartella di sistema

type Kind = 'images'

const lastFoldersPath = (): string => join(app.getPath('userData'), 'last-folders.json')

async function load(): Promise<Partial<Record<Kind, string>>> {
  try {
    const raw = JSON.parse(await readFile(lastFoldersPath(), 'utf8'))
    return raw && typeof raw === 'object' ? raw : {}
  } catch {
    return {}
  }
}

/** La cartella da cui partire, se esiste ancora */
export async function lastFolder(kind: Kind): Promise<string | undefined> {
  const path = (await load())[kind]
  if (typeof path !== 'string' || !path) return undefined
  try {
    return (await stat(path)).isDirectory() ? path : undefined
  } catch {
    return undefined
  }
}

/** Ricorda la cartella del file scelto */
export async function rememberFolder(kind: Kind, file: string): Promise<void> {
  try {
    const all = await load()
    all[kind] = dirname(file)
    await mkdir(dirname(lastFoldersPath()), { recursive: true })
    await writeFile(lastFoldersPath(), JSON.stringify(all, null, 2) + '\n')
  } catch (e) {
    // solo una comodità: se non si scrive, la prossima volta si riparte dalla cartella di sistema
    console.error(e)
  }
}
