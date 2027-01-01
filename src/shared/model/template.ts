// Modello dei template: vedi docs/specifica.md, sezioni 1-5 e 8.1.
// Unità: millimetri per posizioni e dimensioni, punti per il testo, gradi per la rotazione.

import type { WrapObstacle } from './textWrap'
import type { DieType } from './dice'
import type { LoadedSet } from '../project'
import type { ProjectMeta } from './system'

export type Side = 'front' | 'back'

export type HAlign = 'left' | 'center' | 'right' | 'justify'
export type VAlign = 'top' | 'middle' | 'bottom'
export type Anchor =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right'

export interface Stroke {
  color: string
  /** Spessore in mm, oppure in % della dimensione del testo (solo testo) se termina con % */
  width: number | string
  /** Tratteggio; assente vuol dire linea continua */
  dash?: 'dashed' | 'dotted'
  /** Estremità e angoli tondi (come le icone disegnate a tratto); assente: vivi */
  round?: boolean
}

/**
 * Dissolvenza dell'opacità: il livello passa da un'opacità all'altra lungo una direzione
 * (lineare) o dal centro verso i bordi (radiale). Opacità e posizioni sono 0-1.
 */
export interface Fade {
  kind: 'linear' | 'radial'
  /** Gradi come nelle sfumature: 180 va dall'alto verso il basso */
  angle: number
  from: number
  to: number
  start: number
  end: number
}

/** Le fusioni con ciò che sta sotto: le stesse di CSS mix-blend-mode, nell'ordine del menu */
export const BLEND_MODES = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity'
] as const
export type BlendMode = (typeof BLEND_MODES)[number]

/**
 * Come segue il livello un cambio di formato del template ("lascia i livelli"): resta fermo a
 * sinistra o in alto, segue il lato opposto, resta centrato, si allunga con la carta, o scala.
 */
export interface Constraints {
  h: 'left' | 'right' | 'center' | 'both' | 'scale'
  v: 'top' | 'bottom' | 'center' | 'both' | 'scale'
}

export interface Shadow {
  color: string
  blur: number
  dx: number
  dy: number
  /** Intensità da 1 (di serie) a 5: scurisce l'ombra senza allargarla */
  strength?: number
}

/**
 * Rilievo (smusso): i bordi del livello presi dalla luce schiariscono, quelli opposti scuriscono,
 * come un pezzo in rilievo. size = larghezza dello smusso in mm; angle = da dove viene la luce in
 * gradi (0 = da destra, 90 = dall'alto, 120 = dall'alto a sinistra); strength = intensità 0-1
 */
export interface Bevel {
  size: number
  angle: number
  strength: number
}

/**
 * Da dove arriva il valore principale del livello sulle carte: una colonna del foglio
 * (di base quella con il nome del livello), il valore fisso del template o una formula.
 */
export type ValueSource =
  | {
      kind: 'column'
      column: string | null
      /**
       * Elenco: le sole voci che la carta può scegliere (nomi di immagini, colori, testi). La
       * colonna si legge come sempre; una cella vuota vale il valore del template, una voce fuori
       * elenco si disegna lo stesso ed è un problema della carta. Assente: colonna libera.
       */
      options?: string[]
    }
  | { kind: 'fixed' }
  | { kind: 'formula'; expr: string }

/** Le voci dell'elenco del livello, o null se la sua fonte non è un elenco */
export function listOptions(l: { source: ValueSource }): string[] | null {
  return l.source.kind === 'column' && Array.isArray(l.source.options) ? l.source.options : null
}

/** Una voce dell'elenco uguale al valore, senza badare a spazi e maiuscole */
export function findOption(options: string[], value: string): string | undefined {
  const v = value.trim().toLowerCase()
  return options.find((o) => o.trim().toLowerCase() === v)
}

/**
 * Voce «Vuoto» di un elenco: uno spazio. Nella cella solo spazi svuotano il valore del livello
 * (vedi bind.ts), mentre la cella vuota lascia il valore del template.
 */
export const EMPTY_OPTION = ' '

/** La voce o la cella è «Vuoto»: solo spazi, non la stringa vuota */
export const isEmptyOption = (v: string): boolean => v !== '' && v.trim() === ''

/**
 * Il valore scelto in una cella con le voci: senza spazi ai lati, salvo «Vuoto» che resta uno
 * spazio; la cella vuota (valore del template) resta ''
 */
export const cellChoice = (v: string): string => (isEmptyOption(v) ? EMPTY_OPTION : v.trim())

/** Tipi di livello che possono prendere il valore da un elenco */
export const LIST_TYPES: readonly LayerType[] = ['text', 'image', 'shape', 'value']

export interface LayerBase {
  id: string
  /** Univoco nel template: è anche il nome della colonna nel foglio */
  name: string
  visible: boolean
  locked: boolean
  x: number
  y: number
  w: number
  h: number
  rotation: number
  /**
   * Il livello specchiato intorno al centro del suo riquadro, prima della rotazione. In
   * un'immagine si specchia l'immagine dentro il riquadro (come prima della 1.21)
   */
  flipH: boolean
  flipV: boolean
  anchor: Anchor
  opacity: number
  /** Fusione con ciò che sta sotto */
  blend: BlendMode
  fade: Fade | null
  shadow: Shadow | null
  /** Ombra dentro il livello, lungo i bordi: come shadow, ma verso l'interno */
  innerShadow?: Shadow | null
  /** Rilievo dei bordi (smusso) */
  bevel?: Bevel | null
  constraints: Constraints
  /** Proprietà esposte in tabella oltre al valore principale */
  exposed: string[]
  source: ValueSource
  /**
   * Proprietà che vengono dai campi della carta, come le colonne livello.proprietà ma scritte nel
   * template: { rotation: "{or}" } o una formula con = ({ opacity: "=IF({rara}; 1; 0.5)" }). Nel
   * file stanno al posto del valore: "rotation": "{or}". Una colonna livello.proprietà vince.
   */
  bound?: Record<string, string>
  /**
   * Snap point di Tabletop Simulator al centro del livello (in ogni casella per le griglie);
   * assente o null: nessuno
   */
  snap?: LayerSnap | null
  /**
   * Il testo con le funzioni avanzate che sta sotto gira intorno al livello: al suo riquadro o
   * alla sua forma (la parte piena di un'immagine, un'ellisse). Assente: il testo ci passa sotto
   */
  textAround?: 'box' | 'shape'
  /** Spazio fra il testo e il livello, in mm (di base 2) */
  textAroundMargin?: number
}

/** Snap point di un livello, esportato in Tabletop Simulator */
export interface LayerSnap {
  /** Tag separati da virgole, anche con {campi}: il punto attira solo gli oggetti con un tag uguale */
  tags: string
  /** Il punto dà anche la rotazione all'oggetto che vi si aggancia */
  rotated: boolean
  /** Angolo in gradi in senso orario; null segue la rotazione del livello */
  angle: number | null
}

export interface TextLayer extends LayerBase {
  type: 'text'
  text: string
  /** Sul tavolo di gioco di Stella i giocatori ci scrivono: ciò che scrivono prende il posto del testo */
  writable?: boolean
  style: string | null
  font: string
  weight: number
  italic: boolean
  size: number
  color: string
  align: HAlign
  valign: VAlign
  lineHeight: number
  letterSpacing: number
  /** Caratteristiche OpenType del carattere: "lnum smcp" (vedi fontFeatures.ts); '' nessuna */
  features?: string
  paragraphSpacing: number
  /** Rientro della prima riga di ogni paragrafo, in mm */
  indent: number
  padding: number
  /** Margini interni diversi per lato (alto, destra, basso, sinistra); null usa padding */
  paddingSides: [number, number, number, number] | null
  /** smallcaps: maiuscoletto, con i glifi del carattere se li ha, altrimenti simulato */
  transform: 'none' | 'upper' | 'lower' | 'capitalize' | 'smallcaps'
  stroke: Stroke | null
  /** grow: il corpo cambia (tra minSize e maxSize) fino a riempire il riquadro */
  fit: 'none' | 'shrink' | 'grow' | 'truncate'
  minSize: number
  /** Corpo massimo con fit grow, in pt */
  maxSize: number
  underline: boolean
  strike: boolean
  /** A capo automatico; senza, ogni paragrafo resta su una riga */
  wrap: boolean
  /**
   * Righe bilanciate: andando a capo le righe hanno più o meno la stessa lunghezza (5 icone in un
   * riquadro largo 3 danno 3+2, 4 danno 2+2). Vale solo con wrap; il browser bilancia fino a 6 righe
   */
  balance: boolean
  /**
   * Testo curvo, da -100 a 100: la riga corre su un arco largo come il riquadro (100 = mezzo
   * cerchio a ponte, -100 a coppa). 0 = testo normale. Curvo, il testo sta su una riga sola e il
   * markup vale come testo semplice (niente icone né stili dentro la riga)
   */
  curve: number
  /**
   * Testo nelle altre lingue del progetto (lingua → testo), per i livelli con fonte fissa: una
   * lingua che manca o un testo vuoto usano `text`. Vedi model/language.ts
   */
  texts?: Record<string, string>
  /**
   * Testo del documento: il riquadro accetta i blocchi del documento semplice (titoli, elenchi,
   * riquadri, tabelle, immagini, carte, anatomie, schemi), uno sotto l'altro. Corpo, font, colore,
   * allineamento, interlinea, spazio fra i paragrafi e margini valgono come per gli altri testi;
   * curva, adattamento, contorno e trasformazioni no. Quello che non sta nel riquadro si taglia.
   */
  blocks?: boolean
  /**
   * Con le funzioni avanzate, in un documento avanzato: quello che non entra nel riquadro continua
   * nello stesso livello delle pagine dopo, finché la loro cella è vuota (model/textFlow.ts)
   */
  flow?: boolean
  /**
   * Il pezzo del testo che tocca a questa pagina (0 = la pagina con il testo), se è l'ultima del
   * filo, la riga (da 0) che lo apre e la sua colonna: c'è solo nelle carte legate ai dati, non si salva nel template
   */
  flowPiece?: {
    column: number
    last: boolean
    start: number
    field: string
    /** Riga (dopo `start`) di ogni pagina che prende un pezzo del filo */
    rows?: number[]
    /** Spazio del testo di ogni pagina del filo, in mm, se cambia da una pagina all'altra */
    boxes?: { w: number; h: number; wrap?: WrapObstacle[] }[]
  }
  /**
   * Set e template per le carte del testo del documento: c'è solo nelle carte legate ai dati, che
   * li portano con sé fino alla finestra di esportazione; non si salva nel template
   */
  docCards?: { sets: LoadedSet[]; templates: Template[]; project?: string | ProjectMeta }
  /**
   * Le voci dell'indice del documento avanzato e il numero della pagina, per i blocchi ```index:
   * c'è solo nelle carte legate ai dati, non si salva nel template
   */
  pageIndex?: {
    entries: { level: number; text: string; page: number; chain?: string }[]
    page: number
    /**
     * I testi che continuano con dei titoli nell'indice: il disegno dell'indice li impagina di
     * nascosto per sapere su quale pagina cade ogni titolo (render/flowStore.ts)
     */
    flows?: { chain: string; layer: TextLayer }[]
  }
}

/** Parte dell'immagine da usare, in frazioni (0-1) del file: vedi crop.ts */
export interface Crop {
  x: number
  y: number
  w: number
  h: number
}

/** Cornice a 9 sezioni (model/slice.ts): angoli fermi, lati e centro allungati */
export interface Slice {
  /** Bordi dell'immagine da non deformare, in frazione della sua misura: alto, destra, basso, sinistra */
  src: [number, number, number, number]
  /** Spessore dei bordi nel livello, in mm: alto, destra, basso, sinistra */
  border: [number, number, number, number]
}

/**
 * Riquadro che segue l'altezza di un testo (model/fitText.ts): il livello (una cornice, una forma)
 * si allunga o si accorcia perché il testo ci stia dentro, con lo spazio dato intorno. Il testo
 * prende il riquadro del livello meno lo spazio; la sua posizione e misura salvate non contano.
 */
export interface FitText {
  /** Nome del livello di testo: sta nella stessa lista del livello (lo stesso gruppo) */
  textLayer: string
  /** Spazio fra il bordo del livello e il testo, in mm: alto, destra, basso, sinistra */
  pad: [number, number, number, number]
  /** Da che parte cresce: up = il lato basso resta fermo, down = quello alto, both = il centro */
  grow: 'up' | 'down' | 'both'
  /**
   * Altezza minima in mm; null: lo spessore alto + basso della cornice a 9 sezioni, così gli
   * angoli non si schiacciano (0 senza cornice)
   */
  min: number | null
  /** Altezza massima in mm; null: nessun limite. Oltre, il testo si adatta come nel suo riquadro */
  max: number | null
}

export interface ImageLayer extends LayerBase {
  type: 'image'
  src: string
  /** overflow: come cover, ma la parte che esce dal riquadro resta visibile */
  fit: 'cover' | 'overflow' | 'contain' | 'stretch' | 'original' | 'tile'
  /** Ritaglio dell'immagine prima dell'adattamento; null per l'immagine intera */
  crop: Crop | null
  /** Dove sta l'immagine nel riquadro quando non lo riempie o lo eccede */
  align: Anchor
  /** Scala dell'immagine rispetto all'adattamento, intorno al centro: 1 = 100% */
  zoom: number
  /** Rotazione dell'immagine dentro il riquadro, in gradi; il riquadro non ruota */
  imageRotation: number
  /** Spostamento dell'immagine nel riquadro, in mm */
  offsetX: number
  offsetY: number
  tint: string | null
  /** Regolazioni: 1 = invariato */
  grayscale: boolean
  brightness: number
  contrast: number
  saturation: number
  radius: number
  stroke: Stroke | null
  missing: 'placeholder' | 'hide'
  /** Cornice a 9 sezioni; con questa adattamento, zoom e rotazione dell'immagine non contano */
  slice?: Slice | null
  /** Il riquadro segue l'altezza di un testo; assente o null: no */
  fitText?: FitText | null
  /**
   * Sfondo della variabile immagine scritta come sorgente (model/shapes.ts): c'è solo nelle carte
   * legate ai dati, non si salva nel template
   */
  backdrop?: { shape?: string; src?: string; color: string | null; pad: number }
  /**
   * Il componente del progetto richiamato con una sorgente card:Set/3, legato ai dati della sua
   * riga: c'è solo nelle carte legate ai dati, non si salva nel template
   */
  component?: { template: Template; side: Side }
}

export type ShapeKind = 'rect' | 'ellipse' | 'polygon' | 'star' | 'line' | 'path'

export interface ShapeLayer extends LayerBase {
  type: 'shape'
  shape: ShapeKind
  /** Sul tavolo di gioco di Stella i giocatori ci scrivono (doppio clic), come in una casella */
  writable?: boolean
  /** Colore, variabile colore o sfumatura (linear-gradient(...), radial-gradient(...)) */
  fill: string | null
  stroke: Stroke | null
  radius: number
  sides: number
  innerRatio: number
  /** Tracciato SVG in coordinate 0-1 rispetto al riquadro, per shape = 'path' */
  path: string
  /**
   * Curva di una linea: di quanti mm il suo centro si scosta dalla retta, verso il basso del
   * riquadro (verso l'alto se negativo); 0 = dritta
   */
  bend: number
  /**
   * Con la curva: di quanti mm il centro della curva si sposta lungo la linea, verso la fine
   * (verso l'inizio se negativo); 0 = a metà
   */
  bendShift: number
  /**
   * Solo sulla carta disegnata: il risultato di un gruppo combinato, tracciato in mm sulla carta
   * (model/combine.ts). Si disegna al posto di `path`
   */
  combined?: string
  /**
   * Angoli arrotondati dei singoli punti di un tracciato (shape = 'path'): indice del segmento del
   * punto → raggio in mm (model/pathEdit.ts). `radius` arrotonda invece tutta la forma
   */
  corners?: Record<string, number>
  /** Il riquadro segue l'altezza di un testo; assente o null: no */
  fitText?: FitText | null
}

/** Forma delle caselle di una griglia */
export type GridCell = 'square' | 'circle' | 'hex' | 'triangle' | 'diamond' | 'path'

/**
 * Griglia di caselle uguali (una plancia, un tracciato a punti, una mappa a esagoni), disegnata
 * dentro il riquadro: a zoom 100% la griglia più grande che ci sta senza deformare le caselle.
 * Vedi model/grid.ts.
 */
export interface GridLayer extends LayerBase {
  type: 'grid'
  cell: GridCell
  rows: number
  columns: number
  /** Larghezza della casella rispetto all'altezza (quadrata, tonda, rombo): 1 = uguali */
  cellRatio: number
  /**
   * Misura fissa della casella in mm: la griglia prende la misura che ne risulta, con l'angolo in
   * alto a sinistra fermo. Esagoni: da lato a lato; triangoli: il lato (conta solo w).
   * null: la casella si ricava dalla misura della griglia
   */
  cellSize: { w: number; h: number } | null
  /** Esagoni con la punta in alto (pointy) o con un lato in alto (flat) */
  orientation: 'pointy' | 'flat'
  /**
   * Rotazione della forma di ogni casella intorno al suo centro, in gradi: gira solo il contorno,
   * non il posto delle caselle né il loro contenuto
   */
  cellRotation: number
  /** Forma delle caselle per cell = 'path': tracciato SVG in coordinate 0-1 della casella */
  cellPath: string
  /**
   * Caselle a incastro: esagoni ad alveare, cerchi e quadrati sfalsati di mezza casella, triangoli
   * alternati, rombi che si toccano sui lati
   */
  interlock: boolean
  /** Spazio tra le caselle in mm; con rowGap è solo quello tra le colonne */
  gap: number
  /** Spazio tra le righe in mm, se diverso da quello tra le colonne; null = gap */
  rowGap: number | null
  /** Spazio tra le caselle e il bordo della griglia, in mm */
  padding: number
  /** Misura: 1 (100%) riempie il riquadro, meno la rimpicciolisce, di più la ingrandisce */
  zoom: number
  /** Posizione della griglia nel riquadro quando non lo riempie */
  alignX: LayoutAlign
  alignY: LayoutAlign
  /** Taglia ciò che esce dal riquadro */
  clip: boolean
  /** Raggio degli angoli delle caselle in mm (non per i cerchi) */
  radius: number
  /** Riempimento e contorno delle caselle */
  fill: string | null
  stroke: Stroke | null
  /** Sfondo della griglia, dietro e tra le caselle, e il suo bordo */
  background: string | null
  border: Stroke | null
  /** Raggio degli angoli dello sfondo in mm */
  backgroundRadius: number
  /**
   * Nome del gruppo, tra i `groups` della griglia, che si ripete in ogni casella: disegnato
   * com'è nella prima, spostato nelle altre. Dentro valgono {cell.index}, {cell.row},
   * {cell.column}, {cell.count} e {cell.random}. Vuoto: caselle vuote
   */
  content: string
  /** Il gruppo del contenuto resta centrato sulla prima casella */
  centered: boolean
  /** Il contenuto di ogni casella (anche quello delle regole) è tagliato alla forma della casella */
  clipCells: boolean
  /**
   * I gruppi della griglia: il contenuto delle caselle e quelli delle regole. Coordinate sulla
   * carta, come i figli di un gruppo; non si disegnano da soli, solo nelle caselle
   */
  groups: GroupLayer[]
  /** Solo sulla carta disegnata: il gruppo del contenuto legato a ogni casella, in ordine */
  cells?: GroupLayer[]
  /**
   * Regole delle caselle, in ordine: dove la condizione è vera la casella cambia riempimento,
   * contorno, raggio o si nasconde. Una regola dopo prevale su una prima
   */
  cellRules: CellRule[]
  /** Solo sulla carta disegnata: l'aspetto di ogni casella dopo le regole, in ordine */
  looks?: CellLook[]
  /** Sul tavolo di gioco di Stella i giocatori scrivono nelle caselle (doppio clic) */
  writable?: boolean
}

/**
 * Una regola delle caselle di una griglia. Le proprietà assenti restano come le dà la griglia
 * (o una regola prima); null toglie il riempimento o il contorno
 */
export interface CellRule {
  /** Condizione, una formula con {cell.index}, {cell.row}, {cell.column} e i campi della carta */
  when: string
  fill?: string | null
  stroke?: Stroke | null
  radius?: number
  /** La casella non si disegna, né il suo contenuto né il suo snap point */
  hidden?: boolean
  /**
   * Valori dei livelli del contenuto delle caselle, per nome: il valore principale (il testo, la
   * sorgente dell'immagine, il colore della forma), scritto come una formula
   */
  values?: Record<string, string>
  /** Nome di un gruppo della griglia che prende il posto del contenuto in queste caselle */
  content?: string
  /** Il gruppo della regola resta centrato sulla prima casella */
  centered?: boolean
  /** Sul tavolo di gioco si scrive in queste caselle (true) o no (false), qualunque sia la griglia */
  writable?: boolean
}

/** Come si disegna una casella sulla carta */
export interface CellLook {
  fill: string | null
  stroke: Stroke | null
  radius: number
  hidden: boolean
  /** Sul tavolo di gioco ci si scrive */
  writable?: boolean
}

export type GroupLayout = 'none' | 'row' | 'column' | 'grid'
/** Operazione tra le forme di un gruppo combinato (model/combine.ts) */
export type GroupCombine = 'none' | 'union' | 'intersect' | 'subtract' | 'exclude'
export type LayoutAlign = 'start' | 'center' | 'end'

export interface GroupLayer extends LayerBase {
  type: 'group'
  clip: boolean
  /**
   * Le forme del gruppo si disegnano come una sola: unione, intersezione, differenza (dalla forma
   * in fondo, la base, si tolgono le altre) o esclusione. Il risultato ha l'aspetto della base;
   * gli altri livelli si disegnano sopra. Con combine, clip non conta
   */
  combine: GroupCombine
  /** Raggio in mm degli angoli del risultato di una combinazione; 0 = angoli vivi */
  radius: number
  children: Layer[]
  /** Disposizione automatica dei figli dentro il riquadro del gruppo */
  layout: GroupLayout
  /** Spazio tra i figli in mm */
  gap: number
  /** Colonne della griglia */
  columns: number
  /** Posizione del contenuto nel riquadro, lungo la riga o la colonna */
  justify: LayoutAlign
  /** Allineamento di ciascun figlio nell'altra direzione */
  alignItems: LayoutAlign
  /** Quante volte ripetere i figli: un numero o un campo, come {forza} */
  repeat: string
}

/**
 * Valore della carta senza rappresentazione: non si disegna, ma il suo risultato si può usare
 * come {nome} nelle formule e nei testi degli altri livelli.
 */
export interface ValueLayer extends LayerBase {
  type: 'value'
  value: string
  /** Valore nelle altre lingue (lingua → valore), con fonte fissa; come `texts` dei testi */
  values?: Record<string, string>
}

/**
 * Snap point di Tabletop Simulator in un punto qualsiasi: nell'editor è un mirino, nelle stampe
 * e nelle immagini non si vede. Il punto è il centro del riquadro; `snap` c'è sempre.
 */
export interface SnapLayer extends LayerBase {
  type: 'snap'
}

export type Layer =
  TextLayer | ImageLayer | ShapeLayer | GridLayer | GroupLayer | ValueLayer | SnapLayer
export type LayerType = Layer['type']

export type CardShape = 'rect' | 'ellipse' | 'hexagon' | 'path'
export type ShapeRotation = 0 | 90 | 180 | 270
export const isShapeRotation = (v: unknown): v is ShapeRotation =>
  v === 0 || v === 90 || v === 180 || v === 270

/**
 * Tipo di componente disegnato dal template: cambia le parole dell'interfaccia (una faccia di dado,
 * un segnalino) e l'oggetto proposto in Tabletop Simulator. Assente vale carta.
 */
export type ComponentKind = 'card' | 'token' | 'tile' | 'board' | 'die' | 'standee' | 'page'
export const COMPONENT_KINDS: ComponentKind[] = [
  'card',
  'token',
  'tile',
  'board',
  'die',
  'standee',
  'page'
]
/** I tipi dei componenti del gioco: tutti tranne la pagina, che fa parte dei documenti */
export const GAME_KINDS: ComponentKind[] = COMPONENT_KINDS.filter((k) => k !== 'page')
export const isComponentKind = (v: unknown): v is ComponentKind =>
  typeof v === 'string' && (COMPONENT_KINDS as string[]).includes(v)
/** Il tipo di un template, carta se non è indicato */
export const kindOf = (t: Pick<Template, 'kind'> | null | undefined): ComponentKind =>
  t?.kind ?? 'card'
/**
 * Pedina: una sagoma da tenere in piedi, su fondo trasparente. Il retro non si disegna: è il
 * fronte specchiato, così stampando le due facce, ritagliandole e incollandole combaciano
 */
export const isStandee = (t: Pick<Template, 'kind'> | null | undefined): boolean =>
  kindOf(t) === 'standee'
/** Faccia di dado o pagina: ha solo il fronte, il retro non si disegna e non si stampa */
export const hasNoBack = (t: Pick<Template, 'kind'> | null | undefined): boolean =>
  kindOf(t) === 'die' || kindOf(t) === 'page'
/**
 * Pagina di un documento avanzato: un set di pagine è un documento, non un componente del gioco,
 * e resta fuori da esportazione dei componenti, Tabletop Simulator, tavolo e statistiche
 */
export const isPage = (t: Pick<Template, 'kind'> | null | undefined): boolean =>
  kindOf(t) === 'page'
/** Il set è un documento avanzato: il suo template è una pagina */
export const isPageSet = (
  set: { template: string },
  templates: readonly Pick<Template, 'kind' | 'name'>[]
): boolean => isPage(templates.find((t) => t.name === set.template))
/** Il retro si disegna con i livelli del fronte: retro uguale al fronte, non per pedine e dadi */
export const backIsFront = (
  t: Pick<Template, 'kind' | 'backFromFront'> | null | undefined
): boolean => !!t?.backFromFront && !isStandee(t) && !hasNoBack(t)

export interface ManualGuides {
  x: number[]
  y: number[]
  /** Guide bloccate: sulla tela non si trascinano; si spostano solo dalle proprietà */
  locked?: boolean
}

/**
 * La fustella di un pezzo di scatola: il template con questo campo è la grafica di quel pezzo.
 * L'editor la disegna sopra i livelli come guida fissa; in stampa il contorno ritaglia.
 */
export interface TemplateNet {
  /** Il nome della scatola in Materiali */
  box: string
  /** I pezzi della fustella, affiancati nel template: uno, o due per fondo e coperchio */
  pieces: {
    piece: string
    /** Dove sta il pezzo nel template, e quanto è grande, in mm */
    x: number
    y: number
    width: number
    height: number
    /** Contorno da tagliare e pieghe, come tracciati SVG nelle misure del pezzo */
    cut: string
    folds: string
    /** I lati: riquadro nel template e verso in cui si leggono (gradi) */
    panels: { id: string; x: number; y: number; w: number; h: number; turn: number }[]
  }[]
}

export interface Template {
  name: string
  /** La fustella, se il template è la grafica di un pezzo di scatola */
  net?: TemplateNet
  /** Nome del file in templates/ senza estensione, se diverso dal nome; non si salva */
  file?: string
  /** File in templates/ prima di una rinomina non ancora salvata; non si salva */
  origin?: string
  /** Tipo di componente; assente vale carta */
  kind?: ComponentKind
  /**
   * Tipo di dado, solo per kind = 'die': decide la forma della faccia e quante righe fanno un dado.
   * Assente vale d6. Un derivato lo prende sempre dal base, come le misure
   */
  die?: DieType
  /**
   * Retro uguale al fronte (non specchiato): il retro si disegna con i livelli del fronte e i
   * livelli del retro restano da parte. I segnalini nuovi nascono così, con il lucchetto chiuso
   */
  backFromFront?: boolean
  /**
   * Solo in memoria, nelle facce di d4 legate ai dati: i livelli del fronte già legati alle righe
   * dello spicchio in basso a sinistra e di quello in basso a destra. Non si salva
   */
  wedges?: [Layer[], Layer[]]
  width: number
  height: number
  bleed: number
  safeMargin: number
  cornerRadius: number
  /** Forma della carta rifilata; assente vale rettangolo (con cornerRadius) */
  shape?: CardShape
  /** Contorno per shape = 'path': tracciato SVG in coordinate 0-1 rispetto alla carta */
  shapePath?: string
  /**
   * Rotazione della forma in gradi (0, 90, 180, 270): ruota solo il contorno, non il contenuto.
   * Con 90 e 270 la forma è disegnata nel riquadro con i lati scambiati e poi girata: l'editor
   * scambia anche larghezza e altezza della carta, così un esagono con un lato in alto diventa
   * con la punta in alto. Assente vale 0
   */
  shapeRotation?: ShapeRotation
  /** Forma specchiata in orizzontale o in verticale, dopo la rotazione; solo il contorno */
  shapeFlipH?: boolean
  shapeFlipV?: boolean
  /** Guide manuali dell'editor in mm: linee verticali (x) e orizzontali (y) */
  guides?: ManualGuides
  /** Campo che dà il nome alle carte nelle anteprime dei set; null usa la prima colonna */
  labelField?: string | null
  /** Tag di Tabletop Simulator, separati da virgole, anche con {campi} */
  ttsTags?: string
  front: Layer[]
  back: Layer[]
  /**
   * Template derivato: nome del template base. front e back sono allora il risultato della
   * risoluzione (base più `changes`), e nel file si scrivono solo le differenze.
   */
  extends?: string
  changes?: TemplateChanges
  /**
   * Derivato che è una variante del suo base: nella barra laterale non compare da solo, e la
   * carta lo sceglie tra le varianti del template del set, con le miniature
   */
  variant?: boolean
  /** Posto della variante tra quelle del suo base, da 1; senza: dopo le altre, nell'ordine dei file */
  variantOrder?: number
}

/** Proprietà del template che un derivato può cambiare; le misure della carta no */
export const INHERITABLE_TEMPLATE_KEYS = [
  'kind',
  'bleed',
  'safeMargin',
  'cornerRadius',
  'shape',
  'shapePath',
  'shapeRotation',
  'shapeFlipH',
  'shapeFlipV',
  'guides',
  'labelField',
  'ttsTags',
  'backFromFront'
] as const
export type InheritableTemplateKey = (typeof INHERITABLE_TEMPLATE_KEYS)[number]

/** Livello che esiste solo nel derivato, con il posto in cui si inserisce tra quelli del base */
export interface AddedLayer {
  side: Side
  /** Gruppo ereditato che lo contiene; assente: al primo livello del lato */
  parent?: string
  /** Livello dopo il quale viene nella lista (cioè subito sotto); assente: in cima */
  after?: string
  layer: Layer
}

/** Differenze di un template derivato dal suo base */
export interface TemplateChanges {
  template?: Partial<Pick<Template, InheritableTemplateKey>>
  /** Nome del livello del base → proprietà cambiate, ognuna sostituita per intero */
  layers?: Record<string, Record<string, unknown>>
  added?: AddedLayer[]
}

/** Valore principale di ogni tipo di livello: è la colonna che porta il nome del livello */
export const PRIMARY_PROPERTY: Record<LayerType, string> = {
  text: 'text',
  image: 'src',
  shape: 'fill',
  grid: 'fill',
  group: 'visible',
  value: 'value',
  snap: 'visible'
}

/** I livelli valore non hanno riquadro: non si disegnano, non si selezionano sulla carta */
export const isDrawn = (l: Layer): boolean => l.type !== 'value'

/** I livelli dentro un livello: i figli di un gruppo, i gruppi di una griglia; null per gli altri */
export function innerLayers(l: Layer): Layer[] | null {
  if (l.type === 'group') return l.children
  if (l.type === 'grid') return l.groups
  return null
}

/** Il livello con altri livelli dentro; una griglia tiene solo i gruppi */
export function withInner(l: Layer, inner: Layer[]): Layer {
  if (l.type === 'group') return { ...l, children: inner }
  if (l.type === 'grid')
    return { ...l, groups: inner.filter((c): c is GroupLayer => c.type === 'group') }
  return l
}
