import { walkLayers } from './normalize'
import type { Layer, Template, TextLayer } from './template'
import { wrapObstacles, type WrapObstacle } from './textWrap'

// Testo che continua da una pagina all'altra nei documenti avanzati.
//
// Un livello testo con le funzioni avanzate e «Continua nella pagina dopo» (TextLayer.flow) passa
// quello che non entra nel riquadro alle pagine che seguono, se lì la sua cella è vuota. La pagina
// con il testo apre il filo; ogni pagina dopo con la cella vuota ne mostra il pezzo successivo.
// Qui si decide solo quale testo e quale pezzo tocca a ogni pagina: dove cade il taglio lo
// decide il browser, che impagina il testo in colonne alte quanto il riquadro (DocTextLayer).

/** Il filo di testo di una pagina: il testo intero, il pezzo di questa pagina, se è l'ultima */
export interface FlowPiece {
  /** Il testo della pagina che apre il filo */
  text: string
  /** Pagina (riga, da 0) che apre il filo */
  start: number
  /** Quale pezzo tocca a questa pagina: 0 alla pagina che apre il filo */
  column: number
  /** Nessuna pagina dopo prende il seguito: quello che non entra va segnalato qui */
  last: boolean
}

const filled = (cell: string | undefined): boolean => !!cell && cell.trim() !== ''

/**
 * Il pezzo del filo che tocca alla riga `row` (da 0) per il livello `layer`, o null se la riga
 * non fa parte di un filo: la colonna del livello non c'è, oppure la cella è vuota e nessuna
 * pagina prima ha un testo da continuare.
 */
export function flowPiece(
  sheet: { headers: string[]; rows: string[][] },
  layer: string,
  row: number,
  language?: string
): FlowPiece | null {
  const c = sheet.headers.indexOf(layer)
  if (c < 0 || row < 0 || row >= sheet.rows.length) return null
  let start = row
  while (start >= 0 && !filled(sheet.rows[start]?.[c])) start--
  if (start < 0) return null
  const next = sheet.rows[row + 1]
  return {
    text: flowText(sheet, layer, start, language),
    start,
    column: row - start,
    last: !next || filled(next[c])
  }
}

/**
 * Il testo che apre il filo alla riga `start`, nella lingua `language` se ha la sua colonna
 * (testo@en) piena, altrimenti quello della lingua principale. Quali pagine continuano il filo lo
 * decide sempre la colonna principale, così le pagine sono le stesse in ogni lingua.
 */
export function flowText(
  sheet: { headers: string[]; rows: string[][] },
  field: string,
  start: number,
  language?: string
): string {
  const row = sheet.rows[start]
  const local = language ? sheet.headers.indexOf(`${field}@${language}`) : -1
  if (local >= 0 && filled(row?.[local])) return row[local]
  return row?.[sheet.headers.indexOf(field)] ?? ''
}

/** Quante pagine dopo `row` continuano il suo filo (righe successive con la cella vuota) */
export function flowFollowers(
  sheet: { headers: string[]; rows: string[][] },
  layer: string,
  row: number
): number {
  const c = sheet.headers.indexOf(layer)
  if (c < 0) return 0
  let n = 0
  for (let r = row + 1; r < sheet.rows.length && !filled(sheet.rows[r]?.[c]); r++) n++
  return n
}

/**
 * Aggiunge `n` pagine in fondo al filo che parte dalla riga `start`, con la cella del testo vuota
 * (così continuano il filo) e la stessa variante dell'ultima pagina (colonna `template`). Torna il
 * foglio nuovo e la riga della prima pagina aggiunta.
 */
export function addFlowPages<S extends { headers: string[]; rows: string[][] }>(
  sheet: S,
  field: string,
  start: number,
  n: number
): { sheet: S; at: number } {
  const last = start + flowFollowers(sheet, field, start)
  const at = last + 1
  const t = sheet.headers.indexOf('template')
  const variant = t >= 0 ? (sheet.rows[last]?.[t] ?? '') : ''
  const added = Array.from({ length: Math.max(0, n) }, () =>
    sheet.headers.map((_, i) => (i === t ? variant : ''))
  )
  const rows = [...sheet.rows]
  rows.splice(at, 0, ...added)
  return { sheet: { ...sheet, rows }, at }
}

/**
 * I fili di testo con dei titoli nell'indice, con il livello che li disegna: chi disegna l'indice
 * li impagina di nascosto per sapere su quale pagina cade ogni titolo. Vuoto se non ce ne sono.
 */
export function flowsOf(
  entries: { chain?: string }[],
  template: Pick<Template, 'front'>,
  sheet: { headers: string[]; rows: string[][] },
  templateOf: (row: number) => Pick<Template, 'front'> = () => template,
  language?: string
): { flows?: { chain: string; layer: TextLayer }[] } {
  const chains = [...new Set(entries.map((e) => e.chain).filter((c): c is string => !!c))]
  if (!chains.length) return {}
  const flows: { chain: string; layer: TextLayer }[] = []
  for (const chain of chains) {
    const cut = chain.lastIndexOf(':')
    const field = chain.slice(0, cut)
    const start = Number(chain.slice(cut + 1))
    const layer = walkLayers(template.front).find(
      (l): l is TextLayer => l.type === 'text' && !!l.blocks && !!l.flow && l.name === field
    )
    const text = flowText(sheet, field, start, language)
    if (!layer || !text) continue
    const slots = flowSlots(sheet, field, start, templateOf)
    const piece = {
      column: 0,
      last: slots.rows.length <= 1,
      start,
      field,
      rows: slots.rows,
      ...(sameBoxes(slots.boxes) ? {} : { boxes: slots.boxes })
    }
    flows.push({ chain, layer: { ...layer, x: 0, y: 0, text, flowPiece: piece } })
  }
  return flows.length ? { flows } : {}
}

/** Spazio del testo (senza i margini interni) di una pagina del filo, in mm */
export interface FlowBox {
  w: number
  h: number
  /** I livelli sopra il testo che il testo evita in quella pagina */
  wrap?: WrapObstacle[]
}

/** Il livello che continua il testo della colonna `field` in un template, se c'è */
function flowLayer(t: Pick<Template, 'front'>, field: string): TextLayer | undefined {
  return walkLayers(t.front).find(
    (l): l is TextLayer => l.type === 'text' && !!l.blocks && !!l.flow && l.name === field
  )
}

function boxOf(l: TextLayer): FlowBox {
  const [top, right, bottom, left] = l.paddingSides ?? [l.padding, l.padding, l.padding, l.padding]
  return { w: Math.max(1, l.w - left - right), h: Math.max(1, l.h - top - bottom) }
}

/**
 * Le pagine che prendono davvero un pezzo del filo che parte da `start`: quelle dopo con la cella
 * vuota il cui template (la variante della riga) ha il livello che continua. Una pagina con
 * un'altra variante, per esempio un'illustrazione a tutta pagina, non ne prende e il testo salta
 * alla pagina dopo. Per ogni pezzo: la riga (dopo `start`) e lo spazio del testo, che può
 * cambiare da una variante all'altra.
 */
export function flowSlots(
  sheet: { headers: string[]; rows: string[][] },
  field: string,
  start: number,
  templateOf: (row: number) => Pick<Template, 'front'>
): { rows: number[]; boxes: FlowBox[] } {
  const rows: number[] = []
  const boxes: FlowBox[] = []
  const n = flowFollowers(sheet, field, start)
  for (let r = start; r <= start + n; r++) {
    const t = templateOf(r)
    const l = flowLayer(t, field)
    if (!l) continue
    rows.push(r - start)
    const wrap = pageObstacles(t, l, sheet, r)
    boxes.push({ ...boxOf(l), ...(wrap.length ? { wrap } : {}) })
  }
  return { rows, boxes }
}

/**
 * I livelli che il testo evita in una pagina del filo, dal template della pagina: le immagini
 * prendono il nome dalla cella della riga, e senza immagine non tolgono spazio
 */
function pageObstacles(
  t: Pick<Template, 'front'>,
  text: TextLayer,
  sheet: { headers: string[]; rows: string[][] },
  row: number
): WrapObstacle[] {
  const top = t.front
  if (!top.some((l) => l.textAround)) return []
  const layers = top.map((l): Layer => {
    if (l.type !== 'image' || !l.textAround) return l
    const c = sheet.headers.indexOf(l.name)
    const src = c >= 0 ? (sheet.rows[row]?.[c] ?? '').trim() || l.src : l.src
    return { ...l, src, visible: l.visible && !!src.trim() }
  })
  return wrapObstacles(layers, layers[top.indexOf(text)] as TextLayer)
}

/** Gli spazi del testo sono tutti uguali: il testo si divide in colonne, anche a metà paragrafo */
export function sameBoxes(boxes: FlowBox[]): boolean {
  if (boxes.some((b) => b.wrap?.length)) return false
  return boxes.every((b) => Math.abs(b.w - boxes[0].w) < 0.01 && Math.abs(b.h - boxes[0].h) < 0.01)
}

/**
 * Dove comincia il pezzo di ogni pagina quando gli spazi cambiano da una pagina all'altra: i
 * blocchi (paragrafi, titoli, riquadri…) passano interi alla pagina dopo. `tops` e `bottoms` danno,
 * per ogni larghezza diversa, dove comincia e finisce ogni blocco impaginato a quella larghezza;
 * `width` dice quale larghezza usa ogni pagina. Torna il primo blocco di ogni pagina e quante
 * pagine (dello spazio dell'ultima) mancano per farci stare tutto.
 */
export function blockSplits(
  heights: number[],
  width: number[],
  tops: number[][],
  bottoms: number[][],
  /** Blocchi che non restano soli in fondo a una pagina (i titoli): passano con quello dopo */
  keep: boolean[] = []
): { starts: number[]; more: number } {
  const count = tops[0]?.length ?? 0
  const starts: number[] = []
  let b = 0
  const take = (w: number, h: number, from: number): number => {
    const top = tops[w][from]
    let j = from + 1 // almeno un blocco per pagina, anche se non ci sta
    while (j < count && bottoms[w][j] - top <= h + 1) j++
    while (j < count && j - 1 > from && keep[j - 1]) j--
    return j
  }
  for (let k = 0; k < heights.length; k++) {
    starts.push(Math.min(b, count))
    if (b < count) b = take(width[k], heights[k], b)
  }
  let more = 0
  const lastW = width[width.length - 1] ?? 0
  const lastH = heights[heights.length - 1] ?? 0
  while (b < count && more < 999) {
    b = take(lastW, lastH, b)
    more++
  }
  return { starts, more }
}
