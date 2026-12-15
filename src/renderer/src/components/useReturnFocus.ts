import { useEffect, useState } from 'react'

/**
 * Chiusa una finestra, un menu o la ricerca, il fuoco torna dov'era prima che si aprissero (di
 * solito il tasto che li ha aperti), se nel frattempo non l'ha preso nessun altro: chi usa la
 * tastiera continua da lì invece di ripartire dall'inizio della pagina.
 */
export function useReturnFocus(): void {
  // letto durante il primo disegno: dopo, un campo con autoFocus ha già preso il fuoco
  const [before] = useState(() => document.activeElement as HTMLElement | null)
  useEffect(
    () => () => {
      if (before?.isConnected && document.activeElement === document.body) before.focus()
    },
    [before]
  )
}
