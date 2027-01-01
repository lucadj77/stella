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
