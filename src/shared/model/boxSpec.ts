// Le scelte di una scatola, come si salvano: quali set, che tipo, le misure in più, che cosa sta
// sui lati e come sono scritte le scritte. Da qui la finestra ricostruisce tutto.
import type { BoxKind } from './boxNets'
import { DEFAULT_CARD_THICK, DEFAULT_SLACK, type BoxSheet } from './tuckBox'
import type { BoxText } from './tuckBoxFaces'

/** Che cosa sta sul davanti o sul dietro */
export type FaceChoice =
  | { kind: 'title' }
  | { kind: 'none' }
  | { kind: 'card'; set: string; row: number; side: 'front' | 'back' }
  | { kind: 'image'; src: string }

/** Che cosa sta su un lato: dove manca una voce vale la scelta di partenza di quel lato */
export interface SideSpec {
  /** La figura: un componente, un'immagine o niente */
  picture?: FaceChoice
  /** La figura riempie tutto il suo spazio, tagliando quello che avanza */
  fill?: boolean
  /** Il lato girato rispetto a come si legge di solito: 90, 180, 270 gradi */
  turn?: number
  title?: string
  subtitle?: string
  /** Le scritte stanno sopra la figura ('above', di partenza) oppure sulla figura ('over') */
  place?: 'above' | 'over'
}

/** Come stanno le carte: tutte in una pila, una pila per set, o in N pile uguali, affiancate */
export type BoxArrange = 'stack' | 'sets' | 'piles'

/**
 * La carta «larga» e il numero di carte per la profondità, da come le carte stanno nella
 * scatola. Affiancate, le pile si mettono una accanto all'altra sulla larghezza.
 */
export function boxContent(
  sets: { w: number; h: number; n: number }[],
  arrange: BoxArrange,
  piles: number,
  count: number | null
): { cardW: number; cardH: number; count: number; piles: number } {
  const w = Math.max(0, ...sets.map((s) => s.w))
  const h = Math.max(0, ...sets.map((s) => s.h))
  const all = count ?? (sets.reduce((sum, s) => sum + s.n, 0) || 1)
  if (arrange === 'sets' && sets.length > 1)
    return {
      cardW: sets.reduce((sum, s) => sum + s.w, 0),
      cardH: h,
      count: Math.max(1, ...sets.map((s) => s.n)),
      piles: sets.length
    }
  if (arrange === 'piles' && piles > 1) {
    const k = Math.max(2, Math.round(piles))
    return { cardW: w * k, cardH: h, count: Math.ceil(all / k), piles: k }
  }
  return { cardW: w, cardH: h, count: all, piles: 1 }
}

export type TextFormat = Omit<BoxText, 'text' | 'color'>
export const PLAIN_FORMAT: TextFormat = { font: '', size: 0, bold: true, italic: false }

export interface BoxSpec {
  kind: BoxKind
  /** I set dentro la scatola */
  sets: string[]
  /** Quante carte; null = tutte quelle dei set */
  count: number | null
  cardThick: number
  /** Gioco in più su larghezza, altezza e profondità, in mm */
  slackW: number
  slackH: number
  slackD: number
  /** Altezza della fascetta in mm; null = quella proposta */
  band: number | null
  sheet: BoxSheet
  color: string
  ink: string
  /** null = il nome del progetto, e per la scritta il numero delle carte */
  title: string | null
  note: string | null
  titleFormat: TextFormat
  noteFormat: TextFormat
  /** null = la scelta di partenza per quel tipo di scatola */
  front: FaceChoice | null
  back: FaceChoice | null
  fill: { front: boolean; back: boolean }
  folds: boolean
  /** Le scelte lato per lato, per il nome del lato (`front`, `lid.center`, `band.left`…) */
  sides?: Record<string, SideSpec>
  arrange?: BoxArrange
  /** Quante pile affiancate, con `arrange: 'piles'` */
  piles?: number
}

export function newBoxSpec(sets: string[]): BoxSpec {
  return {
    kind: 'tuck',
    sets,
    count: null,
    cardThick: DEFAULT_CARD_THICK,
    slackW: DEFAULT_SLACK,
    slackH: DEFAULT_SLACK,
    slackD: DEFAULT_SLACK,
    band: null,
    sheet: 'a4',
    color: '#ffffff',
    ink: '#1a1a1a',
    title: null,
    note: null,
    titleFormat: PLAIN_FORMAT,
    noteFormat: PLAIN_FORMAT,
    front: null,
    back: null,
    fill: { front: false, back: false },
    folds: true
  }
}
