import { useSyncExternalStore } from 'react'

// Le tre larghezze della finestra su cui si regola la disposizione: ampia (computer e tablet in
// orizzontale), media (tablet in verticale, finestra stretta), stretta (telefono).

export type WidthClass = 'wide' | 'medium' | 'narrow'

/** Da quanti punti comincia la larghezza media e quella ampia */
export const MEDIUM_FROM = 700
export const WIDE_FROM = 1080

export function widthClass(width: number): WidthClass {
  return width >= WIDE_FROM ? 'wide' : width >= MEDIUM_FROM ? 'medium' : 'narrow'
}

const QUERIES = [`(min-width: ${MEDIUM_FROM}px)`, `(min-width: ${WIDE_FROM}px)`]

function subscribe(changed: () => void): () => void {
  const lists = QUERIES.map((q) => window.matchMedia(q))
  for (const l of lists) l.addEventListener('change', changed)
  return () => {
    for (const l of lists) l.removeEventListener('change', changed)
  }
}

/** La larghezza della finestra, aggiornata quando passa una delle due soglie */
export function useWidthClass(): WidthClass {
  return useSyncExternalStore(
    subscribe,
    () => widthClass(window.innerWidth),
    () => 'wide'
  )
}

/** Vero se la finestra è larga almeno `px` punti */
export function useMinWidth(px: number): boolean {
  const query = `(min-width: ${px}px)`
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
    () => true
  )
}

/** Vero se il puntatore principale è un dito (tablet, telefono): bersagli più grandi */
export function useCoarsePointer(): boolean {
  const query = '(pointer: coarse)'
  return useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
