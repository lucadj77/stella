import { IMAGE_EXTENSIONS, isRemoteImage } from './assets'
import { splitLanguage } from './language'
import { TEMPLATE_COLUMN } from './inherit'
import type { CardShape } from './template'
import type { Sheet } from '../project'

// Un template di partenza da un foglio che c'è già: un livello per ogni colonna, con il nome
// della colonna, così ogni livello legge la sua colonna senza altro. Il tipo del livello si
// indovina dai valori; la disposizione è una colonna di fasce dentro il margine di sicurezza,
// da sistemare poi a mano.

/** Tipo di livello per una colonna del foglio */
export type ColumnLayerKind = 'text' | 'longText' | 'number' | 'image' | 'color'

export interface SheetColumn {
  column: string
  kind: ColumnLayerKind
}

/** Nomi di colonna che fanno pensare a un'immagine, anche quando le celle sono ancora vuote */
const IMAGE_HEADER =
  /^(img|image|images|immagine|immagini|picture|pic|art|artwork|illustration|illustrazione|icon|icona|icone|icons|foto|photo|bild|imagen|illustración)(\b|_|\s|\d|$)/i

const COLOR = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const NUMBER = /^[+-]?\d+([.,]\d+)?$/

/** Una cella che è di sicuro un'immagine: un file con l'estensione, un percorso o un indirizzo */
const surelyImage = (v: string): boolean => {
  const s = v.trim().toLowerCase()
  return isRemoteImage(s) || IMAGE_EXTENSIONS.some((e) => s.endsWith(e))
}

/**
 * Le colonne del foglio che diventano livelli, con il tipo indovinato. Restano fuori `amount` e
 * la colonna delle copie scelta, `template` (la variante della carta), le proprietà (`titolo.color`) e le
 * traduzioni (`titolo@en`), che valgono per il livello della loro colonna.
 *
 * @param assets immagini del progetto (percorsi sotto assets/): in una colonna con un nome da
 * immagine (art, icona…) vale anche il nome di una di loro senza estensione; altrove no, perché
 * il nome di una carta è spesso anche il nome della sua immagine
 */
export function sheetColumns(
  sheet: Pick<Sheet, 'headers' | 'rows'>,
  assets: string[] = [],
  /** La colonna delle copie scelta per il set: non diventa un livello */
  copies: string = 'amount'
): SheetColumn[] {
  const names = new Set<string>()
  for (const a of assets) {
    const p = a.toLowerCase()
    const file = p.slice(p.lastIndexOf('/') + 1)
    names.add(p).add(file)
    const dot = file.lastIndexOf('.')
    if (dot > 0) names.add(file.slice(0, dot))
  }
  const out: SheetColumn[] = []
  sheet.headers.forEach((header, i) => {
    const h = header.trim()
    if (!h || h === 'amount' || h === copies || h === TEMPLATE_COLUMN) return
    if (h.includes('.') || splitLanguage(h).language !== null) return
    if (out.some((c) => c.column === h)) return
    const values = sheet.rows.map((r) => (r[i] ?? '').trim()).filter((v) => v !== '')
    const most = (test: (v: string) => boolean): boolean =>
      values.length > 0 && values.filter(test).length * 2 >= values.length
    const kind: ColumnLayerKind =
      most(surelyImage) ||
      (IMAGE_HEADER.test(h) && (!values.length || most((v) => names.has(v.toLowerCase()))))
        ? 'image'
        : values.length > 0 && values.every((v) => COLOR.test(v))
          ? 'color'
          : values.length > 0 && values.every((v) => NUMBER.test(v))
            ? 'number'
            : values.some((v) => v.length > 40 || v.includes('\n'))
              ? 'longText'
              : 'text'
    out.push({ column: h, kind })
  })
  return out
}

const r2 = (v: number): number => Math.round(v * 100) / 100
/** Corpo in pt che sta in una fascia alta h mm (1 pt = 0,353 mm), con un po' di margine */
const fitSize = (h: number, share = 0.62): number => Math.max(6, Math.round((h * share) / 0.3528))

/**
 * I livelli del template, il primo in cima, nel formato grezzo di normalizeLayer. Le immagini
 * stanno affiancate in una fascia alta, i testi e i colori in fasce sotto, uno per riga; i testi
 * lunghi hanno più spazio. Senza immagini le fasce prendono tutta l'altezza.
 */
export function columnLayers(
  columns: SheetColumn[],
  w: number,
  h: number,
  margin: number,
  shape?: CardShape
): Record<string, unknown>[] {
  const inset = shape === 'ellipse' ? 0.15 : shape === 'hexagon' ? 0.12 : 0
  const m = margin + 1 + Math.min(w, h) * inset
  const safe = { x: m, y: m, w: Math.max(1, w - 2 * m), h: Math.max(1, h - 2 * m) }
  const gap = Math.max(1, Math.min(w, h) * 0.02)
  const images = columns.filter((c) => c.kind === 'image')
  const others = columns.filter((c) => c.kind !== 'image')

  const out: Record<string, unknown>[] = []
  // fascia delle immagini: quasi metà dell'altezza se sotto c'è altro, tutta se no
  const artH = images.length ? (others.length ? safe.h * 0.45 : safe.h) : 0
  if (images.length) {
    const each = (safe.w - gap * (images.length - 1)) / images.length
    images.forEach((c, i) =>
      out.push({
        type: 'image',
        name: c.column,
        x: r2(safe.x + i * (each + gap)),
        y: r2(safe.y),
        w: r2(each),
        h: r2(artH),
        fit: images.length > 1 ? 'contain' : 'cover',
        missing: 'placeholder'
      })
    )
  }
  if (!others.length) return out
  const top = safe.y + (images.length ? artH + gap : 0)
  const room = safe.y + safe.h - top - gap * (others.length - 1)
  // un testo lungo vale tre fasce
  const weight = (c: SheetColumn): number => (c.kind === 'longText' ? 3 : 1)
  const unit = room / others.reduce((s, c) => s + weight(c), 0)
  let y = top
  others.forEach((c, i) => {
    const bh = unit * weight(c)
    const b = { x: r2(safe.x), y: r2(y), w: r2(safe.w), h: r2(bh) }
    y += bh + gap
    if (c.kind === 'color') {
      out.push({ type: 'shape', name: c.column, ...b, shape: 'rect', radius: 1 })
      return
    }
    const long = c.kind === 'longText'
    out.push({
      type: 'text',
      name: c.column,
      text: '',
      ...b,
      size: long ? Math.min(10, fitSize(unit)) : fitSize(bh),
      // la prima colonna di testo è di solito il nome: in grassetto
      ...(i === others.findIndex((x) => x.kind === 'text') ? { weight: 700 } : {}),
      align: long ? 'left' : 'center',
      valign: long ? 'top' : 'middle',
      fit: 'shrink'
    })
  })
  return out
}
