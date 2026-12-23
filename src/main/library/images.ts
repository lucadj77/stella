import { copyFile, mkdir, writeFile } from 'fs/promises'
import { basename, extname, join } from 'path'
import { imagesTarget } from '../../shared/model/imageUsage'
import { exists } from '../fs'
import { assetFilePath, imagesDir, sharedPathOf } from '../project/sharedFolders'
import { MessageError, msg } from '../../shared/messages'

// Immagini scelte dal computer, copiate in assets/images/ del progetto (o nella cartella scelta). Un file con lo stesso
// nome non si sovrascrive: la copia prende un numero, come "mappa 2.png".

/** Percorso libero in dir per il file name */
export async function freeName(dir: string, name: string): Promise<string> {
  const ext = extname(name)
  const base = basename(name, ext)
  let target = join(dir, name)
  for (let n = 2; await exists(target); n++) target = join(dir, `${base} ${n}${ext}`)
  return target
}

/**
 * Scrive nella cartella delle immagini nuove (assets/images/ o quella scelta, anche in una cartella
 * condivisa, "@Base/...") le immagini trascinate nella finestra; restituisce i loro percorsi
 * nell'elenco degli asset. Un file che sta già in una cartella condivisa del progetto (from, il suo
 * percorso sul computer) non si copia: si usa da lì
 */
export async function writeImages(
  folder: string,
  files: { name: string; data: Uint8Array }[],
  target?: string,
  from?: (string | null)[]
): Promise<string[]> {
  const { dir, prefix } = await imagesDir(folder, imagesTarget(target))
  await mkdir(dir, { recursive: true })
  const out: string[] = []
  for (const [i, f] of files.entries()) {
    const shared = from?.[i] ? await sharedPathOf(folder, from[i]!) : null
    if (shared) {
      out.push(shared)
      continue
    }
    const file = await freeName(dir, basename(f.name))
    await writeFile(file, f.data)
    out.push(prefix + basename(file))
  }
  return out
}

/** Copia immagini scelte dal computer, come writeImages; restituisce i loro percorsi */
export async function copyImages(
  folder: string,
  files: string[],
  target?: string
): Promise<string[]> {
  const { dir, prefix } = await imagesDir(folder, imagesTarget(target))
  await mkdir(dir, { recursive: true })
  const out: string[] = []
  for (const f of files) {
    const shared = await sharedPathOf(folder, f)
    if (shared) {
      out.push(shared)
      continue
    }
    const file = await freeName(dir, basename(f))
    await copyFile(f, file)
    out.push(prefix + basename(file))
  }
  return out
}

/**
 * Copia nel progetto (assets/<to>) file delle cartelle condivise, per farne una versione solo di
 * questo progetto: con lo stesso nome vince quella del progetto (3.4). Restituisce i percorsi nuovi
 */
export async function copySharedToProject(
  folder: string,
  paths: string[],
  to?: string
): Promise<string[]> {
  const dir = join(folder, 'assets', imagesTarget(to))
  await mkdir(dir, { recursive: true })
  const out: string[] = []
  for (const p of paths) {
    const from = await assetFilePath(folder, p)
    if (!from) throw new MessageError(msg('images.notFound', { file: p }))
    const file = await freeName(dir, basename(from))
    await copyFile(from, file)
    out.push(`${imagesTarget(to)}/${basename(file)}`)
  }
  return out
}
