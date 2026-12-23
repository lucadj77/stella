import { useSyncExternalStore } from 'react'
import { bumpSharedVersion, publishAssetsUpdate } from '../render/assets'

// Le cartelle di immagini condivise del progetto aperto (ProjectFile.sharedFolders, vedi
// docs/specifica.md 3.4) e quelle che su questo computer non si trovano. Come imagesFolder: App
// le tiene qui per la scheda Immagini e l'avviso, e le scrive nel progetto con il gestore.

interface State {
  names: string[]
  missing: string[]
}

let state: State = { names: [], missing: [] }
let handler: ((names: string[]) => void) | null = null
const listeners = new Set<() => void>()

export const getSharedFolders = (): State => state

/** App: le cartelle del progetto aperto e quelle che mancano */
export function setSharedFoldersState(names: string[], missing: string[]): void {
  if (
    names.join('\n') === state.names.join('\n') &&
    missing.join('\n') === state.missing.join('\n')
  )
    return
  state = { names, missing }
  for (const l of listeners) l()
}

/** App: cosa fare quando cambiano le cartelle del progetto (le scrive nel progetto) */
export function onSharedFoldersChange(fn: ((names: string[]) => void) | null): void {
  handler = fn
}

const subscribe = (l: () => void): (() => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useSharedFolders(): State {
  return useSyncExternalStore(subscribe, getSharedFolders)
}

/** Rilegge le immagini delle cartelle condivise (dopo averne collegata o spostata una) */
export async function refreshSharedFolders(names = state.names): Promise<void> {
  const update = await window.api.setProjectSharedFolders(names)
  bumpSharedVersion()
  publishAssetsUpdate(update)
}

/**
 * Tornando alla finestra di Stella le cartelle condivise si rileggono: un'immagine cambiata,
 * aggiunta o tolta in un altro programma si vede subito. Restituisce come smettere
 */
export function watchSharedFolders(): () => void {
  const focus = (): void => {
    if (state.names.length) refreshSharedFolders().catch((e) => console.error(e))
  }
  window.addEventListener('focus', focus)
  return () => window.removeEventListener('focus', focus)
}

/** Cambia le cartelle del progetto: le scrive nel progetto e rilegge le immagini */
export async function changeSharedFolders(names: string[]): Promise<void> {
  handler?.(names)
  await refreshSharedFolders(names)
}

/**
 * Sceglie una cartella del computer e la usa nel progetto: con il nome che ha già su questo
 * computer, o con uno nuovo dal nome della cartella. `name`: la cartella del progetto da
 * ritrovare (quella che manca), che prende il percorso scelto. false se l'utente annulla
 */
export async function connectSharedFolder(name?: string): Promise<boolean> {
  const api = window.api
  if (!api.chooseSharedFolder || !api.setSharedFolder) return false
  const chosen = await api.chooseSharedFolder()
  if (!chosen) return false
  const use = name ?? chosen.name
  await api.setSharedFolder(use, chosen.path)
  const names = state.names.includes(use) ? state.names : [...state.names, use]
  if (names === state.names) await refreshSharedFolders(names)
  else await changeSharedFolders(names)
  return true
}
