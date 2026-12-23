import { walkLayers } from './normalize'
import type { Template, TextLayer } from './template'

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
  row: number
): FlowPiece | null {
  const c = sheet.headers.indexOf(layer)
  if (c < 0 || row < 0 || row >= sheet.rows.length) return null
  let start = row
  while (start >= 0 && !filled(sheet.rows[start]?.[c])) start--
  if (start < 0) return null
  const next = sheet.rows[row + 1]
  return {
    text: sheet.rows[start][c],
    start,
    column: row - start,
    last: !next || filled(next[c])
  }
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
  sheet: { headers: string[]; rows: string[][] }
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
    const text = sheet.rows[start]?.[sheet.headers.indexOf(field)]
    if (!layer || !text) continue
    flows.push({
      chain,
      layer: { ...layer, x: 0, y: 0, text, flowPiece: { column: 0, last: false, start, field } }
    })
  }
  return flows.length ? { flows } : {}
}
