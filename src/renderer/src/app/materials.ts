import { createContext, useContext } from 'react'
import type { BoxSpec } from '../../../shared/model/boxSpec'
import type { PromoSaved } from '../../../shared/materials'
import type { Template } from '../../../shared/model/template'

/** Come le finestre della scatola e dell'immagine promozionale tengono il lavoro nel progetto */
export interface Materials {
  /** `was` è il nome con cui era stata aperta; null per una nuova */
  /** `art`: il template della grafica, da aggiungere al progetto o da aggiornare alla fustella */
  keepBox(was: string | null, name: string, spec: BoxSpec, art?: Template): void
  /** Tiene la scatola e apre il template della sua grafica nell'editor */
  drawBox(was: string | null, name: string, spec: BoxSpec, art: Template): void
  keepPromo(was: string | null, name: string, scene: PromoSaved): void
}

export const MaterialsContext = createContext<Materials | null>(null)

export const useMaterials = (): Materials | null => useContext(MaterialsContext)
