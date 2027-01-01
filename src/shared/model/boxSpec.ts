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
  /** Carattere, corpo, grassetto e corsivo delle scritte di questo lato: senza, quelli della scatola */
  titleFormat?: TextFormat
  subtitleFormat?: TextFormat
  /**
   * La figura si stende anche su altri lati dello stesso pezzo (i loro nomi), o su tutto il
   * pezzo, linguette comprese ('all'): le figure e le scritte degli altri lati le stanno sopra
   */
  spread?: 'all' | string[]
  /** La sola figura girata dentro il lato, senza girare le scritte: 90, 180, 270 gradi */
  spin?: number
  /** La figura spostata, in millimetri, per chi la legge dritta */
  dx?: number
  dy?: number
}

/** Un'immagine di sfondo: su tutto il pezzo, linguette comprese, o sui lati scelti presi insieme */
export interface BoxBackgroundSpec {
  src: string
  over: 'all' | string[]
  turn?: number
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

/** Il colore e il contorno sono della singola scritta: senza colore vale quello della scatola */
export type TextFormat = Omit<BoxText, 'text' | 'color'> & { color?: string }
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
  background?: BoxBackgroundSpec
  /**
   * Il template con la grafica della scatola, disegnata nell'editor dei template. Con questo le
   * scelte lato per lato qui sopra non contano più: sono servite a creare i primi livelli
   */
  art?: string
  /** I regolamenti nella scatola (documenti avanzati o semplici), piegati zero, una o due volte */
  books?: BookSpec[]
  /** I set che entrano piegati (una plancia, un foglio): il nome del set e quante pieghe a metà */
  setFolds?: Record<string, 1 | 2>
  /** Lo spessore di un foglio dei regolamenti, in millimetri (di base 0,1) */
  paper?: number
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

/** Un regolamento nella scatola: il nome del documento e quante volte è piegato a metà */
export interface BookSpec {
  name: string
  fold: 0 | 1 | 2
  /** Di un documento semplice, quante pagine ha: senza, si stima dal testo */
  pages?: number
}

/**
 * Un pezzo piegato a metà `fold` volte sul lato più lungo, senza cambiare come è girato: la sua
 * misura e quanti strati fa.
 */
export function foldedPiece(
  w: number,
  h: number,
  fold: number
): { w: number; h: number; layers: number } {
  let layers = 1
  for (let i = 0; i < fold; i++) {
    if (h >= w) h = h / 2
    else w = w / 2
    layers *= 2
  }
  const r = (n: number): number => Math.round(n * 100) / 100
  return { w: r(w), h: r(h), layers }
}

/**
 * Quante pagine fa, a occhio, un documento semplice: il testo senza la testa, su pagine di
 * `w` × `h` mm con quel margine e quel corpo, riempite per tre quarti (titoli, figure, spazi).
 */
export function simplePages(
  text: string,
  w: number,
  h: number,
  margin: number,
  size: number,
  lineHeight: number
): number {
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '')
  const PT = 0.3528
  const perChar = size * PT * 0.5 * (size * PT * lineHeight)
  const room = Math.max(1, (w - 2 * margin) * (h - 2 * margin)) * 0.75
  return Math.max(1, Math.ceil((body.length * perChar) / room))
}

export const DEFAULT_PAPER = 0.1

/**
 * Lo spazio che prende un regolamento: `pages` pagine stampate fronte e retro sono la metà di
 * fogli; ogni piega dimezza il lato più lungo e raddoppia lo spessore. Ritorna lato lungo, lato
 * corto e spessore, in millimetri.
 */
export function bookSize(
  w: number,
  h: number,
  pages: number,
  fold: number,
  paper: number
): { long: number; short: number; thick: number } {
  let long = Math.max(w, h)
  let short = Math.min(w, h)
  let layers = Math.ceil(Math.max(1, pages) / 2)
  for (let i = 0; i < fold; i++) {
    const half = long / 2
    long = Math.max(half, short)
    short = Math.min(half, short)
    layers *= 2
  }
  const r = (n: number): number => Math.round(n * 100) / 100
  return { long: r(long), short: r(short), thick: r(layers * Math.max(0.03, paper)) }
}

/**
 * La scatola con dentro anche i regolamenti: stanno sopra le carte (o accanto, se stanno in
 * piedi), girati come loro, quindi la scatola prende la misura più grande e la profondità la somma
 * dei loro spessori.
 */
export function withBooks(
  cardW: number,
  cardH: number,
  books: { long: number; short: number; thick: number }[]
): { cardW: number; cardH: number; depth: number } {
  const long = Math.max(0, ...books.map((b) => b.long))
  const short = Math.max(0, ...books.map((b) => b.short))
  const tall = cardH >= cardW
  return {
    cardW: Math.max(cardW, tall ? short : long),
    cardH: Math.max(cardH, tall ? long : short),
    depth: Math.round(books.reduce((sum, b) => sum + b.thick, 0) * 100) / 100
  }
}
