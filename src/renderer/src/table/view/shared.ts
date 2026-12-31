import { type HandView } from '../prefs'
import { useSyncExternalStore } from 'react'
import type { Setup } from '../../../../shared/model/setup'
import { setupView } from '../../render/setupGeometry'

// Costanti, tipi e piccole funzioni del tavolo di gioco, usati da TableView e dai suoi pezzi.

/** L'icona di ogni elemento nel menu «Aggiungi ▾» di Prepara il tavolo */
export const ADD_ICONS = {
  grid: 'addGrid',
  deck: 'addDeck',
  card: 'addCard',
  zone: 'addZone',
  text: 'notes',
  supply: 'addSupply',
  bag: 'addBag',
  piece: 'addPiece',
  die: 'roll',
  counter: 'addCounter',
  note: 'addNote',
  snap: 'addSnap',
  button: 'addButton',
  hand: 'addHand'
} as const

export const MIN_K = 0.08
export const MAX_K = 12
/** Margine attorno allo schema quando si adatta la vista, in mm */
export const FIT_MARGIN = 20
/** Spostamento in mm sotto il quale un clic resta un clic */
export const DRAG_SLOP = 1
/** Clic prolungato su un mazzo, una riserva o un sacchetto: dopo quanto si sceglie tutta la pila (ms) */
export const HOLD_MS = 1000
/** Pixel sullo schermo entro cui il puntatore può tremare durante il clic prolungato */
export const HOLD_SLOP = 4
/** Col dito: quanto tenere premuto un pezzo perché, lasciandolo, si apra il suo menu (ms) */
export const LONG_PRESS_MS = 500
/** Due clic (o tocchi) sul tavolo vuoto entro questo tempo: doppio clic, che sposta lì la scelta */
export const DOUBLE_MS = 350
/** Quanto scorre la vista a ogni pressione di W A S D o delle frecce, in pixel */
export const PAN_STEP = 60
/** Altezza delle carte nella mano, in pixel */
export const HAND_DEFAULT = 120
export const HAND_MIN = 60
export const HAND_VIEW: HandView = { layout: 'row', perRow: 0, overlap: 0 }
export const HAND_MAX = 360
/** Larghezza della mano messa a lato del tavolo, in pixel: di base, minima e massima */
export const HAND_W_DEFAULT = 360
export const HAND_W_MIN = 160
export const HAND_W_MAX = 1200
/** Le carte delle mani degli altri, rimpicciolite */
export const OTHER_HAND_SCALE = 0.4

export const unionBox = (
  bs: { x: number; y: number; w: number; h: number }[]
): (typeof bs)[number] => {
  const x = Math.min(...bs.map((b) => b.x))
  const y = Math.min(...bs.map((b) => b.y))
  return {
    x,
    y,
    w: Math.max(...bs.map((b) => b.x + b.w)) - x,
    h: Math.max(...bs.map((b) => b.y + b.h)) - y
  }
}
/** Il colore del piano quando nessuno ne sceglie un altro (come appare sul tema chiaro) */
/** Quanto ingrandisce la lente (Z tenuto) */
export const LENS_ZOOM = 2.5
/** Larghezza della barra a destra in pixel: di base, minima e massima */
export const SIDE_DEFAULT = 300
export const SIDE_MIN = 200
export const SIDE_MAX = 720

export interface ViewBox {
  /** Centro della vista in mm */
  cx: number
  cy: number
  /** Pixel per mm */
  k: number
}

/** Una parte dello schema disegnata come immagine fissa, con la sua geometria */
export interface Layer {
  setup: Setup
  dx: number
  dy: number
  view: ReturnType<typeof setupView>
}

export type Gesture =
  | {
      kind: 'drag'
      /** L'oggetto afferrato */
      id: string
      /** Gli oggetti che si spostano: quelli scelti e quelli appoggiati sopra */
      moving: string[]
      /** Scelti, per l'azione: senza quelli appoggiati */
      ids: string[]
      dx: number
      dy: number
      x: number
      y: number
      moved: boolean
      /** Premuto su un mazzo, una riserva o un sacchetto: si aspetta di capire se è un clic
       *  prolungato (tutta la pila) o un trascinamento rapido (il pezzo in cima). Punto di partenza
       *  sullo schermo. */
      pending?: { sx: number; sy: number }
    }
  | { kind: 'pan'; sx: number; sy: number; cx: number; cy: number; k: number }
  /** Un segnalino di testo che si allarga dall'angolo in basso a destra; x, y = angolo in alto a sinistra */
  | {
      kind: 'resize'
      id: string
      x: number
      y: number
      w: number
      h: number
      /** I pezzi che non sono segnalini di testo crescono in proporzione */
      ratio?: number
    }
  /** Nell'editor dello schema: un elemento trascinato (indice nelle maniglie), in mm del tavolo */
  | {
      kind: 'edit'
      index: number
      sx: number
      sy: number
      x: number
      y: number
      /** Partito da una casella della griglia scelta: senza trascinare, la sceglie */
      cell?: { row: number; col: number; add: boolean }
    }
  /** Riquadro di selezione, in mm del tavolo; `base` resta scelto (⌘/Ctrl) */
  | { kind: 'box'; sx: number; sy: number; x: number; y: number; base: string[] }
  | null

/** L'occhio su una carta di cui qualcuno guarda la faccia nascosta */
/** Chi sta guardando la faccia nascosta di un pezzo: nome e colore */
export interface Peeker {
  name: string
  color: string
}

/**
 * L'occhio grande, al centro del pezzo, nel colore di chi guarda la sua faccia nascosta, con il suo
 * nome sotto: tutti vedono che qualcuno sta sbirciando
 */
/** Lo spazio della finestra: ampio, medio, stretto (telefono in verticale) o basso (in orizzontale) */
export type TableSize = 'wide' | 'medium' | 'narrow' | 'short'
export const sizeNow = (): TableSize => {
  const w = window.innerWidth
  const h = window.innerHeight
  if (h < 500 && w > h) return 'short'
  if (w < 760) return 'narrow'
  if (w < 1200) return 'medium'
  return 'wide'
}
export const onResize = (f: () => void): (() => void) => {
  window.addEventListener('resize', f)
  return () => window.removeEventListener('resize', f)
}
export const useTableSize = (): TableSize => useSyncExternalStore(onResize, sizeNow)

/** Un numero a caso da 0 a n - 1: chi pesca da un sacchetto lo sceglie e lo scrive nell'azione */
export const randomIndex = (n: number): number => Math.floor(Math.random() * n)

/** Un colore #rrggbb chiaro, su cui serve una scritta scura */
export function lightColor(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  if (!m) return true
  const n = parseInt(m[1], 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) >= 128
}

/** Le mosse dell'ospite che si vedono subito, prima che l'host le rimandi (niente caso, niente pezzi nuovi) */
export const OPTIMISTIC = new Set(['move', 'rotate', 'flip', 'raise', 'lower', 'lock', 'arrange'])
/** Dopo quanto una mossa non tornata dall'host si lascia perdere */
export const PENDING_MS = 5000

/**
 * Safari (e ogni browser su iPhone e iPad) sbaglia i testi con icone dentro foreignObject: per
 * quegli ospiti le facce arrivano come immagini dall'host. ?faces=1 le chiede comunque, per prova
 */
export function wantsFaceImages(): boolean {
  const q = new URLSearchParams(location.search).get('faces')
  if (q === '1') return true
  if (q === '0') return false
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  return ios || (/AppleWebKit/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR/.test(ua))
}
