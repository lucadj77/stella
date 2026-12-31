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
   * L'ordine delle voci: una riga `order: Nome` per set, nell'ordine voluto; i set non nominati
   * seguono, nell'ordine del progetto
   */
  order: string[]
  /** Larghezza del blocco in frazione della riga (`width: 60%`); null = tutta, o metà con wrap */
  width: number | null
  /** Il blocco va su un lato e il testo che segue gli scorre accanto (`wrap: left`) */
  wrap: BlockWrap | null
}

/** `pictures: yes`: la misura la sceglie Stella */
export const PICTURES_AUTO = -1
/** Con `pictures: yes`: il lato più lungo del componente più grande, in mm */
export const PICTURE_SIZE = 70
/** Con `pictures: yes` e `scale: same`: l'altezza di ogni figura, in mm */
export const PICTURE_HEIGHT = 28
/** Sotto questa misura del lato corto, in mm, una figura non scende: non si capirebbe che cos'è */
export const PICTURE_MIN = 5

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
    wrap: null
  }
  const bad: string[] = []
  for (const raw of body) {
    const line = raw.trim()
    if (!line) continue
    const sizes = /^sizes\s*:\s*(yes|no|true|false|sì|si)\s*$/i.exec(line)
    const hide = /^hide\s*:\s*(.+)$/i.exec(line)
    const pictures =
      /^pictures\s*:\s*(yes|no|true|false|sì|si|\d+(?:[.,]\d+)?)\s*(?:mm)?\s*$/i.exec(line)
    const scale = /^scale\s*:\s*(same|real)\s*$/i.exec(line)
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
  for (const [set, row] of Object.entries(o?.picture ?? {})) lines.push(`picture: ${set} = ${row}`)
  for (const name of o?.order ?? []) lines.push(`order: ${name}`)
  for (const h of o?.hide ?? []) lines.push(`hide: ${h}`)
  for (const [set, text] of Object.entries(o?.labels ?? {})) lines.push(`${set} = ${text}`)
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
  /** Il componente da mostrare con la voce: la riga (da 1) e la larghezza della figura in mm */
  picture?: { row: number; width: number }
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
  // l'ordine scelto, poi gli altri com'è nel progetto
  const place = (s: LoadedSet): number => {
    const k = o.order.indexOf(s.name)
    return k < 0 ? o.order.length : k
  }
  const sorted = sets
    .map((s, i) => ({ s, i }))
    .sort((a, b) => place(a.s) - place(b.s) || a.i - b.i)
    .map((x) => x.s)
  for (const s of sorted) {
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
              width: 0
            }
          }
        : {})
    })
    shapes.push({ width: tpl.width, height: tpl.height })
  }
  if (o.pictures) {
    // in proporzione: una scala sola per tutti, decisa dal componente più grande; i pezzi che
    // verrebbero troppo piccoli per capirli si fermano a PICTURE_MIN
    const biggest = Math.max(1, ...shapes.map((x) => Math.max(x.width, x.height)))
    const size =
      o.pictures === PICTURES_AUTO ? (o.same ? PICTURE_HEIGHT : PICTURE_SIZE) : o.pictures
    out.forEach((e, i) => {
      const x = shapes[i]
      if (!e.picture || x.height <= 0) return
      const k = o.same
        ? size / x.height
        : Math.max(size / biggest, PICTURE_MIN / Math.max(0.1, Math.min(x.width, x.height)))
      e.picture.width = Math.round(x.width * k * 10) / 10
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
  const names = new Set(sets.map((s) => s.name))
  return [
    ...new Set([...o.hide, ...o.order, ...Object.keys(o.labels), ...Object.keys(o.picture)])
  ].filter((n) => !names.has(n))
}
