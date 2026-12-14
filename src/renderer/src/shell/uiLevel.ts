import { useSyncExternalStore, type ReactNode } from 'react'

// Livello dell'interfaccia: Semplice (predefinito) o Completa. Semplice non blocca nulla: tiene un
// clic più in là gli strumenti meno usati, che restano nella ricerca delle funzioni. Ciò che il
// progetto usa già si vede in entrambi i livelli (vedi `useFull(show)`). La scelta vale per tutto
// il programma e si ricorda tra una sessione e l'altra.

export type UiLevel = 'simple' | 'full'

const KEY = 'uiLevel'
const NOTICE_KEY = 'uiLevelNotice'
const listeners = new Set<() => void>()

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // senza archivio locale vale solo per questa sessione
  }
}

let level: UiLevel = stored(KEY) === 'full' ? 'full' : 'simple'

/**
 * Chi aggiorna da una versione senza livelli trova l'interfaccia Semplice: alla prima apertura di
 * un progetto un avviso spiega dove sono finiti gli strumenti. Lo riconosce l'archivio locale già
 * usato da una versione precedente (chi installa ora parte da un archivio vuoto).
 */
let notice: boolean = (() => {
  try {
    if (stored(NOTICE_KEY) || stored(KEY)) return false
    const upgrading = localStorage.length > 0
    if (!upgrading) store(NOTICE_KEY, 'done')
    return upgrading
  } catch {
    return false
  }
})()

const emit = (): void => listeners.forEach((l) => l())
const subscribe = (l: () => void): (() => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function setUiLevel(next: UiLevel): void {
  level = next
  store(KEY, next)
  emit()
}

export const getUiLevel = (): UiLevel => level

export function useUiLevel(): [UiLevel, (l: UiLevel) => void] {
  return [useSyncExternalStore(subscribe, getUiLevel), setUiLevel]
}

/**
 * Vero se un controllo dell'interfaccia completa va mostrato: nel livello Completa sempre, in
 * Semplice solo se `show` dice che il progetto lo usa già (comparsa automatica)
 */
export function useFull(show = false): boolean {
  return useSyncExternalStore(subscribe, getUiLevel) === 'full' || show
}

/** Mostra i figli solo nell'interfaccia completa, o in Semplice se il progetto li usa già */
export function Full({
  show = false,
  children
}: {
  show?: boolean
  children: ReactNode
}): ReactNode {
  return useFull(show) ? children : null
}

export function useLevelNotice(): [boolean, () => void] {
  const shown = useSyncExternalStore(subscribe, () => notice)
  return [
    shown,
    () => {
      notice = false
      store(NOTICE_KEY, 'done')
      emit()
    }
  ]
}
