import { useSyncExternalStore } from 'react'
import type { PageEntry } from '../../../shared/model/pageIndex'

// Testo che continua (TextLayer.flow): su quale pagina del filo cade ogni titolo lo sa solo il
// disegno, che impagina il testo in colonne. Ogni pagina del filo disegna tutto il testo, quindi
// la misura la può fare una qualsiasi; indice e rimandi delle altre pagine la leggono da qui.

/** Filo (`colonna:riga` della pagina che lo apre) → testo del titolo → pagine dopo l'inizio */
const headings = new Map<string, Map<string, number>>()
let version = 0
const listeners = new Set<() => void>()

/** Salva dove cadono i titoli di un filo; avvisa i disegni solo se qualcosa è cambiato */
export function setFlowHeadings(chain: string, at: Map<string, number>): void {
  const old = headings.get(chain)
  if (old && old.size === at.size && [...at].every(([k, v]) => old.get(k) === v)) return
  headings.set(chain, at)
  version++
  listeners.forEach((l) => l())
}

/** Filo → primo blocco di ogni pagina, quando le pagine hanno spazi diversi */
const splits = new Map<string, number[]>()

/** Salva dove comincia il pezzo di ogni pagina di un filo diviso a blocchi interi */
export function setFlowSplits(chain: string, starts: number[]): void {
  if (splits.get(chain)?.join() === starts.join()) return
  splits.set(chain, starts)
  version++
  listeners.forEach((l) => l())
}

/** Il primo blocco di ogni pagina di un filo diviso a blocchi interi, se si sa */
export function flowSplits(chain: string): number[] | undefined {
  return splits.get(chain)
}

/** Dove comincia il pezzo di ogni pagina e quante pagine mancano: la misura di un filo */
export interface FlowMeasure {
  starts: number[]
  more: number
}

// Pagine con spazi diversi: il testo intero si impagina di nascosto per sapere dove tagliarlo.
// Lo fa un disegno solo per filo (il primo che arriva); gli altri, cioè le altre pagine della
// griglia, l'anteprima e le miniature, leggono qui il risultato invece di rifarlo ognuno.
const measurers = new Map<string, string>()
const measures = new Map<string, FlowMeasure>()

/** Chiede di misurare il filo: sì se nessun altro disegno lo sta già facendo */
export function claimFlowMeasure(key: string, id: string): boolean {
  const owner = measurers.get(key)
  if (owner) return owner === id
  measurers.set(key, id)
  version++
  listeners.forEach((l) => l())
  return true
}

/** Questo disegno è quello che misura il filo */
export function isFlowMeasurer(key: string, id: string): boolean {
  return measurers.get(key) === id
}

/** Il disegno che misurava se ne va: la misura passa a un altro */
export function releaseFlowMeasure(key: string, id: string): void {
  if (measurers.get(key) !== id) return
  measurers.delete(key)
  measures.delete(key)
  version++
  listeners.forEach((l) => l())
}

export function setFlowMeasure(key: string, m: FlowMeasure): void {
  const old = measures.get(key)
  if (old && old.more === m.more && old.starts.join() === m.starts.join()) return
  measures.set(key, m)
  version++
  listeners.forEach((l) => l())
}

export function flowMeasure(key: string): FlowMeasure | undefined {
  return measures.get(key)
}

/** Numero che cambia quando cambia una misura: per ricalcolare indice e rimandi */
export function useFlowVersion(): number {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => version
  )
}

/** Le voci dell'indice con la pagina vera dei titoli dei testi che continuano */
export function withFlowPages<E extends Pick<PageEntry, 'page' | 'text' | 'chain'>>(
  entries: E[]
): E[] {
  if (!entries.some((e) => e.chain)) return entries
  return entries.map((e) => {
    const shift = e.chain ? headings.get(e.chain)?.get(e.text) : undefined
    return shift ? { ...e, page: e.page + shift } : e
  })
}
