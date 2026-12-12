import { useLayoutEffect, useSyncExternalStore } from 'react'
import type { TableCard } from '../../../shared/table'
import { cardSource } from './start'

// Le facce delle carte del tavolo come immagini. Una carta disegnata dal vivo sono centinaia di
// elementi (livelli, sfumature, filtri, testi in HTML) che il browser ripercorre a ogni
// fotogramma in cui il tavolo cambia: con quaranta carte un trascinamento o uno zoom tengono
// occupato il processore. Qui ogni faccia si disegna una volta sola, fuori vista, e diventa
// un'immagine: il tavolo mostra quella, e torna al disegno dal vivo solo per le carte che si
// guardano così da vicino che l'immagine non basterebbe.

/** Una faccia pronta: l'immagine copre la carta più un margine di `m` mm, dove sta il filo */
export interface BakedFace {
  url: string
  /** Misura della carta in mm */
  w: number
  h: number
  /** Margine attorno alla carta, in mm */
  m: number
  /** Pixel dell'immagine per mm */
  res: number
}

/** Il filo attorno alle carte del tavolo, come in Edged: mm e opacità */
export const EDGE = 0.2
export const EDGE_INK = 0.6
/** Margine dell'immagine attorno alla carta, per il filo */
export const MARGIN = 0.4
/** Pixel per mm delle immagini: 6 per ogni pixel dello schermo, fra 6 e 8 */
export const bakeRes = (): number => Math.min(8, Math.max(6, 6 * (window.devicePixelRatio || 1)))
/** Un'immagine non supera questi pixel: un tabellone grande ha meno pixel per mm */
export const MAX_PIXELS = 4_000_000
/** L'immagine basta finché sullo schermo non serve più di un quarto in più della sua risoluzione */
export const SHARP_FACTOR = 1.25

/** Quante facce si disegnano insieme: buona parte del lavoro (decodifica, PNG) è fuori dal filo principale */
const TOGETHER = 3
/**
 * Con poche facce in attesa, quella chiesta si disegna intanto dal vivo (una carta girata non
 * lampeggia); quando sono tante (il tavolo che si apre) al loro posto c'è un riquadro vuoto: il
 * disegno dal vivo di tutte rallenterebbe proprio la preparazione delle immagini
 */
const LIVE_WHILE_WAITING = 4

/** Le facce già disegnate e quelle da disegnare, per un progetto com'è in questo momento */
export class FaceBitmaps {
  private faces = new Map<string, BakedFace | null>()
  /** Quelle che il tavolo sta mostrando */
  private queue: string[] = []
  /** Quelle che potrebbero servire fra poco (le carte nei mazzi): si fanno a tavolo fermo */
  private later: string[] = []
  private liveNow = new Set<string>()
  private listeners = new Set<() => void>()
  private closed = false
  /** Font e immagini comuni già letti per le carte fatte fin qui (si veda svgOfCard) */
  readonly seen = new Map<string, Promise<string>>()
  /** Per ogni set, riga per riga (da 1), la prima riga con lo stesso retro: un retro si fa una volta */
  backs = new Map<string, number[]>()

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  private tell(): void {
    for (const fn of [...this.listeners]) fn()
  }
  /** La chiave di una faccia: i retri uguali di un set hanno la stessa */
  keyOf(card: TableCard, faceUp: boolean): string {
    if (faceUp) return cardSource(card, true)
    return cardSource(
      { set: card.set, row: this.backs.get(card.set)?.[card.row - 1] ?? card.row },
      false
    )
  }
  /**
   * La faccia pronta; null se va disegnata dal vivo (non si è potuta fare, o si aspetta poco),
   * undefined se al suo posto va un riquadro vuoto finché non arriva
   */
  get(key: string): BakedFace | null | undefined {
    const face = this.faces.get(key)
    return face !== undefined ? face : this.liveNow.has(key) ? null : undefined
  }
  /** Chiede una faccia che si vede: si mette in fila, una volta sola */
  want(key: string): void {
    if (this.closed || this.faces.has(key) || this.queue.includes(key)) return
    this.later = this.later.filter((k) => k !== key)
    if (this.queue.length < LIVE_WHILE_WAITING) this.liveNow.add(key)
    this.queue.push(key)
    this.tell()
  }
  /** Facce che potrebbero servire: si preparano quando non c'è altro da fare */
  prepare(keys: string[]): void {
    if (this.closed) return
    const known = new Set([...this.queue, ...this.later])
    const add = keys.filter((k) => !this.faces.has(k) && !known.has(k))
    if (!add.length) return
    this.later.push(...new Set(add))
    this.tell()
  }
  /** Le prossime da disegnare, separate da una riga; quelle «per dopo» una alla volta */
  next = (): string =>
    this.queue.length
      ? this.queue.slice(0, TOGETHER).join('\n')
      : this.later.length
        ? `~${this.later[0]}`
        : ''
  done(key: string, face: BakedFace | null): void {
    this.queue = this.queue.filter((k) => k !== key)
    this.later = this.later.filter((k) => k !== key)
    this.liveNow.delete(key)
    if (this.closed) {
      if (face) URL.revokeObjectURL(face.url)
      return
    }
    this.faces.set(key, face)
    this.tell()
  }
  /** Il progetto è cambiato: le immagini si buttano, poco dopo che il tavolo ha smesso di usarle */
  close(): void {
    this.closed = true
    this.queue = []
    this.later = []
    this.seen.clear()
    const old = [...this.faces.values()]
    this.faces = new Map()
    setTimeout(() => {
      for (const f of old) if (f) URL.revokeObjectURL(f.url)
    }, 5000)
  }
}

let current: { deps: unknown[]; store: FaceBitmaps } | null = null
/**
 * Le facce per questi dati: restano fra un'apertura del tavolo e l'altra, e si rifanno quando
 * cambia qualcosa di ciò che le carte mostrano (dati, template, progetto, font)
 */
export function faceBitmapsFor(deps: unknown[]): FaceBitmaps {
  if (current && current.deps.length === deps.length && current.deps.every((d, i) => d === deps[i]))
    return current.store
  current?.store.close()
  current = { deps, store: new FaceBitmaps() }
  return current.store
}

/**
 * Le facce del tavolo aperto (ce n'è uno alla volta, a tutta finestra), o null quando non
 * servono: senza tavolo, e per gli ospiti che ricevono le facce dall'host
 */
let active: FaceBitmaps | null = null
const activeListeners = new Set<() => void>()
export function setActiveFaces(store: FaceBitmaps | null): void {
  if (active === store) return
  active = store
  for (const fn of [...activeListeners]) fn()
}
const subscribeActive = (fn: () => void): (() => void) => {
  activeListeners.add(fn)
  return () => activeListeners.delete(fn)
}
const getActive = (): FaceBitmaps | null => active

/**
 * Quanto si guarda da vicino un riquadro del tavolo, a vista ferma: i pixel dello schermo per mm
 * e la parte di tavolo che si vede. Le carte in quella parte tornano al disegno dal vivo se la
 * loro immagine non basta
 */
export interface FaceSharp {
  res: number
  x0: number
  y0: number
  x1: number
  y1: number
}

/** I pixel per mm che servono a un pezzo in x, y (il suo centro) largo al più `size` mm */
export function sharpNeed(
  s: FaceSharp | null | undefined,
  x: number,
  y: number,
  size: number
): number {
  if (!s) return 0
  return x + size > s.x0 && x - size < s.x1 && y + size > s.y0 && y - size < s.y1 ? s.res : 0
}

/**
 * L'immagine della faccia di una carta, che intanto si chiede: undefined finché non è pronta (e
 * al suo posto va un riquadro vuoto), null se la carta va disegnata dal vivo
 */
export function useBakedFace(
  card: TableCard | null,
  faceUp: boolean
): BakedFace | null | undefined {
  const store = useSyncExternalStore(subscribeActive, getActive)
  const src = store && card ? store.keyOf(card, faceUp) : null
  const face = useSyncExternalStore(store?.subscribe ?? noSubscribe, () =>
    store && src ? store.get(src) : null
  )
  // prima che il browser disegni: una faccia che può stare dal vivo non passa dal riquadro vuoto
  useLayoutEffect(() => {
    if (store && src) store.want(src)
  }, [store, src])
  return face
}
const noSubscribe = (): (() => void) => () => {}
