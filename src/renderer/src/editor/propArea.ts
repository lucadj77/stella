import { createContext, useContext } from 'react'

// Il contesto di una scheda del pannello proprietà (advanced.tsx): dove vanno le essenziali e
// quale pannello è aperto

export interface Area {
  kind: string
  /** Dove vanno le essenziali; null finché non è disegnato */
  el: HTMLElement | null
  /** Il pannello aperto; null = tutti chiusi, come quando si sceglie un livello */
  open: string | null
  setOpen: (scope: string | null) => void
}

export const AreaContext = createContext<Area | null>(null)
/**
 * Apre un pannello della stessa scheda e lo porta in vista: per i tasti che rimandano al dettaglio
 * di una voce (accanto alla dimensione del testo, l'adattamento)
 */
export function usePanelOpener(): ((scope: string) => void) | null {
  const area = useContext(AreaContext)
  if (!area) return null
  return (scope) => {
    area.setOpen(scope)
    // il pannello si apre al prossimo disegno; poi si porta in vista
    requestAnimationFrame(() => {
      const d = area.el?.closest('.prop-tab')?.querySelector(`details[data-scope="${scope}"]`)
      if (d instanceof HTMLElement) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  }
}
