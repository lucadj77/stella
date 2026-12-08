import { createContext } from 'react'

/**
 * Per gli ospiti su Safari: l'indirizzo dell'immagine di una faccia (chiave di cardSource),
 * disegnata dall'host. Safari sbaglia posizione e misura dei testi con icone in foreignObject
 */
export const FaceImageContext = createContext<((src: string) => string) | null>(null)
