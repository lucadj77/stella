// Le frecce con cui si indica un punto del tavolo (Tab): durano qualche secondo, non sono mosse
import { useSyncExternalStore } from 'react'
import type { NetPointer } from '../../../shared/tableNet'

/** Quanto resta una freccia dall'ultima volta che si è mossa */
export const POINTER_MS = 3000

export interface ShownPointer extends NetPointer {
  /** Quando è arrivata: rimette in moto l'animazione */
  at: number
}

let shown: ShownPointer[] = []
const listeners = new Set<() => void>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

const changed = (): void => {
  for (const l of listeners) l()
}

/** Mostra (o sposta) la freccia di qualcuno */
export function showPointer(p: NetPointer): void {
  const at = Date.now()
  shown = [...shown.filter((q) => q.who !== p.who), { ...p, at }]
  clearTimeout(timers.get(p.who))
  timers.set(
    p.who,
    setTimeout(() => {
      timers.delete(p.who)
      shown = shown.filter((q) => q.who !== p.who)
      changed()
    }, POINTER_MS)
  )
  changed()
}

const subscribe = (l: () => void): (() => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Le frecce da disegnare adesso */
export const usePointers = (): ShownPointer[] => useSyncExternalStore(subscribe, () => shown)
