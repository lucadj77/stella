import { useSyncExternalStore } from 'react'

// Aree compresse dell'interfaccia: gruppi di comandi meno usati che stanno chiusi in un tasto e si
// aprono quando servono. Ognuna ricorda da sola se è aperta o chiusa, tra una sessione e l'altra.
// Chi installa Stella ora le trova chiuse; chi aggiorna da una versione che le mostrava sempre le
// trova aperte, così non perde i tasti che usava. Ciò che il progetto usa già resta in vista anche
// con l'area chiusa (`show`), e la ricerca delle funzioni trova tutto.

export type OpenArea =
  | 'editorGuides'
  | 'editorTools'
  | 'projectMenu'
  | 'tableRules'
  | 'sidebarTemplates'
  /** La sezione dei template nella casa dei Componenti */
  | 'homeTemplates'

const KEY = 'openAreas'
const DEFAULT_KEY = 'openAreasDefault'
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

/** Aperte di base per chi aggiorna: lo dice un archivio locale già usato da una versione precedente */
const openByDefault: boolean = (() => {
  const known = stored(DEFAULT_KEY)
  if (known) return known === 'open'
  let upgrading = false
  try {
    upgrading = localStorage.length > 0
  } catch {
    // senza archivio locale si parte chiusi
  }
  store(DEFAULT_KEY, upgrading ? 'open' : 'closed')
  return upgrading
})()

function read(): Partial<Record<OpenArea, boolean>> {
  try {
    return JSON.parse(stored(KEY) ?? '{}')
  } catch {
    return {}
  }
}

let state = read()

export function setOpenArea(area: OpenArea, open: boolean): void {
  state = { ...state, [area]: open }
  store(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

const isOpen = (area: OpenArea): boolean => state[area] ?? openByDefault

/**
 * Se l'area è aperta, e il comando per aprirla o chiuderla. `show` la tiene in vista anche chiusa
 * quando il progetto usa già ciò che contiene
 */
export function useOpenArea(area: OpenArea): [boolean, (open: boolean) => void] {
  const open = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => isOpen(area)
  )
  return [open, (v) => setOpenArea(area, v)]
}
