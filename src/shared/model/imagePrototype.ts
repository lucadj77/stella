// Un prototipo da immagini già pronte: le carte disegnate altrove (una per file, o un foglio con
// più carte in griglia) diventano un componente, con un template che mostra solo l'immagine e un
// foglio con una riga per carta. Da lì il componente si stampa, va sul tavolo e in Tabletop
// Simulator come ogni altro.
import { NEW_COPIES } from './copies'
import { KIND_CORNER } from './kinds'
import { normalizeTemplate } from './normalize'
import type { Sheet } from '../project'
import { templateColumns } from './sheet'
import type { Template } from './template'

const RASTER = /\.(png|jpe?g|webp)$/i

/** Ordine dei nomi come lo vede una persona: carta-2 prima di carta-10 */
export const naturalCompare = (a: string, b: string): number =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

export interface ImageFolder {
  /** Cartella sotto assets/, senza barra finale */
  folder: string
  images: string[]
}

/** Le cartelle del progetto che contengono immagini a punti, con le immagini in ordine */
export function imageFolders(assets: string[]): ImageFolder[] {
  const by = new Map<string, string[]>()
  for (const path of assets) {
    if (!RASTER.test(path) || path.startsWith('@') || /^https?:/i.test(path)) continue
    const cut = path.lastIndexOf('/')
    if (cut < 0) continue
    const folder = path.slice(0, cut)
    if (folder === 'fonts' || folder.startsWith('fonts/')) continue
    const list = by.get(folder) ?? []
    by.set(folder, list)
    list.push(path)
  }
  return [...by.entries()]
    .map(([folder, images]) => ({ folder, images: images.sort(naturalCompare) }))
    .sort((a, b) => naturalCompare(a.folder, b.folder))
}

/** Il valore da scrivere nella cella di un'immagine: il percorso sotto assets/ senza estensione */
export const imageCell = (path: string): string => path.replace(/\.[a-z0-9]+$/i, '')

/** Il nome di una carta dal nome del suo file: «golden-jellyfish_2.png» = «golden jellyfish 2» */
export function nameFromFile(path: string): string {
  const base = imageCell(path).split('/').pop() ?? ''
  return base.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
}

export interface SliceGrid {
  cols: number
  rows: number
  /** La larghezza vera del foglio in millimetri: dice quanti punti fa un millimetro */
  sheetW: number
  /** I margini intorno alla griglia, in millimetri, uno per lato */
  top: number
  right: number
  bottom: number
  left: number
  /** Lo spazio fra le colonne e fra le righe, in millimetri */
  gapX: number
  gapY: number
}

export interface PixelRect {
  x: number
  y: number
  w: number
  h: number
}

/** La larghezza di un foglio in millimetri se i suoi punti sono a 300 per pollice */
export const sheetWidthAt300 = (pixels: number): number =>
  Math.round((pixels / 300) * 25.4 * 10) / 10

/** I riquadri delle carte di un foglio, riga per riga, in pixel interi */
export function sliceRects(width: number, height: number, grid: SliceGrid): PixelRect[] {
  const cols = Math.max(1, Math.round(grid.cols))
  const rows = Math.max(1, Math.round(grid.rows))
  if (!(grid.sheetW > 0)) return []
  // punti per millimetro: la stessa misura vale in larghezza e in altezza
  const k = width / grid.sheetW
  const mm = (v: number): number => Math.max(0, v || 0) * k
  const w = (width - mm(grid.left) - mm(grid.right) - (cols - 1) * mm(grid.gapX)) / cols
  const h = (height - mm(grid.top) - mm(grid.bottom) - (rows - 1) * mm(grid.gapY)) / rows
  if (w < 1 || h < 1) return []
  const out: PixelRect[] = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push({
        x: Math.round(mm(grid.left) + c * (w + mm(grid.gapX))),
        y: Math.round(mm(grid.top) + r * (h + mm(grid.gapY))),
        w: Math.round(w),
        h: Math.round(h)
      })
  return out
}

/**
 * Un riquadro vuoto: tutti i punti quasi dello stesso colore. `data` sono i punti RGBA di un
 * campione del riquadro
 */
export function isBlank(data: ArrayLike<number>): boolean {
  const n = Math.floor(data.length / 4)
  if (n === 0) return true
  const sum = [0, 0, 0]
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) sum[k] += data[i * 4 + k]
  const mean = sum.map((s) => s / n)
  let far = 0
  for (let i = 0; i < n; i++) {
    const d =
      Math.abs(data[i * 4] - mean[0]) +
      Math.abs(data[i * 4 + 1] - mean[1]) +
      Math.abs(data[i * 4 + 2] - mean[2])
    if (d > 36) far++
  }
  return far / n < 0.004
}

/** L'altezza della carta che tiene le proporzioni dell'immagine, al decimo di millimetro */
export const heightFor = (width: number, pxW: number, pxH: number): number =>
  pxW > 0 ? Math.round(((width * pxH) / pxW) * 10) / 10 : width

/**
 * Il template di un prototipo da immagini: l'immagine della carta a tutta carta (colonna
 * `image`), il nome come dato (colonna `name`) e, se c'è, il retro uguale per tutte
 */
export function prototypeTemplate(
  name: string,
  width: number,
  height: number,
  back?: string
): Template {
  const full = { x: 0, y: 0, w: width, h: height }
  return normalizeTemplate({
    name,
    kind: 'card',
    width,
    height,
    cornerRadius: KIND_CORNER.card,
    // sotto ogni carta il suo nome, non la lettera
    labelField: 'name',
    front: [
      { type: 'value', name: 'name' },
      { type: 'image', name: 'image', fit: 'cover', ...full },
      {
        type: 'shape',
        name: 'background',
        x: -3,
        y: -3,
        w: width + 6,
        h: height + 6,
        fill: '#FFFFFF',
        locked: true
      }
    ],
    back: back
      ? [
          {
            type: 'image',
            name: 'back_image',
            fit: 'cover',
            src: back,
            source: { kind: 'fixed' },
            ...full
          }
        ]
      : []
  })
}

/** Il foglio del prototipo: una riga per immagine, con una copia e il nome preso dal file */
export function prototypeSheet(name: string, template: Template, images: string[]): Sheet {
  const headers = templateColumns(template, NEW_COPIES)
  for (const h of ['name', 'image']) if (!headers.includes(h)) headers.push(h)
  const rows = images.map((path) =>
    headers.map((h) =>
      h === NEW_COPIES
        ? '1'
        : h === 'name'
          ? nameFromFile(path)
          : h === 'image'
            ? imageCell(path)
            : ''
    )
  )
  return { name, headers, rows }
}
