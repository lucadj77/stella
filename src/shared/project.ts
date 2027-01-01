// Formato di progetto Stella: vedi docs/formato.md

import type { OpenPoint } from './model/openPoints'
import type { Template } from './model/template'
import type { Message } from './messages'
import type { ExportProfiles } from './export'
import type { Sources } from './library'
import type { LexiconEntry } from './model/lexicon'
import type { SavedBox, SavedPromo } from './materials'
import type { Variables } from './model/variables'
import type { ListOrder } from './model/order'
import type { NumberStyle } from './model/numberFormat'
import type { SetColors } from './model/setColors'
import type { SavedGeneration, SetGenerator } from './model/generate'

export const PROJECT_FILE = 'stella.json'
/** Nomi del file dei progetti creati quando l'app si chiamava Naibi e, prima, GameCreator */
export const LEGACY_PROJECT_FILES = ['naibi.json', 'gamecreator.json']
export const FORMAT_VERSION = 1
/**
 * Estensione del file che apre il progetto con un doppio clic: l'app desktop lo scrive nella
 * cartella del progetto (src/main/project/launcher.ts). stella.json non si può associare all'app,
 * perché è un .json come tanti.
 */
export const LAUNCHER_EXT = '.stella'

export interface SetDefinition {
  /** Nome del set, mostrato nell'interfaccia */
  name: string
  /** Nome del template (file templates/<template>.json) */
  template: string
  /** Foglio del file dati che contiene le carte; se assente, uguale a name */
  sheet?: string
  /**
   * Colonna del foglio con il numero di copie di ogni componente; assente: `amount`. Serve a chi
   * parte da un foglio suo, con le copie in una colonna dal nome diverso
   */
  copies?: string
  /** Colonne nascoste nella tabella e nei campi della carta */
  hiddenColumns?: string[]
  /** Mostra anche i livelli fissi e con formula, in sola lettura */
  showComputed?: boolean
  /**
   * Proprietà dei livelli fissate nei campi della carta (colonne livello.proprietà): restano
   * visibili sotto il loro campo anche con i dettagli chiusi
   */
  pinnedProperties?: string[]
  /** Colori della tabella secondo il valore di uno o più campi: solo una vista */
  colors?: SetColors
  /** Nome del set nelle altre lingue del progetto, per codice della lingua */
  names?: Record<string, string>
  /**
   * Seme dei numeri a caso del set: RAND, RANDBETWEEN, {cell.random} e DEAL nelle formule, e la
   * generazione a caso. Assente: i numeri di base, sempre uguali. Il tasto Rigenera lo cambia.
   */
  seed?: number
  /** Ultima generazione a caso (Strumenti > Genera), per rigenerare con un altro seme */
  generator?: SetGenerator
  /** Generazioni salvate con un nome (Strumenti > Genera): richiamarle compila la finestra */
  generations?: SavedGeneration[]
}

/**
 * Copertina del progetto nella schermata di ingresso: un'immagine del progetto (il nome con cui
 * la si richiama, come nei livelli immagine) o un componente, scritto come nei documenti senza
 * card: (`Personaggi/3?side=back`, `Personaggi/nome=Strega`); assente vale la prima carta del
 * primo set. `{ set, row, side }` è la forma della 1.9.0-beta.8, che si legge ancora.
 */
export type ProjectCover =
  { image: string } | { card: string } | { set: string; row: number; side?: 'front' | 'back' }

export interface ProjectFile {
  formatVersion: number
  name: string
  /** Autore e versione del gioco, per {project.author} e {project.version} */
  author?: string
  version?: string
  cover?: ProjectCover
  /** Percorso relativo del file dati (.xlsx, .ods o .csv) */
  dataFile: string
  sets: SetDefinition[]
  /**
   * Stili di testo: nome → attributi del markup, per esempio "keyword": "weight=700 color=green".
   * heading1, heading2 e note esistono sempre e si possono ridefinire.
   */
  styles?: Record<string, string>
  /** Variabili del progetto: nome → definizione (docs/specifica.md, 6.1) */
  variables?: Variables
  /** Ultime opzioni usate per ogni tipo di esportazione */
  export?: ExportProfiles
  /** Ordine scelto a mano di template, stili e variabili nella barra laterale; assente: alfabetico */
  order?: ListOrder
  /** Link del foglio Google da cui si importano i dati dei set */
  googleSheet?: string
  /** Stella non scrive nel file dati: i dati si modificano solo fuori (per esempio in Excel) */
  dataReadOnly?: boolean
  /**
   * Lingue del progetto, come codici (it, en, pt-BR): la prima è la principale. I testi tradotti
   * stanno nelle colonne `campo@lingua` (vedi model/language.ts)
   */
  languages?: string[]
  /** Nome del progetto nelle altre lingue, per codice della lingua */
  names?: Record<string, string>
  /**
   * Come si scrivono i numeri sulle carte nella lingua principale (vedi model/numberFormat.ts);
   * assente: 1234.5, con il punto
   */
  numberFormat?: NumberStyle
  /** Come si scrivono i numeri nelle altre lingue; assente: come si usa in quella lingua */
  numberFormats?: Record<string, NumberStyle>
  /**
   * Cartella sotto assets/ dove vanno le immagini nuove (scelte, trascinate, scaricate); assente:
   * images
   */
  imagesFolder?: string
  /**
   * Cartelle di immagini condivise con altri progetti, per nome (docs/specifica.md, 3.4): dove
   * stanno lo dicono le impostazioni di ogni computer
   */
  sharedFolders?: string[]
  /**
   * Stili e variabili presi dalla libreria di una cartella condivisa o mandati lì (3.5): per
   * cartella e per nome, l'impronta della definizione com'era nella libreria in quel momento.
   * Serve solo a dire quando la libreria è andata avanti: il progetto tiene la sua copia
   */
  library?: LibraryLinks
  /**
   * Il lessico del gioco: le parole da usare e quelle da non usare al loro posto, per il controllo
   * del lessico fra carte e regolamento (model/lexicon.ts)
   */
  lexicon?: LexiconEntry[]
  /** Le scatole e le fascette tenute nel progetto (area Materiali) */
  boxes?: SavedBox[]
  /** Le immagini promozionali tenute nel progetto (area Materiali) */
  promos?: SavedPromo[]
}

/** Cartella condivisa → i nomi collegati alla sua libreria, con l'impronta di allora */
export type LibraryLinks = Record<
  string,
  {
    styles?: Record<string, string>
    variables?: Record<string, string>
    templates?: Record<string, string>
  }
>

export interface Sheet {
  name: string
  /** Nome del foglio nel file dati, se il set è stato rinominato e non ancora salvato */
  origin?: string
  headers: string[]
  /** Righe come testo, nello stesso ordine di headers */
  rows: string[][]
}

export interface LoadedSet extends SetDefinition {
  /** Foglio collegato, null se non presente nel file dati */
  data: Sheet | null
}

export interface LoadedProject {
  folder: string
  file: ProjectFile
  sets: LoadedSet[]
  /** Fogli del file dati non collegati a nessun set */
  unusedSheets: string[]
  /** Contenuto dei fogli non collegati: un set nuovo può riprenderli */
  unusedData: Sheet[]
  /** Fogli nel file dati all'ultima lettura o salvataggio: quelli che nessuno usa più si tolgono */
  diskSheets?: string[]
  /** Template letti da templates/ */
  templates: Template[]
  /** File sotto assets/, percorsi relativi, e delle cartelle condivise ("@Base/spada.png") */
  assets: string[]
  /** Cartelle condivise del progetto che su questo computer non si trovano */
  sharedMissing?: string[]
  /** Font sotto assets/fonts/, da registrare prima di disegnare */
  fonts: ProjectFont[]
  /** Provenienza e licenza dei file importati dall'app (assets/sources.json) */
  sources: Sources
  /** Note del progetto, da notes/*.md */
  notes: ProjectNote[]
  /** Documenti del progetto (regolamento, sell sheet…), da docs/*.md: vedi model/document.ts */
  documents?: ProjectNote[]
  /** I tavoli di gioco (tables/*.table): lo schema del tavolo, una riga per elemento */
  tables?: ProjectNote[]
  /** I profili dei bot del tavolo (tables/bot/*.bot): le regole con cui gioca un posto */
  bots?: ProjectNote[]
  /** I punti aperti, da notes/points.json (si veda model/openPoints) */
  points?: OpenPoint[]
  /** Riassunti dei playtest registrati, da playtest/*.md, dal più recente */
  playtests?: ProjectNote[]
  /** Cosa toglie dal file dati il primo salvataggio dei dati (solo .xlsx) */
  dataFileLosses?: DataFileLoss[]
  warnings: Message[]
}

/** Oggetti di un file dati .xlsx che Stella non sa riscrivere */
export type DataFileLoss = 'charts' | 'pivotTables' | 'slicers' | 'macros' | 'externalLinks'

/** Una versione del progetto da confrontare con quella di adesso */
export type ProjectVersion = Pick<LoadedProject, 'file' | 'sets' | 'templates'> & {
  documents?: ProjectNote[]
  tables?: ProjectNote[]
  /** Chi ha fatto il backup e su quale computer, se il backup lo dice */
  by?: BackupAuthor
}

/** Chi ha fatto un backup: l'utente del computer e il nome del computer */
export interface BackupAuthor {
  user?: string
  host?: string
}

/** Impronte delle carte esportate, per set (vedi model/compare.ts); date in millisecondi */
export interface PrintedState {
  date: number
  sets: Record<string, string[]>
}

/** Un elemento del cestino del progetto (deleted/) */
export interface DeletedItem {
  /** Nome del file in deleted/; per le immagini `assets/<data e ora>/<percorso in assets>` */
  file: string
  kind: 'template' | 'note' | 'document' | 'sheet' | 'image'
  /** Nome del template, della nota, del documento o del foglio; percorso dell'immagine */
  name: string
  /** Quando è stato eliminato, ISO */
  date: string
  /** Colonne di un foglio */
  columns?: string[]
}

export type DeletedContent =
  | { kind: 'template'; template: Template }
  | { kind: 'note'; name: string; text: string }
  | { kind: 'document'; name: string; text: string }
  | { kind: 'sheet'; sheet: Sheet }

/** Una nota del progetto (notes/<name>.md) o un documento (docs/<name>.md) */
export interface ProjectNote {
  name: string
  text: string
}

/**
 * Nome di una nota o di un documento: è anche il nome del file, senza caratteri vietati nei nomi
 * di file
 */
export function isValidNoteName(name: string): boolean {
  return /^[^\\/:*?"<>|.][^\\/:*?"<>|]*$/.test(name) && name.trim() === name
}

export const FONT_EXTENSIONS = ['.ttf', '.otf', '.woff', '.woff2']

/** Un file di font del progetto, con i dati letti dal file */
export interface ProjectFont {
  /** Percorso sotto assets/ */
  path: string
  family: string
  /** Peso, o intervallo "100 900" per i font variabili */
  weight: string
  style: 'normal' | 'italic'
}
