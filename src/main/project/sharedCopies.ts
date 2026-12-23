import { readFile } from 'fs/promises'
import { imageUsages, isUnusedImage } from '../../shared/model/imageUsage'
import { SHARED_DIR, splitSharedPath } from '../../shared/model/sharedFolders'
import type { SourceEntry } from '../../shared/library'
import { loadProject } from './load'
import { projectFilePath } from './projectFile'
import { assetFilePath } from './sharedFolders'

// Le immagini delle cartelle condivise che un progetto usa davvero, da copiare quando il progetto
// esce dal computer (ZIP del progetto, tavolo in rete, backup): docs/specifica.md, 3.4.

export interface SharedCopy {
  /** Percorso nell'elenco degli asset, "@Base/images/spada.png" */
  path: string
  /** Dove va dentro il progetto: shared/Base/images/spada.png */
  inProject: string
  /** Il file sul disco */
  file: string
}

/** Le immagini condivise usate dal progetto salvato (template, carte, documenti, variabili, stili) */
export async function usedSharedFiles(folder: string): Promise<SharedCopy[]> {
  // senza cartelle condivise non serve leggere tutto il progetto
  try {
    const file = JSON.parse(await readFile(await projectFilePath(folder), 'utf8'))
    if (!Array.isArray(file?.sharedFolders) || !file.sharedFolders.length) return []
  } catch {
    return []
  }
  const p = await loadProject(folder)
  if (!p.file.sharedFolders?.length) return []
  const usages = imageUsages({
    templates: p.templates,
    sets: p.sets,
    documents: p.documents,
    assets: p.assets,
    variables: p.file.variables,
    styles: p.file.styles,
    cover: p.file.cover
  })
  const out: SharedCopy[] = []
  for (const [path, u] of usages) {
    const shared = splitSharedPath(path)
    if (!shared || isUnusedImage(u)) continue
    const file = await assetFilePath(folder, path)
    if (file) out.push({ path, file, inProject: `${SHARED_DIR}/${shared.name}/${shared.rest}` })
  }
  return out.sort((a, b) => a.path.localeCompare(b.path))
}

/** Le voci di sources.json di ogni cartella condivisa per i file copiati, da mettere accanto */
export async function sharedSourcesFor(
  folder: string,
  copies: SharedCopy[]
): Promise<Record<string, string>> {
  const byFolder = new Map<string, Record<string, SourceEntry>>()
  for (const c of copies) {
    const shared = splitSharedPath(c.path)!
    if (byFolder.has(shared.name)) continue
    const root = await assetFilePath(folder, `@${shared.name}/sources.json`)
    try {
      byFolder.set(shared.name, root ? JSON.parse(await readFile(root, 'utf8')) : {})
    } catch {
      byFolder.set(shared.name, {})
    }
  }
  const out: Record<string, string> = {}
  for (const [name, all] of byFolder) {
    const kept = Object.fromEntries(
      copies
        .map((c) => splitSharedPath(c.path)!)
        .filter((s) => s.name === name && all?.[s.rest])
        .map((s) => [s.rest, all[s.rest]])
    )
    if (Object.keys(kept).length)
      out[`${SHARED_DIR}/${name}/sources.json`] = JSON.stringify(kept, null, 2) + '\n'
  }
  return out
}
