// Il blocco ```components dei documenti: l'elenco «Contenuto della scatola», contato dai set del
// progetto. Si aggiorna da solo quando cambiano le righe o le copie, così il regolamento non resta
// indietro rispetto al prototipo.
import type { LoadedSet } from '../project'
import { rowToCard } from './bind'
import { copiesColumn } from './copies'
import { DIE_ROWS, dieOf } from './dice'
import {
  blockSizeLine,
  blockSizeLines,
  blockWrapLine,
  blockWrapLines,
  type BlockWrap
} from './setup'
import { isPageSet, kindOf, type ComponentKind, type Template } from './template'

export const CONTENTS_FENCE = 'components'

/** Opzioni del blocco ```components */
export interface ContentsOptions {
  /** I set che non vanno nell'elenco (`hide: Nome`) */
  hide: string[]
  /** Il testo dopo il numero, al posto del nome del set (`Nome = testo`) */
  labels: Record<string, string>
  /** Aggiunge le misure in millimetri (`sizes: yes`) */
  sizes: boolean
  /**
   * Mostra un componente di ogni set accanto alla sua voce. Le figure sono in proporzione fra
   * loro: il numero è il lato più lungo del componente più grande, in mm (`pictures: 90`);
   * `pictures: yes` (PICTURES_AUTO) sceglie la misura di base; 0 = solo l'elenco
   */
  pictures: number
  /**
   * Tutte le figure alte uguali (`scale: same`), senza badare alle misure vere: allora il numero
   * di `pictures` è l'altezza di ognuna
   */
  same: boolean
  /** La riga (da 1) del componente da mostrare per un set (`picture: Nome = 3`); se no la prima */
  picture: Record<string, number>
  /**
   * Ingrandisce o rimpicciolisce la figura di un set rispetto alle altre (`zoom: Tabellone = 50%`);
   * 1 = in proporzione
   */
  zoom: Record<string, number>
  /** Quali facce mostrare di un set, con le figure (`faces: Nome = both overlap back`) */
  faces: Record<string, FacesSpec>
  /**
   * L'ordine delle voci: una riga `order: Nome` per set, nell'ordine voluto; i set non nominati
   * seguono, nell'ordine del progetto
   */
  order: string[]
  /** Larghezza del blocco in frazione della riga (`width: 60%`); null = tutta, o metà con wrap */
  width: number | null
  /** Il blocco va su un lato e il testo che segue gli scorre accanto (`wrap: left`) */
  wrap: BlockWrap | null
  /**
   * Con le figure, il testo sotto ognuna va a capo entro la larghezza della figura
   * (`captions: wrap`); se no può allargarsi fino a 14 caratteri circa
   */
  captionsWrap: boolean
  /** La dimensione del testo delle voci rispetto al testo del documento (`text: 80%`); 1 = uguale */
  textSize: number
  /**
   * I materiali che non sono set del progetto: cubetti, meeple, matite, paraventi… (`item: 20 cube
   * #d64541 = cubetti rossi`). Nell'ordine si nominano con il loro numero, da 1 (`order: #2`)
   */
  items: ContentsItem[]
}

/**
 * I materiali pronti: le forme dei pezzi generici del tavolo, i dadi, il sacchetto, matite,
 * pennarelli, paraventi; `other` è un materiale qualsiasi, con il nome scritto e un'immagine a
 * scelta
 */
export const ITEM_KINDS = [
  'cube',
  'meeple',
  'pawn',
  'disc',
  'd6',
  'd4',
  'd8',
  'd10',
  'd12',
  'd20',
  'bag',
  'pencil',
  'marker',
  'screen',
  'other'
] as const
export type ItemKind = (typeof ITEM_KINDS)[number]

/** Un materiale che non viene da un set */
export interface ContentsItem {
  count: number
  kind: ItemKind
  /** Il testo dopo il numero; `{pezzo|pezzi}` segue il numero come per i set */
  label: string
  /**
   * I colori delle figure (#rrggbb), una figura per colore: «4 pedine rossa, gialla, verde e
   * blu». Vuoto = una figura sola, del colore di base del tipo
   */
  colors: string[]
  /** Con `other`: l'immagine di assets/ da mostrare */
  image?: string
  /** Più grande o più piccolo degli altri pezzi (`zoom=150%`); se no 1 */
  zoom?: number
}

/** Le misure vere di ogni materiale, larghezza × altezza in mm, per tenere le proporzioni */
export const ITEM_SIZE: Record<ItemKind, [number, number]> = {
  cube: [8, 8],
  meeple: [16, 16],
  pawn: [14, 22],
  disc: [15, 15],
  d4: [16, 16],
  d6: [16, 16],
  d8: [16, 16],
  d10: [16, 16],
  d12: [16, 16],
  d20: [16, 16],
  bag: [45, 50],
  pencil: [8, 88],
  marker: [14, 120],
  screen: [150, 100],
  other: [40, 40]
}

/** Il colore di base di ogni materiale */
export const ITEM_COLOR: Record<ItemKind, string> = {
  cube: '#d9a15b',
  meeple: '#d9a15b',
  pawn: '#d9a15b',
  disc: '#d9a15b',
  d4: '#f4f4f4',
  d6: '#f4f4f4',
  d8: '#f4f4f4',
  d10: '#f4f4f4',
  d12: '#f4f4f4',
  d20: '#f4f4f4',
  bag: '#8d6e4f',
  pencil: '#f2c230',
  marker: '#2f6fde',
  screen: '#6b7380',
  other: '#d9d9d9'
}

const isItemKind = (k: string): k is ItemKind => (ITEM_KINDS as readonly string[]).includes(k)

/** `item: 20 cube #d64541 = cubetti rossi`, `item: 1 other image=clessidra.png = clessidra` */
const ITEM_LINE =
  /^item\s*:\s*(\d+)\s+([a-z0-9]+)(?:\s+(#[0-9a-f]{3,8}(?:\s*,\s*#[0-9a-f]{3,8})*))?(?:\s+zoom=(\d+(?:[.,]\d+)?)\s*%)?(?:\s+image=(.+?))?\s*(?:=\s*(.*))?$/i

/** La riga del blocco di un materiale */
export function itemLine(it: ContentsItem): string {
  return (
    `item: ${Math.max(0, Math.round(it.count))} ${it.kind}` +
    (it.colors.length ? ` ${it.colors.join(',')}` : '') +
    (it.zoom && it.zoom !== 1 ? ` zoom=${Math.round(it.zoom * 100)}%` : '') +
    (it.image ? ` image=${it.image}` : '') +
    (it.label.trim() ? ` = ${it.label.trim()}` : '')
  )
}

/** Il nome con cui un materiale compare in `order:` e nelle chiavi delle voci: #1, #2… */
export const itemKey = (i: number): string => `#${i + 1}`

/**
 * Le facce di un componente nella sua figura: il fronte, il retro o entrambi, affiancati o un po'
 * sovrapposti; `top` è la faccia davanti (se sovrapposte) o a sinistra (se affiancate)
 */
export interface FacesSpec {
  show: 'front' | 'back' | 'both'
  overlap: boolean
  top: 'front' | 'back'
  /** Sovrapposte: quanto sporge la faccia dietro, in frazione della larghezza (OVERLAP_X di base) */
  offset?: number
}

/** Quanto sporge la faccia dietro, di lato (x) e in basso (y), in frazione del componente */
export function overlapOf(f: FacesSpec): { x: number; y: number } {
  const x = f.offset ?? OVERLAP_X
  return { x, y: (x * OVERLAP_Y) / OVERLAP_X }
}
export const FACES_DEFAULT: FacesSpec = { show: 'front', overlap: false, top: 'front' }

/** La riga `faces:` di un set; null se sono quelle di base */
export function facesText(f: FacesSpec): string | null {
  if (f.show === 'front') return null
  if (f.show === 'back') return 'back'
  const offset =
    f.overlap && f.offset !== undefined && f.offset !== OVERLAP_X
      ? ` ${Math.round(f.offset * 100)}%`
      : ''
  return ['both', f.overlap ? 'overlap' : 'side', f.top].join(' ') + offset
}

/** Quanto sporge la faccia dietro, in frazione del componente, quando sono sovrapposte */
export const OVERLAP_X = 0.32
export const OVERLAP_Y = 0.12
/** Lo spazio fra due facce affiancate o fra le figure di un materiale, in frazione della larghezza */
export const FACES_GAP = 0.08
export const FIGURES_GAP = 0.2

/** Lo zoom scritto in percentuale, fra 10% e 400% */
export const zoomOf = (text: string): number =>
  Math.min(4, Math.max(0.1, Number(text.replace(',', '.')) / 100 || 1))

/** `pictures: yes`: la misura la sceglie Stella */
export const PICTURES_AUTO = -1
/** Con `pictures: yes`: il lato più lungo del componente più grande, in mm */
export const PICTURE_SIZE = 70
/** Con `pictures: yes` e `scale: same`: l'altezza di ogni figura, in mm */
export const PICTURE_HEIGHT = 28
/** Sotto questa misura del lato corto, in mm, una figura non scende: non si capirebbe che cos'è */
export const PICTURE_MIN = 5
/** Per i materiali sottili (matite, pennarelli) basta che il lato lungo arrivi qui, in mm */
export const ITEM_MIN = 14

/** Le opzioni scritte nel blocco; le righe non capite in bad */
export function parseContents(body: string[]): { options: ContentsOptions; bad: string[] } {
  const options: ContentsOptions = {
    hide: [],
    labels: {},
    sizes: false,
    pictures: 0,
    same: false,
    picture: {},
    order: [],
    width: null,
    wrap: null,
    captionsWrap: false,
    textSize: 1,
    items: [],
    faces: {},
    zoom: {}
  }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    if (/^item\s*:/i.test(line)) {
      const m = ITEM_LINE.exec(line)
      const kind = m?.[2].toLowerCase() ?? ''
      if (!m || !isItemKind(kind)) bad.push(line)
      else
        options.items.push({
          count: Number(m[1]),
          kind,
          label: (m[6] ?? '').trim(),
          colors: m[3] ? m[3].toLowerCase().split(/\s*,\s*/) : [],
          ...(m[4] && zoomOf(m[4]) !== 1 ? { zoom: zoomOf(m[4]) } : {}),
          ...(m[5] ? { image: m[5].trim() } : {})
        })
      continue
    }
    const sizes = /^sizes\s*:\s*(yes|no|true|false|sì|si)\s*$/i.exec(line)
    const hide = /^hide\s*:\s*(.+)$/i.exec(line)
    const pictures =
      /^pictures\s*:\s*(yes|no|true|false|sì|si|\d+(?:[.,]\d+)?)\s*(?:mm)?\s*$/i.exec(line)
    const scale = /^scale\s*:\s*(same|real)\s*$/i.exec(line)
    const captions = /^captions\s*:\s*(wrap|free)\s*$/i.exec(line)
    if (captions) {
      options.captionsWrap = captions[1].toLowerCase() === 'wrap'
      continue
    }
    const textSize = /^text\s*:\s*(\d+(?:[.,]\d+)?)\s*%\s*$/i.exec(line)
    if (textSize) {
      options.textSize = Math.min(
        3,
        Math.max(0.3, Number(textSize[1].replace(',', '.')) / 100 || 1)
      )
      continue
    }
    const zoom = /^zoom\s*:\s*(.+?)\s*=\s*(\d+(?:[.,]\d+)?)\s*%\s*$/i.exec(line)
    if (zoom) {
      if (zoomOf(zoom[2]) !== 1) options.zoom[zoom[1].trim()] = zoomOf(zoom[2])
      continue
    }
    const faces =
      /^faces\s*:\s*(.+?)\s*=\s*(front|back|both)(?:\s+(side|overlap))?(?:\s+(front|back))?(?:\s+(\d+(?:[.,]\d+)?)\s*%)?\s*$/i.exec(
        line
      )
    if (faces) {
      const show = faces[2].toLowerCase() as FacesSpec['show']
      options.faces[faces[1].trim()] = {
        show,
        overlap: show === 'both' && faces[3]?.toLowerCase() === 'overlap',
        top: show === 'both' && faces[4]?.toLowerCase() === 'back' ? 'back' : 'front',
        ...(show === 'both' && faces[3]?.toLowerCase() === 'overlap' && faces[5]
          ? {
              offset: Math.min(
                0.95,
                Math.max(0.03, Number(faces[5].replace(',', '.')) / 100 || OVERLAP_X)
              )
            }
          : {})
      }
      continue
    }
    const picture = /^picture\s*:\s*(.+?)\s*=\s*(\d+)\s*$/i.exec(line)
    const label = /^([^=]+?)\s*=\s*(.+)$/.exec(line)
    const order = /^order\s*:\s*(.+)$/i.exec(line)
    const wrap = blockWrapLine(line)
    const size = /^width\b/i.test(line) ? blockSizeLine(line) : null
    if (wrap) {
      if ('bad' in wrap) bad.push(line)
      else options.wrap = wrap.wrap
    } else if (size) {
      if (size.value === null) bad.push(line)
      else options.width = size.value
    } else if (order) {
      if (!options.order.includes(order[1].trim())) options.order.push(order[1].trim())
    } else if (sizes) options.sizes = !/^(no|false)$/i.test(sizes[1])
    else if (pictures) {
      const n = Number(pictures[1].replace(',', '.'))
      options.pictures = /^(no|false)$/i.test(pictures[1])
        ? 0
        : Number.isFinite(n)
          ? Math.min(180, Math.max(8, n))
          : PICTURES_AUTO
    } else if (scale) options.same = scale[1].toLowerCase() === 'same'
    else if (picture && Number(picture[2]) > 0)
      options.picture[picture[1].trim()] = Number(picture[2])
    else if (hide) options.hide.push(hide[1].trim())
    else if (label) options.labels[label[1].trim()] = label[2].trim()
    else bad.push(line)
  }
  return { options, bad }
}

/** Il blocco con le opzioni date; quelle di base non si scrivono */
export function contentsBlock(o?: Partial<ContentsOptions>): string {
  const lines = ['```' + CONTENTS_FENCE]
  if (o?.sizes) lines.push('sizes: yes')
  if (o?.pictures) lines.push(`pictures: ${o.pictures === PICTURES_AUTO ? 'yes' : o.pictures}`)
  if (o?.pictures && o.same) lines.push('scale: same')
  if (o?.pictures && o.captionsWrap) lines.push('captions: wrap')
  if (o?.textSize && o.textSize !== 1) lines.push(`text: ${Math.round(o.textSize * 100)}%`)
  for (const [set, row] of Object.entries(o?.picture ?? {})) lines.push(`picture: ${set} = ${row}`)
  for (const [set, f] of Object.entries(o?.faces ?? {})) {
    const text = facesText(f)
    if (text) lines.push(`faces: ${set} = ${text}`)
  }
  for (const [set, z] of Object.entries(o?.zoom ?? {}))
    if (z !== 1) lines.push(`zoom: ${set} = ${Math.round(z * 100)}%`)
  for (const name of o?.order ?? []) lines.push(`order: ${name}`)
  for (const h of o?.hide ?? []) lines.push(`hide: ${h}`)
  for (const [set, text] of Object.entries(o?.labels ?? {})) lines.push(`${set} = ${text}`)
  for (const it of o?.items ?? []) lines.push(itemLine(it))
  lines.push(...blockSizeLines({ width: o?.width }), ...blockWrapLines({ wrap: o?.wrap }))
  lines.push('```')
  return lines.join('\n')
}

/** Una voce dell'elenco: quanti pezzi e di che cosa */
export interface ContentsEntry {
  set: string
  count: number
  /** Il testo dopo il numero */
  label: string
  /** Larghezza × altezza in mm, se chieste */
  size?: string
  /** Che cos'è: carta, segnalino, tabellone… */
  kind: ComponentKind
  /**
   * Il componente da mostrare con la voce: la riga (da 1), la larghezza e l'altezza di una faccia
   * (o di una figura del materiale) in mm, e le facce da mostrare
   */
  picture?: { row: number; width: number; height?: number; faces?: FacesSpec }
  /** La voce è un materiale del blocco, non un set: `set` è allora #1, #2… */
  item?: ContentsItem
}

const mm = (n: number): string => String(Math.round(n * 10) / 10)

/**
 * Le voci del contenuto della scatola: un set per riga, con la somma delle sue copie. Un set di
 * facce di dado conta i dadi (sei righe di un d6 fanno un dado). I documenti a pagine, i set senza
 * dati o senza template e quelli con zero copie restano fuori.
 */
export function boxContents(
  sets: LoadedSet[],
  templates: Template[],
  o: ContentsOptions
): ContentsEntry[] {
  const out: ContentsEntry[] = []
  /** Le misure dei componenti con la figura, voce per voce */
  const shapes: { width: number; height: number }[] = []
  // l'ordine scelto, poi gli altri com'è nel progetto, e per ultimi i materiali del blocco
  const items = o.items ?? []
  const place = (name: string): number => {
    const k = o.order.indexOf(name)
    return k < 0 ? o.order.length : k
  }
  const sorted = [
    ...sets.map((s) => ({ name: s.name, s, item: undefined })),
    ...items.map((item, i) => ({ name: itemKey(i), s: undefined, item }))
  ]
    .map((x, i) => ({ ...x, i }))
    .sort((a, b) => place(a.name) - place(b.name) || a.i - b.i)
  for (const { name, s, item } of sorted) {
    if (item) {
      if (item.count <= 0) continue
      const [w, h] = ITEM_SIZE[item.kind]
      out.push({
        set: name,
        count: item.count,
        label: item.label || item.kind,
        kind: 'token',
        item,
        ...(o.pictures ? { picture: { row: 0, width: 0 } } : {})
      })
      shapes.push({ width: w, height: h })
      continue
    }
    if (!s) continue
    const tpl = templates.find((t) => t.name === s.template)
    if (!s.data || !tpl || isPageSet(s, templates) || o.hide.includes(s.name)) continue
    const copies = copiesColumn(s)
    let count = s.data.rows.reduce(
      (n, row) => n + Math.max(0, rowToCard(s.data!.headers, row, copies).amount),
      0
    )
    const die = dieOf(tpl)
    if (die) count = Math.ceil(count / DIE_ROWS[die])
    if (count <= 0) continue
    out.push({
      set: s.name,
      count,
      label: o.labels[s.name] ?? s.name,
      kind: kindOf(tpl),
      ...(o.sizes && !die ? { size: `${mm(tpl.width)} × ${mm(tpl.height)} mm` } : {}),
      ...(o.pictures && tpl.height > 0
        ? {
            picture: {
              // una riga che non c'è più non lascia la voce senza figura: vale l'ultima che c'è
              row: Math.min(Math.max(1, o.picture[s.name] ?? 1), s.data.rows.length),
              width: 0,
              // il retro si mostra solo se il template ne ha uno
              ...(o.faces?.[s.name] && tpl.back?.length ? { faces: o.faces[s.name] } : {})
            }
          }
        : {})
    })
    shapes.push({ width: tpl.width, height: tpl.height })
  }
  if (o.pictures) {
    // in proporzione: una scala sola per tutti, decisa dal componente più grande; i pezzi che
    // verrebbero troppo piccoli per capirli si fermano a PICTURE_MIN
    // lo zoom di una voce cambia solo lei: la scala degli altri resta quella del pezzo più grande
    const zoomOfEntry = (e: ContentsEntry): number => (e.item ? e.item.zoom : o.zoom?.[e.set]) ?? 1
    const biggest = Math.max(1, ...shapes.map((x) => Math.max(x.width, x.height)))
    const size =
      o.pictures === PICTURES_AUTO ? (o.same ? PICTURE_HEIGHT : PICTURE_SIZE) : o.pictures
    out.forEach((e, i) => {
      const x = shapes[i]
      if (!e.picture || x.height <= 0) return
      const short = Math.max(0.1, Math.min(x.width, x.height))
      // una matita o un pennarello sono sottili: se il lato corto dovesse arrivare a PICTURE_MIN
      // diventerebbero più grandi delle carte; per i materiali basta che il lato lungo arrivi a
      // ITEM_MIN
      const least = e.item
        ? Math.min(PICTURE_MIN / short, ITEM_MIN / Math.max(x.width, x.height))
        : PICTURE_MIN / short
      const k = (o.same ? size / x.height : Math.max(size / biggest, least)) * zoomOfEntry(e)
      e.picture.width = Math.round(x.width * k * 10) / 10
      e.picture.height = Math.round(x.height * k * 10) / 10
    })
  }
  return out
}

/**
 * Il testo di una voce: «10 Esemplari» o «10 Esemplari (63 × 88 mm)». Nel testo scelto per un set
 * `{carta|carte}` diventa la prima parola con un pezzo solo e la seconda con più pezzi
 */
export const contentsText = (e: ContentsEntry): string => {
  const label = e.label.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, one: string, many: string) =>
    e.count === 1 ? one : many
  )
  return `${e.count} ${label}${e.size ? ` (${e.size})` : ''}`
}

/** I nomi scritti nel blocco che non sono set del progetto */
export function contentsUnknown(sets: LoadedSet[], o: ContentsOptions): string[] {
  const names = new Set([...sets.map((s) => s.name), ...(o.items ?? []).map((_, i) => itemKey(i))])
  return [
    ...new Set([
      ...o.hide,
      ...o.order,
      ...Object.keys(o.labels),
      ...Object.keys(o.picture),
      ...Object.keys(o.faces ?? {}),
      ...Object.keys(o.zoom ?? {})
    ])
  ].filter((n) => !names.has(n))
}

/** La larghezza di tutta la figura di una voce, in mm: le due facce o le figure del materiale */
export function tileWidth(e: ContentsEntry): number {
  const p = e.picture
  if (!p) return 0
  if (e.item) {
    const n = Math.max(1, e.item.colors.length)
    return p.width * (n + (n - 1) * FIGURES_GAP)
  }
  if (p.faces?.show !== 'both') return p.width
  return p.width * (p.faces.overlap ? 1 + overlapOf(p.faces).x : 2 + FACES_GAP)
}
