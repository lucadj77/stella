import { createContext, useContext } from 'react'
import type { BoxSpec } from '../../../shared/model/boxSpec'
import type { PromoSaved } from '../../../shared/materials'

/** Come le finestre della scatola e dell'immagine promozionale tengono il lavoro nel progetto */
export interface Materials {
  /** `was` è il nome con cui era stata aperta; null per una nuova */
  keepBox(was: string | null, name: string, spec: BoxSpec): void
  keepPromo(was: string | null, name: string, scene: PromoSaved): void
}

export const MaterialsContext = createContext<Materials | null>(null)

export const useMaterials = (): Materials | null => useContext(MaterialsContext)
