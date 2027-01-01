import { createContext } from 'react'

/**
 * Apre «Aggiungi alla libreria» per i livelli selezionati: lo dà l'editor del template ai suoi
 * pannelli. Null dove la libreria non c'è (un editor senza progetto).
 */
export const SendPieceContext = createContext<(() => void) | null>(null)
