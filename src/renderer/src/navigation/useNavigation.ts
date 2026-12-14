import { useCallback, useMemo, useReducer } from 'react'
import type { Place } from '../history'
import {
  navigate,
  START,
  type Area,
  type Managing,
  type NavAction,
  type NavState,
  type Target,
  type Update
} from './navigation'

export interface Navigation<Tab extends string> {
  /** Schermata aperta */
  selected: Place
  tableOpen: boolean
  viewingPlaytest: string | null
  managing: Managing<Tab> | null
  /** Area scelta nella barra in alto */
  area: Area
  /** Si vede la casa dell'area (vedi NavState.home) */
  home: boolean
  /** Il set da cui si è aperto il template (vedi NavState.owner) */
  owner: number | null
  setArea: (area: Area) => void
  /** Va a una schermata, o apre il tavolo, un riassunto o «Gestisci il progetto» */
  go: (target: Target<Tab>) => void
  setSelected: (place: Update<Place>) => void
  setTableOpen: (open: Update<boolean>) => void
  setViewingPlaytest: (name: Update<string | null>) => void
  setManaging: (managing: Update<Managing<Tab> | null>) => void
}

/** Lo stato di navigazione dell'app e le funzioni che lo cambiano (stabili fra un disegno e l'altro) */
export function useNavigation<Tab extends string>(): Navigation<Tab> {
  const [state, dispatch] = useReducer(
    navigate as (s: NavState<Tab>, a: NavAction<Tab>) => NavState<Tab>,
    START as NavState<Tab>
  )
  const go = useCallback((target: Target<Tab>) => dispatch({ type: 'go', target }), [])
  const setArea = useCallback((area: Area) => dispatch({ type: 'area', area }), [])
  const setSelected = useCallback((place: Update<Place>) => dispatch({ type: 'place', place }), [])
  const setTableOpen = useCallback((open: Update<boolean>) => dispatch({ type: 'table', open }), [])
  const setViewingPlaytest = useCallback(
    (name: Update<string | null>) => dispatch({ type: 'playtest', name }),
    []
  )
  const setManaging = useCallback(
    (managing: Update<Managing<Tab> | null>) => dispatch({ type: 'managing', managing }),
    []
  )
  return useMemo(
    () => ({
      selected: state.place,
      tableOpen: state.table,
      viewingPlaytest: state.playtest,
      managing: state.managing,
      area: state.area,
      home: state.home,
      owner: state.owner,
      setArea,
      go,
      setSelected,
      setTableOpen,
      setViewingPlaytest,
      setManaging
    }),
    [state, go, setArea, setSelected, setTableOpen, setViewingPlaytest, setManaging]
  )
}
