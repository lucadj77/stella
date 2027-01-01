import type { Place } from '../history'

// Dove si trova l'utente nell'app: la schermata aperta e ciò che le sta sopra (tavolo di prova,
// riassunto di una partita, finestra «Gestisci il progetto»). È uno stato solo, con una funzione
// pura che lo cambia: la barra in alto, la barra laterale e la ricerca delle funzioni lo leggono
// e lo cambiano allo stesso modo.

/** Le aree dell'app: ogni schermata appartiene a una sola */
export type Area = 'project' | 'components' | 'documents' | 'playtest' | 'materials'

/** Finestra «Gestisci il progetto»: la scheda e la voce da mostrare */
export interface Managing<Tab extends string = string> {
  tab: Tab
  focus?: string
}

export interface NavState<Tab extends string = string> {
  /**
   * Area scelta nella barra in alto. In Panoramica e in Playtest, e in Documenti finché non si
   * apre un documento, si vede la pagina dell'area e non la schermata di `place`
   */
  area: Area
  /** Schermata aperta: un set, un template o un documento */
  place: Place
  /**
   * In Componenti e Documenti si vede la casa dell'area (le schedine) e non la schermata di
   * `place`: succede scegliendo l'area nella barra in alto, anche quella già scelta
   */
  home: boolean
  /** L'ultimo set o template visto, per ritrovarlo tornando da un documento a Componenti */
  component: Place
  /**
   * Il set da cui si è passati al template: con lui il template si mostra come scheda del
   * componente. Chi disegna controlla che quel set usi davvero il template aperto
   */
  owner: number | null
  /** Tavolo di prova aperto sopra la schermata */
  table: boolean
  /** Riassunto di una partita aperto sopra la schermata */
  playtest: string | null
  /** «Gestisci il progetto» aperta sopra la schermata */
  managing: Managing<Tab> | null
}

/** Un valore nuovo, o una funzione che lo ricava da quello di prima (come i setter di React) */
export type Update<T> = T | ((before: T) => T)

/** Destinazione di `go`: una schermata, oppure qualcosa che le si apre sopra */
export type Target<Tab extends string = string> =
  | Place
  | { kind: 'table' }
  | { kind: 'playtest'; name: string }
  | { kind: 'manage'; tab: Tab; focus?: string }

export type NavAction<Tab extends string = string> =
  | { type: 'place'; place: Update<Place> }
  | { type: 'table'; open: Update<boolean> }
  | { type: 'playtest'; name: Update<string | null> }
  | { type: 'managing'; managing: Update<Managing<Tab> | null> }
  | { type: 'go'; target: Target<Tab> }
  | { type: 'area'; area: Area }

export const START: NavState<never> = {
  area: 'project',
  place: { kind: 'set', index: 0 },
  home: true,
  component: { kind: 'set', index: 0 },
  owner: 0,
  table: false,
  playtest: null,
  managing: null
}

function apply<T>(before: T, update: Update<T>): T {
  return typeof update === 'function' ? (update as (b: T) => T)(before) : update
}

export function samePlace(a: Place, b: Place): boolean {
  if (a.kind === 'set') return b.kind === 'set' && a.index === b.index
  return a.kind === b.kind && a.name === (b as { name: string }).name
}

/** L'area di una schermata: set e template sono componenti, un documento è un documento */
export function placeArea(place: Place): Area {
  return place.kind === 'document' ? 'documents' : 'components'
}

/**
 * Il set del componente dopo il passaggio a `place`: un set è il componente; un template aperto
 * da un set ne diventa la scheda; da un template all'altro (varianti) e verso un documento il
 * componente resta quello di prima
 */
function ownerAfter<Tab extends string>(state: NavState<Tab>, place: Place): number | null {
  if (place.kind === 'set') return place.index
  if (place.kind === 'template' && state.place.kind === 'set') return state.place.index
  return state.owner
}

/** Lo stato con una schermata nuova: l'area la segue, e l'ultimo componente resta ricordato */
function open<Tab extends string>(state: NavState<Tab>, place: Place): NavState<Tab> {
  return {
    ...state,
    place,
    home: false,
    area: placeArea(place),
    component: place.kind === 'document' ? state.component : place,
    owner: ownerAfter(state, place)
  }
}

/**
 * Lo stato dopo un'azione. Restituisce lo stesso oggetto quando non cambia nulla, così React
 * non ridisegna.
 */
export function navigate<Tab extends string>(
  state: NavState<Tab>,
  action: NavAction<Tab>
): NavState<Tab> {
  switch (action.type) {
    case 'place': {
      // un valore è una schermata da aprire, e l'area la segue; una funzione è una correzione
      // della schermata di adesso (un set che cambia posto, un nome che non c'è più) e lascia
      // l'area com'è
      if (typeof action.place !== 'function') return open(state, action.place)
      const place = action.place(state.place)
      if (place === state.place) return state
      return {
        ...state,
        place,
        component: place.kind === 'document' ? state.component : place,
        owner: place.kind === 'set' ? place.index : state.owner
      }
    }
    case 'table': {
      const table = apply(state.table, action.open)
      return table === state.table ? state : { ...state, table }
    }
    case 'playtest': {
      const playtest = apply(state.playtest, action.name)
      return playtest === state.playtest ? state : { ...state, playtest }
    }
    case 'managing': {
      const managing = apply(state.managing, action.managing)
      return managing === state.managing ? state : { ...state, managing }
    }
    case 'go': {
      const t = action.target
      if (t.kind === 'table') return state.table ? state : { ...state, table: true }
      if (t.kind === 'playtest')
        // un riassunto si apre da «Gestisci il progetto» o dalla barra laterale: la finestra si chiude
        return state.playtest === t.name && !state.managing
          ? state
          : { ...state, playtest: t.name, managing: null }
      if (t.kind === 'manage')
        return {
          ...state,
          managing: t.focus === undefined ? { tab: t.tab } : { tab: t.tab, focus: t.focus }
        }
      // una schermata: «Gestisci il progetto» si chiude, tavolo e riassunto restano come sono.
      // Lo stato è sempre nuovo, anche sulla stessa schermata: chi ricorda «per quale apertura»
      // vale una scelta (la carta in anteprima nell'editor) confronta proprio l'oggetto
      return { ...open(state, t), managing: null }
    }
    case 'area': {
      // un'area si apre sempre sulla sua casa: la scheda già scelta riporta alla casa
      if (action.area === state.area && state.home) return state
      // la schermata da ritrovare aprendo un componente è l'ultimo set o template
      if (action.area === 'components' && state.place.kind === 'document')
        return { ...state, area: 'components', home: true, place: state.component }
      return { ...state, area: action.area, home: true }
    }
  }
}
