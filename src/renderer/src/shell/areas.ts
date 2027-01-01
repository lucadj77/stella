import { createContext } from 'react'
import type { Area } from '../navigation/navigation'

/** Le aree nell'ordine della barra in alto */
export const AREAS: readonly Area[] = [
  'project',
  'components',
  'documents',
  'playtest',
  'materials'
]

/** Le sezioni da mostrare nella barra laterale; null le mostra tutte */
export const VisibleSections = createContext<readonly string[] | null>(null)
