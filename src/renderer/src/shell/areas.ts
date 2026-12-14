import { createContext } from 'react'
import type { Area } from '../navigation/navigation'

/** Le aree nell'ordine della barra in alto */
export const AREAS: readonly Area[] = ['project', 'components', 'documents', 'playtest']

/** Le sezioni della barra laterale che ogni area mostra; la Panoramica non ha barra laterale */
export const AREA_SECTIONS: Record<Area, readonly string[]> = {
  project: [],
  components: ['sets', 'templates', 'styles', 'variables'],
  documents: ['documents', 'notes'],
  playtest: ['tables', 'playtest']
}

/** Le sezioni da mostrare nella barra laterale; null le mostra tutte */
export const VisibleSections = createContext<readonly string[] | null>(null)
