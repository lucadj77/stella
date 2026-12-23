import { getImagesFolder } from './imagesFolder'
import { assetRefName, IMAGE_EXTENSIONS } from '../../../shared/model/assets'
import { publishAssetsUpdate } from '../render/assets'

// Immagini trascinate dal computer nella finestra: si copiano nella cartella delle immagini nuove
// (di base assets/images/, vedi imagesFolder) e si usano subito.

const isImage = (f: File): boolean =>
  IMAGE_EXTENSIONS.some((ext) => f.name.toLowerCase().endsWith(ext))

/** Il trascinamento porta dei file (non un testo o un elemento della pagina) */
export const dragHasFiles = (e: React.DragEvent): boolean =>
  Array.from(e.dataTransfer.types).includes('Files')

/** Tra i file lasciati cadere c'è almeno un'immagine (un pacchetto .zip va alla finestra) */
export const hasDroppedImages = (e: React.DragEvent): boolean =>
  Array.from(e.dataTransfer.files).some(isImage)

/**
 * Copia nel progetto le immagini lasciate cadere e restituisce i nomi con cui richiamarle,
 * nell'ordine dei file; [] se nessun file è un'immagine
 */
export async function importDropped(e: React.DragEvent, to?: string): Promise<string[]> {
  const files = Array.from(e.dataTransfer.files).filter(isImage)
  if (!files.length) return []
  const data = await Promise.all(
    files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.arrayBuffer()) }))
  )
  // dove sono sul computer: un file che sta già in una cartella condivisa non si copia (3.4)
  const from = await Promise.all(
    files.map((file) => window.api.droppedPath({ file, handle: null }).catch(() => null))
  )
  const { update, paths } = await window.api.dropImages(data, to ?? getImagesFolder(), from)
  publishAssetsUpdate(update)
  return paths.map((p) => assetRefName(p, update.assets))
}
