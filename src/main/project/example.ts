import { app, net } from 'electron'
import { existsSync } from 'fs'
import { copyFile, mkdir, readdir } from 'fs/promises'
import { join } from 'path'
import { exampleFolderName, fullExampleUrl, type ExampleKind } from '../../shared/example'
import { MessageError, msg } from '../../shared/messages'
import { extractProjectZip } from './projectZip'

// Il progetto d'esempio (src/shared/example.ts). Quello semplice è incluso nell'app in
// resources/examples/<lingua>; quello completo si scarica dal sito. Alla prima richiesta si mette
// in Documenti/Stella/<nome>, così l'utente lo può modificare; se c'è già si apre com'è.

/**
 * Cartella dell'esempio incluso nell'app, nella lingua dell'interfaccia (inglese se manca).
 * Il main sta in out/main, sia nel repository sia dentro app.asar: resources/ è due livelli sopra.
 */
function bundledExample(lang: string): string {
  const base = join(__dirname, '..', '..', 'resources', 'examples')
  const dir = join(base, lang)
  return existsSync(dir) ? dir : join(base, 'en')
}

/** Copia ricorsiva file per file: funziona anche da dentro app.asar */
export async function copyTree(from: string, to: string): Promise<void> {
  await mkdir(to, { recursive: true })
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = join(from, entry.name)
    const dest = join(to, entry.name)
    if (entry.isDirectory()) await copyTree(src, dest)
    else await copyFile(src, dest)
  }
}

/** Prepara il progetto d'esempio nei documenti dell'utente e ne restituisce la cartella */
export async function prepareExample(lang: string, kind: ExampleKind = 'simple'): Promise<string> {
  // l'esempio c'è in italiano e in inglese: le altre lingue hanno quello inglese
  const l = lang === 'it' ? 'it' : 'en'
  const parent = join(app.getPath('documents'), 'Stella')
  const name = exampleFolderName(l, kind)
  const dest = join(parent, name)
  if (existsSync(join(dest, 'stella.json'))) return dest
  if (kind === 'simple') {
    await copyTree(bundledExample(l), dest)
    return dest
  }
  // net.fetch usa il proxy del sistema, come il browser
  let data: Uint8Array
  try {
    const res = await net.fetch(fullExampleUrl(l))
    if (!res.ok) throw new Error(String(res.status))
    data = new Uint8Array(await res.arrayBuffer())
  } catch {
    throw new MessageError(msg('example.downloadFailed'))
  }
  await mkdir(parent, { recursive: true })
  return extractProjectZip(data, parent, name)
}
