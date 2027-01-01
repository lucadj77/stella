import type { GameGlance } from './tableFollow'
import type { OpenPoint } from './model/openPoints'
import type {
  NetAsk,
  NetGame,
  NetHostEvent,
  NetPerson,
  NetPointer,
  NetRole,
  NetView
} from './tableNet'
import type { SharedLibrary } from './model/sharedLibrary'
import type { TableCard } from './table'
import type { UpdateChannel, UpdateInfo, UpdateMode } from './update'
import type { UsageState } from './usage'
import type {
  DeletedContent,
  DeletedItem,
  LoadedProject,
  LoadedSet,
  ProjectFont,
  PrintedState,
  ProjectFile,
  ProjectVersion,
  Sheet
} from './project'
import type { Template } from './model/template'
import type { Variables } from './model/variables'
import type { Localization } from './model/language'
import type { NumberSettings } from './model/numberFormat'
import type { SheetInspection } from './dataCheck'
import type { BookletResult, BookletSheet } from './booklet'
import type { Message } from './messages'
import type { SkillKind } from './skill'
import type { PlaytestCatalog, PlaytestLang } from './playtest'

/** Esito dei controlli prima di registrare un playtest */
export interface PlaytestCheck {
  /** Cartella del progetto in Saved Objects di TTS */
  exportFolder: string
  /** Il progetto è stato esportato per TTS (in Saved Objects o in export/tts) */
  exported: boolean
  /** Componenti del progetto riconosciuti sul tavolo aperto, per set */
  sets: { name: string; count: number }[]
  /** Oggetti sul tavolo (mazzi e sacchetti contano uno) */
  objects: number
}

export interface PlaytestStatus {
  recording: boolean
  name?: string
  /** ISO */
  started?: string
  moves?: number
}

/** Un'IA sta lavorando sul progetto: vedi main/project/agentLock.ts */
export interface AgentLock {
  since: string
  note?: string
}
/** Un'altra Stella che ha aperto lo stesso progetto */
export interface OpenElsewhere {
  /** Il nome del computer; vuoto se è un'altra finestra su questo */
  host: string
  user?: string
  /** Ha modifiche non salvate */
  dirty: boolean
}
import type {
  ExportContext,
  ExportJob,
  ExportProfiles,
  ExportProgress,
  ExportResult,
  TtsCloudFile,
  Scene
} from './export'
import type { IconifySet } from './iconify'
import type {
  ImageHit,
  ImageSearchOptions,
  ImageSearchResult,
  ImageSource,
  OpenverseKeyStatus,
  PolyHavenSize
} from './imageSearch'
import type {
  AssetsUpdate,
  Sources,
  CatalogUpdate,
  FontCatalog,
  SystemFontFamily,
  FontVariant,
  IconCatalog,
  IconCollection,
  IconImport
} from './library'

export type Theme = 'system' | 'light' | 'dark'

export interface RecentProject {
  folder: string
  name: string
  /** Ultima apertura, in millisecondi */
  openedAt: number
  /** La cartella non c'è più o non contiene il file di progetto */
  missing: boolean
  /** Immagine della prima carta come data URL */
  thumbnail?: string
  /** Il progetto è collegato a StellaSync (ha il registro della sincronizzazione) */
  synced?: boolean
  /** Ci sono modifiche non salvate da recuperare (Stella si è chiusa senza salvarle) */
  unsaved?: boolean
}

/** API esposta dal preload al renderer come window.api */
export interface BackupSettings {
  /** Cartella dei backup; vuota per quella di base (Documenti/Stella/Backup) */
  folder: string
  /** Backup automatico all'apertura del progetto */
  auto: boolean
  /** Quanti backup automatici tenere per progetto */
  keep: number
}

/** StellaSync: quando sincronizzare, su questo dispositivo */
export interface SyncSettings {
  /** all'apertura del progetto */
  onOpen: boolean
  /** poco dopo ogni salvataggio */
  afterSave: boolean
  /** ogni N minuti mentre il progetto è aperto (0 = mai) */
  everyMinutes: number
  /** alla chiusura del progetto o dell'app */
  onClose: boolean
  /** copie di sicurezza su Drive: alla prima sincronizzazione del giorno o della settimana */
  backups: 'day' | 'week' | 'off'
  /** quante copie tenere per progetto */
  keep: number
  /**
   * anche le cartelle che Stella non usa (copie fatte a mano, materiale di lavoro): di base no,
   * perché rallentano sincronizzazione e copie di sicurezza
   */
  allFolders: boolean
}

export interface SyncStatus {
  /** questa versione di Stella può collegarsi a Google */
  available: boolean
  signedIn: boolean
  email?: string
  /** il progetto aperto si sincronizza */
  project?: { name: string; lastSync?: string; lastBackup?: string }
}

export interface SyncReport {
  uploaded: number
  downloaded: number
  removed: number
  /** [file, copia di Drive tenuta accanto] */
  conflicts: Array<[string, string]>
  errors: Array<[string, string]>
  /** nome della copia di sicurezza fatta in questa sincronizzazione */
  backup?: string
  /** sono cambiati file del progetto sul computer: va ricaricato */
  changedLocal: boolean
}

export interface SyncProgress {
  folder: string
  phase: 'sync' | 'backup'
  done: number
  total: number
}

export interface SyncRemoteItem {
  id: string
  name: string
  modified: string
}

/** Copia sul dispositivo rispetto a Drive: uguale, Drive più recente, modifiche locali, entrambe */
export type SyncCopyState = 'same' | 'remote' | 'local' | 'both'

/** Progetto di StellaSync già presente sul dispositivo */
export interface SyncLocalCopy {
  /** cartella su Drive */
  id: string
  folder: string
  /** null: confronto non riuscito (per esempio senza rete) */
  state: SyncCopyState | null
}

export interface BackupItem {
  file: string
  name: string
  /** Data del backup, in millisecondi */
  date: number
  /** Dimensione dello zip, senza le immagini che condivide con gli altri backup */
  size: number
  auto: boolean
  /** Nome dato al backup, per ricordare che cosa contiene */
  label?: string
}

/** Che cosa c'è per rimettere in piedi un progetto che non si apre (src/main/project/rescue.ts) */
export interface ProjectRescue {
  /** Copia del file di progetto com'era prima dell'ultimo salvataggio, con la sua data (ms) */
  copy: { date: number } | null
  /** Backup del progetto, dal più recente */
  backups: BackupItem[]
  /** Cartella dei backup, se c'è */
  backupFolder: string | null
}

export interface BackupState {
  /** Cartella dei backup del progetto aperto */
  folder: string
  /** Cartella di base, quando settings.folder è vuota */
  defaultFolder: string
  settings: BackupSettings
  items: BackupItem[]
  /** Spazio occupato da tutti i backup del progetto, immagini comprese */
  totalSize: number
}

/** Un file esportato di un documento, con il percorso dentro export/docs/ */
export interface DocExportFile {
  path: string
  data: string | Uint8Array
}

/**
 * Un documento da esportare nella finestra nascosta (comando stella export-doc): il testo e quel
 * che serve a disegnarlo. Per il PDF la pagina restituisce l'HTML, che il processo principale stampa.
 */
export interface DocRenderInput {
  /** Nome del progetto, per le variabili di sistema */
  project: string
  /** Autore e versione del progetto, per {project.author} e {project.version} */
  author?: string
  version?: string
  name: string
  text: string
  kind: 'pdf' | 'html' | 'md' | 'docx'
  sets: LoadedSet[]
  templates: Template[]
  assets: string[]
  fonts: ProjectFont[]
  styles: Record<string, string>
  variables: Variables
  /** Lingua delle carte del documento, se non è la principale */
  localization?: Localization
  /** Lingue e formati dei numeri del progetto */
  numbers?: NumberSettings
}

/** File di un documento esportato, con i dati binari in base64 per passare tra i processi */
export interface DocRenderFile {
  path: string
  text?: string
  base64?: string
}

/** Voce del menu dell'app desktop, costruita dal renderer (che conosce lingua e stato) */
export interface AppMenuItem {
  /** Comando mandato al renderer quando si sceglie la voce */
  id?: string
  label?: string
  /** Ruolo standard di Electron (copia, incolla, esci…) al posto di un comando */
  role?: string
  type?: 'separator'
  /** Scorciatoia da mostrare */
  accelerator?: string
  /** La scorciatoia la gestisce già il renderer: il menu la mostra soltanto */
  showOnly?: boolean
  enabled?: boolean
  /** Voce nascosta: serve solo per una seconda scorciatoia */
  visible?: boolean
}

export interface AppMenu {
  label: string
  items: AppMenuItem[]
}

/** Che cosa contiene lo ZIP di un progetto intero (src/main/project/projectZip.ts) */
export interface ProjectZipSummary {
  /** Nome del progetto (da stella.json) */
  name: string
  /** Nome proposto per la cartella in cui estrarlo */
  folderName: string
  sets: string[]
  templates: number
  documents: number
  notes: number
  images: number
  fonts: number
  /** File dei dati, se c'è nello ZIP */
  dataFile: string | null
  /** Tutti i file */
  files: number
  /** È lo zip di un backup (le immagini stanno fuori): si ripristina, non si importa */
  backup?: boolean
}

/** StellaSync: sincronizzazione dei progetti con Google Drive */
export interface SyncApi {
  status(): Promise<SyncStatus>
  /** apre il browser per l'accesso a Google; restituisce l'indirizzo dell'account */
  signIn(page: { ok: string; fail: string }): Promise<string>
  signOut(): Promise<void>
  settings(): Promise<SyncSettings>
  saveSettings(s: SyncSettings): Promise<void>
  /** il progetto aperto comincia a sincronizzarsi */
  attach(name: string): Promise<SyncReport>
  run(): Promise<SyncReport>
  detach(): Promise<void>
  projects(): Promise<SyncRemoteItem[]>
  /** quali di queste cartelle sono progetti di StellaSync, e se sono allineati con Drive */
  copies(folders: string[]): Promise<SyncLocalCopy[]>
  /** scarica un progetto di StellaSync in una cartella nuova dentro parent */
  download(id: string, name: string, parent: string): Promise<string>
  backups(): Promise<SyncRemoteItem[]>
  /** scarica una copia di sicurezza come progetto nuovo dentro parent */
  restore(id: string, name: string, parent: string): Promise<string>
  onProgress(cb: (p: SyncProgress) => void): () => void
  /**
   * Solo nella versione web in un normale browser: i progetti nello spazio del sito che non sono
   * su Drive (andrebbero persi con «Esci e cancella tutto»)
   */
  unsyncedInBrowser?(): Promise<string[]>
  /**
   * Solo nella versione web in un normale browser: scollega Google, ritira il permesso e cancella
   * tutto ciò che il sito ha salvato (progetti nello spazio del sito, impostazioni, recenti)
   */
  wipe?(): Promise<void>
}

export interface Api {
  /** StellaSync: nell'app per computer e in quella per tablet e telefono */
  sync?: SyncApi
  /** Versione web (src/web): alcune funzioni ci sono solo nell'app desktop */
  readonly isWeb: boolean
  /** App per tablet e telefono (Capacitor): versione web dentro un'app installata */
  readonly mobileApp?: boolean
  /** App per tablet e telefono: file scaricati da iCloud prima di aprire un progetto */
  onLoadProgress?(cb: (p: { done: number; total: number } | null) => void): () => void
  /** Apre la guida in una finestra a parte, alla sezione data; manca dove non ci sono finestre
   * (app per tablet e telefono) */
  openGuideWindow?(anchor?: string): void
  /** Solo nel web: URL di un file sotto assets/; nell'app desktop c'è il protocollo gc-asset:// */
  assetUrl?(path: string): string
  chooseProjectFolder(): Promise<string | null>
  /**
   * Copia o sposta la cartella del progetto aperto in una cartella scelta dall'utente (nuova o
   * vuota). Restituisce la cartella nuova, o null se l'utente annulla. Solo nell'app desktop.
   */
  relocateProject(
    mode: 'copy' | 'move',
    /** Testi della finestra di scelta, nella lingua dell'interfaccia */
    text: { title: string; button: string; copy: string }
  ): Promise<string | null>
  /**
   * Rinomina la cartella del progetto aperto, accanto a dov'è, con il nome dato (senza spazi e
   * caratteri vietati: vedi model/projectName.ts). Restituisce la cartella nuova. Solo nell'app
   * desktop: nel browser restituisce null.
   */
  renameProjectFolder(name: string): Promise<string | null>
  /** Progetti aperti di recente, dal più recente */
  recentProjects(): Promise<RecentProject[]>
  /** Toglie un progetto dall'elenco dei recenti; la cartella non si tocca */
  removeRecentProject(folder: string): Promise<void>
  /**
   * Mette l'esempio Meraviglie in Documenti/Stella (se non c'è già) e ne restituisce la cartella,
   * da aprire con loadProject: quello semplice è incluso nell'app, quello completo si scarica dal
   * sito (src/shared/example.ts)
   */
  prepareExampleProject(lang: string, kind?: 'simple' | 'full'): Promise<string>
  /**
   * Salva la miniatura del progetto aperto (folder) disegnando il template dato (già legato ai
   * valori della carta); con onlyIfStale non ridisegna una miniatura fatta con lo stesso template
   * e lo stesso contesto. Non fa nulla se nel frattempo si è aperto un altro progetto.
   */
  saveThumbnail(
    folder: string,
    template: Template,
    context: ExportContext,
    onlyIfStale: boolean
  ): Promise<void>
  /** Cartella proposta per i progetti nuovi */
  defaultProjectsFolder(): Promise<string>
  /** Crea un progetto vuoto in <parent>/<nome> e ne restituisce la cartella */
  /**
   * Crea un progetto; con `existing` il file dei dati è una copia di quel file (.xlsx, .ods, .csv)
   * invece di un file nuovo
   */
  createProject(
    name: string,
    parent: string,
    data?: 'xlsx' | 'ods',
    existing?: string
  ): Promise<string>
  /** Sceglie un file di dati che c'è già (.xlsx, .ods, .csv); null se l'utente annulla */
  chooseDataFile(): Promise<string | null>
  loadProject(folder: string): Promise<LoadedProject>
  /**
   * Percorso di una cartella o di un file lasciato cadere sulla finestra. Nell'app desktop viene
   * dal file; nel web dalla cartella (handle, da chiedere durante l'evento drop), che diventa una
   * delle cartelle concesse. null se non si può sapere.
   */
  droppedPath(drop: { file: File | null; handle: FileSystemHandle | null }): Promise<string | null>
  /** Che cosa c'è nel percorso lasciato cadere: un progetto Stella, uno Tabletop Creator o altro */
  inspectDropped(path: string): Promise<{ folder: string; kind: 'stella' | 'ttc' | null }>
  /**
   * Il progetto con cui è stata aperta l'app (doppio clic su un file .stella), una volta sola;
   * null se è partita normalmente
   */
  launchProject(): Promise<string | null>
  /**
   * Lo ZIP con tutto il progetto aperto, com'è salvato sul disco: l'app desktop chiede dove
   * metterlo, il web lo scrive in export/. Restituisce il file, o null se annullato
   */
  exportProjectZip(): Promise<string | null>
  /** Che cosa contiene lo ZIP; null se non è il progetto di Stella (per esempio un pacchetto) */
  inspectProjectZip(data: Uint8Array): Promise<ProjectZipSummary | null>
  /** Estrae lo ZIP di un progetto nella cartella nuova parent/name; restituisce la cartella */
  extractProjectZip(data: Uint8Array, parent: string, name: string): Promise<string>
  /** Un file .stella aperto mentre l'app è già avviata (macOS) */
  onOpenProjectRequest(cb: (folder: string) => void): () => void
  /** Salva il template nel progetto aperto */
  saveTemplate(template: Template): Promise<void>
  /** Sposta il file del template in deleted/ nel progetto; restituisce il nuovo percorso */
  deleteTemplate(file: string): Promise<string | null>
  /** Scrive la nota notes/<name>.md; con oldName diverso la rinomina */
  saveNote(name: string, text: string, oldName?: string): Promise<void>
  /** Sposta la nota in deleted/ */
  deleteNote(name: string): Promise<void>
  /** Scrive il documento docs/<name>.md; con oldName diverso lo rinomina */
  saveDocument(name: string, text: string, oldName?: string): Promise<void>
  /** Sposta il documento in deleted/ */
  deleteDocument(name: string): Promise<void>
  /** Scrive il tavolo tables/<name>.table; con oldName diverso lo rinomina */
  saveTable(name: string, text: string, oldName?: string): Promise<void>
  /** Sposta il tavolo in deleted/ */
  deleteTable(name: string): Promise<void>
  /** Rilegge dal disco i profili dei bot (tables/bot/*.bot) */
  listBots(): Promise<{ name: string; text: string }[]>
  /** Scrive il profilo tables/bot/<name>.bot; con oldName diverso lo rinomina */
  saveBot(name: string, text: string, oldName?: string): Promise<void>
  /** Sposta il profilo in deleted/ */
  deleteBot(name: string): Promise<void>
  /** Scrive playtest/<name>.jsonl e playtest/<name>.md (il tavolo di Stella) */
  writePlaytest(name: string, jsonl: string, md: string): Promise<void>
  /** Cambia nome a un playtest (riassunto, log ed eventi grezzi) */
  renamePlaytest(from: string, to: string): Promise<void>
  /** Sposta un playtest in deleted/ */
  deletePlaytest(name: string): Promise<void>
  /** I log dei playtest (playtest/*.jsonl), dal più recente: per confrontare le partite */
  readPlaytestLogs(): Promise<{ name: string; text: string }[]>
  /** Le partite salvate del tavolo (games/*.json), le più recenti prima */
  listTableGames(): Promise<({ name: string; savedAt: string } & GameGlance)[]>
  /** Il testo di games/<name>.json */
  readTableGame(name: string): Promise<string>
  /** Scrive games/<name>.json */
  saveTableGame(name: string, text: string): Promise<void>
  /** Scrive in export/docs/ i file esportati di un documento; restituisce la cartella */
  exportDocumentFiles(files: DocExportFile[]): Promise<string>
  /** PDF di una pagina HTML autonoma (solo desktop) */
  documentPdf(html: string): Promise<Uint8Array>
  /** Lo stesso PDF a libretto sul foglio scelto, in ordine di stampa (solo desktop) */
  documentBooklet(html: string, sheet: BookletSheet): Promise<BookletResult>
  /** Mostra il PDF della pagina HTML in una finestra dell'app, com'è stampato (solo desktop) */
  previewDocumentPdf(html: string, title: string): Promise<void>
  /** Cestino del progetto: elementi in deleted/, il contenuto di uno, e togliere i ripristinati */
  listDeleted(): Promise<DeletedItem[]>
  readDeleted(file: string): Promise<DeletedContent>
  dropDeleted(files: string[]): Promise<void>
  /**
   * Salva i fogli modificati e, se cambiati i set, il file di progetto. Con keepParts rifiuta
   * (save.needsRewrite) di riscrivere tutto un xlsx che perderebbe grafici e simili.
   */
  saveData(changes: {
    file?: ProjectFile
    sheets: Sheet[]
    removed?: string[]
    keepParts?: boolean
  }): Promise<{ rewritten: boolean }>
  /** Rilegge il progetto aperto senza backup: serve per i dati cambiati fuori da Stella */
  reloadData(): Promise<LoadedProject>
  /** Controlla file dati: com'è fatto ogni foglio del file dati del progetto aperto */
  inspectData(): Promise<SheetInspection[]>
  /** Sceglie un altro file di dati e ne legge i fogli, per importarne uno in un set; null se annullato */
  chooseImportFile(): Promise<{ file: string; sheets: Sheet[] } | null>
  /** Chiamato quando il file dati cambia fuori da Stella; nel browser non arriva mai */
  onDataFileChanged(cb: () => void): () => void
  /**
   * Chiamato quando template, documenti, note, tavoli o il file del progetto cambiano fuori da
   * Stella (un'altra persona sulla stessa cartella condivisa): i percorsi cambiati, dalla cartella
   * del progetto. Nel browser non arriva mai
   */
  onProjectFilesChanged(cb: (files: string[]) => void): () => void
  /** Chiamato quando un'altra Stella ha lo stesso progetto aperto, o quando non lo ha più (null) */
  onOpenElsewhere(cb: (other: OpenElsewhere | null) => void): () => void
  /** Ingrandimento di tutta l'interfaccia, 1 = 100% */
  setUiZoom(factor: number): void
  /** Tema chiaro, scuro o quello del sistema: vale anche per menu e controlli nativi */
  setTheme(theme: Theme): void
  /** Controlli prima di registrare un playtest su Tabletop Simulator (solo desktop) */
  playtestCheck(catalog: PlaytestCatalog, ttsFolder: string): Promise<PlaytestCheck>
  /** Avvia la registrazione del playtest; lo stato arriva anche a onPlaytestStatus */
  playtestStart(
    catalog: PlaytestCatalog,
    ttsFolder: string,
    lang: PlaytestLang
  ): Promise<PlaytestStatus>
  /** "Fine test": scrive log e riassunto; restituisce il riassunto */
  playtestStop(): Promise<{ name: string; text: string } | null>
  playtestStatus(): Promise<PlaytestStatus>
  /** Riscrive log e riassunto dagli eventi registrati; null se gli eventi non ci sono */
  playtestRegenerate(
    name: string,
    catalog: PlaytestCatalog,
    lang: PlaytestLang
  ): Promise<string | null>
  onPlaytestStatus(cb: (s: PlaytestStatus) => void): () => void
  /** Apre il log (jsonl) o mostra il riassunto nella cartella */
  openPlaytestFile(name: string, what: 'log' | 'folder'): Promise<void>
  /** Il tavolo di gioco in rete: questo computer fa da host (solo app desktop) */
  /** pin: il codice che chi entra deve dare ('' o assente = nessuno) */
  tableNetStart(projectName: string, pin?: string): Promise<TableNetInfo>
  /** Apre il collegamento pubblico (ripetitore di Stella, o cloudflared se non risponde) */
  tableNetTunnel(): Promise<TableNetPublic>
  /** cloudflared c'è già (installato o scaricato da Stella): se no il link pubblico lo scarica */
  tableNetHasTunnel(): Promise<boolean>
  /** Smette di aspettare il link pubblico che Cloudflare non attiva */
  tableNetTunnelCancel(): Promise<void>
  tableNetStop(): Promise<void>
  tableNetPublish(game: NetGame, views: Record<string, NetView>): void
  /** La faccia nascosta di un pezzo a chi la sta guardando */
  tableNetFace(id: string, piece: string, card: TableCard): void
  /** La faccia chiesta da un ospite (evento faceWanted), come SVG senza HTML, o null */
  tableNetFaceDone(id: number, svg: string | null): void
  /** L'host indica un punto del tavolo (Tab) agli ospiti */
  tableNetPoint(pointer: NetPointer): void
  tableNetNotice(id: string | null, text: string): void
  /** Una domanda a un ospite per un'automazione della sua mossa; ask null = non vale più */
  tableNetAsk(id: string, ask: NetAsk | null, askId?: string): void
  tableNetChange(id: string, change: { name?: string; color?: string; role?: NetRole }): void
  onTableNet(cb: (e: NetHostEvent) => void): () => void
  /** Esporta immagini, PDF o Tabletop Simulator; l'avanzamento arriva a onExportProgress */
  runExport(job: ExportJob, context: ExportContext): Promise<ExportResult>
  cancelExport(): void
  /** File della cartella del progetto su Steam Cloud che nessun oggetto esportato usa più */
  ttsCloudUnused(project: string): Promise<TtsCloudFile[]>
  /** Cancella da Steam Cloud i file scelti; restituisce quanti */
  ttsCloudDelete(project: string, files: TtsCloudFile[]): Promise<number>
  onExportProgress(cb: (p: ExportProgress) => void): () => void
  chooseExportFolder(current: string): Promise<string | null>
  /** Ricorda le opzioni di esportazione nel file di progetto */
  saveExportProfiles(profiles: ExportProfiles): Promise<void>
  /** Cartelle predefinite: export/ del progetto e Saved Objects di Tabletop Simulator */
  defaultExportFolders(): Promise<{ export: string; tts: string }>
  showFolder(path: string): Promise<string>
  /** Catalogo di una raccolta di icone inclusa nell'app (game-icons.net, Kenney) */
  iconCatalog(collection: IconCollection): Promise<IconCatalog>
  /** Copia le icone in assets/icons/ (o assets/images/) e ne registra la licenza */
  importIcons(collection: IconCollection, items: IconImport[]): Promise<AssetsUpdate>
  /** Aggiorna dalla rete il catalogo di game-icons.net o dei font Google */
  updateCatalog(which: 'game-icons' | 'google-fonts'): Promise<CatalogUpdate>
  /** Collezioni di Iconify, con licenza (serve la rete) */
  iconifyCollections(): Promise<IconifySet[]>
  /** Nomi e categorie delle icone di una collezione di Iconify */
  iconifyCollection(
    prefix: string
  ): Promise<{ icons: string[]; categories: Record<string, string[]> }>
  /** Id "prefisso:nome" delle icone di Iconify trovate, in una collezione o in tutte */
  iconifySearch(query: string, prefix?: string): Promise<string[]>
  /** SVG delle icone di Iconify, per id */
  iconifySvgs(ids: string[]): Promise<Record<string, string>>
  /** Scrive le icone di Iconify in assets/icons/ (o assets/images/) e ne registra la licenza */
  importIconifyIcons(items: IconImport[]): Promise<AssetsUpdate>
  /** Elenco dei font Google incluso nell'app */
  fontCatalog(): Promise<FontCatalog>
  /** Scarica le varianti di un font Google in assets/fonts/<famiglia>/ */
  downloadFont(family: string, variants: FontVariant[]): Promise<AssetsUpdate>
  /** Font installati sul computer, per famiglia */
  systemFonts(): Promise<SystemFontFamily[]>
  /** Copia i file di un font installato in assets/fonts/<famiglia>/ */
  copySystemFont(family: string): Promise<AssetsUpdate>
  /**
   * Copia in assets/<to> (di base images, vedi imagesTarget) immagini scelte dal computer; null se
   * l'utente annulla
   */
  addImages(to?: string): Promise<AssetsUpdate | null>
  /**
   * Copia in assets/<to> immagini trascinate nella finestra; `paths` sono i loro percorsi in assets/.
   * `from`: dove sono sul computer, se si sa; un file che sta già in una cartella condivisa del
   * progetto non si copia (3.4)
   */
  dropImages(
    files: { name: string; data: Uint8Array }[],
    to?: string,
    from?: (string | null)[]
  ): Promise<{ update: AssetsUpdate; paths: string[] }>
  /** Cartelle condivise su questo computer: nome → percorso (3.4); solo nell'app per computer */
  sharedFolders?(): Promise<Record<string, string>>
  /**
   * Sceglie una cartella del computer da usare come cartella condivisa; `name` è il nome proposto
   * (quello già dato a quella cartella, o il suo nome sul disco). null se l'utente annulla
   */
  chooseSharedFolder?(): Promise<{ path: string; name: string } | null>
  /** Collega (path) o scollega (null) una cartella condivisa su questo computer */
  setSharedFolder?(name: string, path: string | null): Promise<Record<string, string>>
  /** Le cartelle condivise del progetto aperto, anche se non ancora salvate: rifà l'elenco degli asset */
  setProjectSharedFolders(names: string[]): Promise<AssetsUpdate>
  /** Copia nel progetto (assets/<to>) file delle cartelle condivise; restituisce i percorsi nuovi */
  copySharedToProject(
    paths: string[],
    to?: string
  ): Promise<{ update: AssetsUpdate; paths: string[] }>
  /**
   * La libreria di stili e variabili di una cartella condivisa del progetto (3.5); null se la
   * cartella non si trova. `writable` è false quando si vede solo la copia dentro il progetto
   */
  readSharedLibrary(name: string): Promise<{ library: SharedLibrary; writable: boolean } | null>
  /**
   * Scrive la libreria di una cartella condivisa e vi copia le immagini del progetto che le sue
   * variabili usano (percorsi sotto assets/); restituisce quelle copiate e l'elenco degli asset
   */
  writeSharedLibrary(
    name: string,
    library: SharedLibrary,
    images: string[]
  ): Promise<{ copied: string[]; update: AssetsUpdate }>
  /** Mette nella libreria il pacchetto di un template, con la sua impronta; restituisce la libreria */
  sendLibraryTemplate(
    name: string,
    template: string,
    data: Uint8Array,
    print: string
  ): Promise<SharedLibrary>
  /** Il pacchetto di un template della libreria, da importare; null se non c'è */
  readLibraryTemplate(
    name: string,
    template: string
  ): Promise<{ name: string; data: Uint8Array } | null>
  /** Mostra un'immagine del progetto o di una cartella condivisa nel Finder / in Esplora file */
  revealAsset?(path: string): Promise<void>
  /** I byte di file sotto assets/, per i pacchetti di template e set */
  readAssetFiles(paths: string[]): Promise<{ path: string; data: Uint8Array }[]>
  /**
   * Scrive file sotto assets/ importati da un pacchetto; `replaced` sono immagini del progetto
   * che vanno nel cestino perché un file con un altro nome le sostituisce
   */
  writeAssetFiles(
    files: { path: string; data: Uint8Array }[],
    replaced: string[],
    sources: Sources
  ): Promise<AssetsUpdate>
  /** Salva un pacchetto (.zip); restituisce dove, null se l'utente annulla */
  savePackage(kind: 'template' | 'set', name: string, data: Uint8Array): Promise<string | null>
  /** Sceglie un pacchetto da importare; null se l'utente annulla */
  openPackage(): Promise<{ name: string; data: Uint8Array } | null>
  /** Lo ZIP di un template pronto incluso nell'app (shared/readyTemplates.ts), in en o it */
  readyTemplate(id: string, lang: string): Promise<{ name: string; data: Uint8Array }>
  /** Sceglie un documento di Word (.docx) da importare nei Documenti; null se l'utente annulla */
  openWordFile(): Promise<{ name: string; data: Uint8Array } | null>
  /** Sposta immagini di assets/ nel cestino del progetto (deleted/assets/) */
  trashImages(paths: string[]): Promise<AssetsUpdate>
  /** Sposta immagini in una cartella sotto assets/ ('' per la radice), creandola se manca */
  moveImages(
    paths: string[],
    folder: string
  ): Promise<{ update: AssetsUpdate; moves: { from: string; to: string }[] }>
  /** Rimette al loro posto immagini del cestino (DeletedItem.file) */
  restoreImages(files: string[]): Promise<{ update: AssetsUpdate; paths: string[] }>
  /** Scarica un'immagine da internet in assets/images/<name> e ne ricorda l'indirizzo */
  downloadImage(
    url: string,
    name: string,
    to?: string
  ): Promise<{ update: AssetsUpdate; path: string }>
  /** Cerca immagini libere in Openverse, Poly Haven o al Met (serve la rete) */
  searchImages(
    source: ImageSource,
    query: string,
    opts?: ImageSearchOptions
  ): Promise<ImageSearchResult>
  /** Categorie delle texture di Poly Haven, con il loro numero */
  polyHavenCategories(): Promise<[string, number][]>
  /** Anteprima di un'immagine trovata, come data URL (null se non si riesce) */
  /** Anteprima come data URL; flat: per Poly Haven il file piatto a 1k invece della sfera */
  imageThumb(hit: ImageHit, flat?: boolean): Promise<string | null>
  /** Scarica un'immagine trovata in assets/<cartella>/ e ne registra autore e licenza */
  importSearchedImage(
    hit: ImageHit,
    name: string,
    to?: string,
    size?: PolyHavenSize
  ): Promise<{ update: AssetsUpdate; path: string }>
  /** Chiave di Openverse di questo computer */
  openverseKeyStatus(): Promise<OpenverseKeyStatus>
  /** Registra una chiave di Openverse con l'email dell'utente */
  openverseRegister(email: string): Promise<OpenverseKeyStatus>
  /** Dimentica la chiave di Openverse su questo computer */
  openverseForget(): Promise<void>
  /** Riscarica dallo stesso indirizzo un'immagine scaricata con downloadImage */
  redownloadImage(path: string): Promise<AssetsUpdate>
  /** Toglie dalla cache le immagini collegate (https://...), che si riscaricano al bisogno */
  forgetRemoteImages(urls: string[]): Promise<void>
  /** Scrive i punti aperti del progetto (notes/points.json) e li restituisce come sono stati scritti */
  savePoints(points: OpenPoint[]): Promise<OpenPoint[]>
  /** Scrive l'immagine di presentazione (PNG) in export/, con un nome libero, e dà il percorso */
  savePromoImage(data: Uint8Array): Promise<string>
  /** Stampa in PDF la pagina con la fustella della scatola, in export/, e dà il percorso */
  saveTuckBox(html: string, name: string): Promise<string>
  /** Scrive i crediti in export/credits.txt e restituisce il percorso */
  saveCredits(text: string): Promise<string>
  /** Sceglie una cartella qualsiasi, partendo da current */
  chooseFolder(current?: string): Promise<string | null>
  /** Backup del progetto aperto e impostazioni */
  backups(): Promise<BackupState>
  /** Crea subito un backup del progetto aperto (dei file salvati), con un nome se c'è */
  createBackup(label?: string): Promise<BackupItem>
  /** Cambia il nome di un backup del progetto aperto (vuoto lo toglie) */
  labelBackup(file: string, label: string): Promise<BackupItem>
  saveBackupSettings(settings: BackupSettings): Promise<BackupState>
  /**
   * Estrae un backup in una cartella nuova accanto al progetto e ne restituisce il percorso. Nel
   * web la cartella in cui estrarlo (parent) la sceglie l'utente.
   */
  restoreBackup(file: string, parent?: string): Promise<string>
  /** Copia del file di progetto e backup di un progetto che non si apre, senza aprirlo */
  projectRescue(folder: string): Promise<ProjectRescue>
  /** Rimette la copia al posto del file di progetto rovinato (che resta come <nome>.damaged) */
  restoreProjectFileCopy(folder: string): Promise<void>
  /**
   * Estrae un backup del progetto `folder` (che non si apre) in una cartella nuova accanto al
   * progetto e ne restituisce il percorso. Nel web la cartella `parent` va scelta prima.
   */
  restoreProjectBackup(folder: string, file: string, parent?: string): Promise<string>
  /** Sceglie dal disco lo zip di un backup. Solo nell'app desktop: nel browser null */
  chooseBackupFile(): Promise<string | null>
  /** Estrae lo zip di backup scelto con chooseBackupFile in una cartella nuova dentro `parent` */
  restoreBackupFile(file: string, parent: string): Promise<string>
  /** Il progetto com'era in un backup del progetto aperto, per confrontarlo */
  backupVersion(file: string): Promise<ProjectVersion>
  /** Schede di un foglio Google condiviso con chiunque abbia il link */
  fetchGoogleSheet(link: string): Promise<Sheet[]>
  /** Impronte delle carte dell'ultima esportazione, se ce n'è una */
  readPrinted(): Promise<PrintedState | null>
  savePrinted(state: PrintedState): Promise<void>
  /** Cartella proposta per un progetto Tabletop Creator convertito */
  defaultTtcTarget(source: string): Promise<string>
  /** Converte un progetto Tabletop Creator in un progetto nuovo; l'originale non si modifica */
  importTtc(options: TtcImportOptions): Promise<TtcImportResult>
  /** Script .nde di una cartella nanDECK, con la scelta proposta */
  scanNandeck(source: string): Promise<NandeckScriptInfo[]>
  /** Cartella proposta per un gioco nanDECK convertito */
  defaultNandeckTarget(source: string): Promise<string>
  /** Converte gli script scelti di un gioco nanDECK in un progetto nuovo; l'originale non si modifica */
  importNandeck(options: NandeckImportOptions): Promise<NandeckImportResult>
  /** File di Dextrous in una cartella: progetto, layout e immagini trovati e quelli che mancano */
  scanDextrous(source: string, project?: string): Promise<DextrousScan>
  /** Cartella proposta per un progetto Dextrous convertito */
  defaultDextrousTarget(source: string, title: string): Promise<string>
  /** Converte un progetto Dextrous in un progetto nuovo; i file di origine non si modificano */
  importDextrous(options: DextrousImportOptions): Promise<DextrousImportResult>
  /** Come lanciare il comando stella su questo computer; ready è falso se va prima compilato */
  stellaCommand(): Promise<{ command: string; ready: boolean }>
  /** L'ultima versione pubblicata, se è più recente di questa; null anche senza rete */
  checkForUpdate(): Promise<UpdateInfo | null>
  /** Canale degli aggiornamenti scelto in Impostazioni (Stabile o Beta) */
  updateChannel(): Promise<UpdateChannel>
  setUpdateChannel(channel: UpdateChannel): Promise<void>
  /** Conteggio d'uso dichiarato: stato (null dove non c'è), acceso o spento, conta questo avvio */
  usageStatus(): Promise<UsageState | null>
  setUsage(enabled: boolean): Promise<void>
  countUsage(lang: string): Promise<boolean>
  /** Se questa installazione si aggiorna da sola (setup di Windows, AppImage, Mac in una cartella scrivibile) */
  updateMode(): Promise<UpdateMode>
  /** Scarica la versione e riavvia l'app aggiornata; il progresso arriva a onUpdateProgress */
  installUpdate(version: string): Promise<void>
  onUpdateProgress(cb: (p: number) => void): () => void
  /** Versione dell'app, per esempio 1.2.0-beta.1 */
  appVersion(): Promise<string>
  /** Scrive la skill in <cartella>/stella/SKILL.md e ne restituisce il percorso */
  /** Scarica da GitHub la skill della versione installata (non è dentro l'app) */
  downloadSkill(kind?: SkillKind): Promise<string>
  /** Scrive la skill in <cartella>/<nome della skill>/SKILL.md e ne restituisce il percorso */
  saveSkill(folder: string, text: string, kind?: SkillKind): Promise<string>
  /** Cartella proposta per salvare la skill: quella delle skill di Claude Code, se c'è */
  skillsFolder(): Promise<string>
  /** Progetto aperto (null alla chiusura) e modifiche non salvate, per `stella begin` */
  setAppState(folder: string | null, dirty: boolean): Promise<void>
  /** Chiamato quando un'IA inizia (con il blocco) o finisce (null) di lavorare sul progetto */
  onAgentLock(cb: (lock: AgentLock | null) => void): () => void
  /** Toglie il blocco lasciato da un'IA che non ha chiuso il lavoro */
  unlockAgent(): Promise<void>
  /**
   * Chiamato quando si chiude la finestra (o si esce dall'app) con modifiche non salvate: la
   * chiusura è sospesa finché il renderer non chiama closeWindow()
   */
  onCloseRequest(cb: () => void): () => void
  /** Chiude la finestra (o esce dall'app) dopo che onCloseRequest ha chiesto cosa fare */
  closeWindow(): void
  /** Copia delle modifiche non salvate del progetto, nella cartella dell'app (vedi recovery.ts) */
  writeRecovery(folder: string, json: string): Promise<void>
  /** La copia lasciata da una chiusura sbagliata, con la data (ms); null se non c'è */
  readRecovery(folder: string): Promise<{ at: number; json: string } | null>
  clearRecovery(folder: string): Promise<void>
  /** Imposta il menu dell'app desktop (nel web non c'è) */
  setAppMenu(menus: AppMenu[]): void
  /** Chiamato quando si sceglie una voce del menu dell'app, con il suo id */
  onMenuCommand(cb: (id: string) => void): () => void
  /** Solo nella finestra nascosta che disegna le esportazioni */
  exportPage: ExportPageApi
}

export interface ExportPageApi {
  onContext(cb: (c: ExportContext) => void): void
  onScene(cb: (id: number, scene: Scene) => void): void
  /** La pagina è pronta a ricevere le scene */
  ready(): void
  /** Scena disegnata, o errore */
  shown(id: number, error?: string): void
  /** La pagina sta ancora lavorando alla scena */
  alive(id: number): void
}

export interface NandeckScriptInfo {
  /** Percorso relativo alla cartella del gioco, con / */
  path: string
  /**
   * deck: uno script che disegna carte; copy: una copia o una versione vecchia; print: uno
   * script di stampa; include: un file usato con INCLUDE da altri script
   */
  kind: 'deck' | 'copy' | 'print' | 'include'
  /** Scelto all'inizio: solo gli script deck */
  selected: boolean
  lines: number
}

export interface NandeckImportOptions {
  /** Cartella del gioco nanDECK */
  source: string
  /** Cartella nuova (o vuota) del progetto Stella */
  target: string
  /** Script da convertire, come in NandeckScriptInfo.path */
  scripts: string[]
  /** Lingua della nota "Import nanDECK" */
  language: string
  /** Nome del progetto; vuoto = il nome della cartella del gioco */
  name?: string
}

export interface NandeckImportResult {
  folder: string
  templates: number
  sets: number
  cards: number
  /** Immagini copiate in assets */
  images: number
  /** Immagini usate dagli script che non sono nella cartella del gioco */
  missingImages: string[]
  fonts: string[]
  /** Caratteri usati che questo computer non ha (vuoto se non si sa) */
  missingFonts?: string[]
  /** Righe degli script non convertite: sono elencate nella nota */
  skipped: number
  /** Conversioni approssimate */
  notes: Message[]
  /** Nome della nota scritta nel progetto */
  note: string
}

export interface DextrousScan {
  /** JSON di progetti trovati nella cartella, relativi con / */
  projects: string[]
  /** Il progetto letto */
  project: string
  title: string
  components: {
    name: string
    kind: string
    cards: number
    /** Layout del fronte e del retro (se ha un layout suo): id e nome se il file c'è */
    layouts: { side: 'front' | 'back'; id: string; found: string | null }[]
  }[]
  /** Cartelle di immagini di Dextrous ('' = senza cartella), con le immagini trovate */
  folders: { name: string; images: number; found: number; missing: string[] }[]
  /** JSON di layout trovati nella cartella */
  layoutFiles: { file: string; id: string; name: string }[]
  /** ZIP con immagini trovati */
  zips: string[]
  /** Immagini disponibili (sciolte e negli ZIP) */
  images: number
  /** Ciò che non si converte del tutto, con i file trovati finora */
  notes: Message[]
}

export interface DextrousImportOptions {
  /** Cartella con i file scaricati da Dextrous */
  source: string
  /** Il JSON del progetto, come in DextrousScan.projects; assente: il primo */
  project?: string
  /** Cartella nuova (o vuota) del progetto Stella */
  target: string
  /** Nome del progetto; vuoto = il titolo in Dextrous */
  name?: string
}

export interface DextrousImportResult {
  folder: string
  templates: number
  sets: number
  cards: number
  /** Immagini copiate in assets */
  images: number
  missingImages: string[]
  /** Componenti importati senza layout (template vuoto) */
  missingLayouts: string[]
  fonts: string[]
  notes: Message[]
}

export interface TtcImportOptions {
  /** Cartella del progetto Tabletop Creator */
  source: string
  /** Cartella nuova (o vuota) del progetto Stella */
  target: string
  /** Cartella in cui cercare le icone della libreria che non sono nei cataloghi dell'app */
  iconFolder?: string
}

export interface TtcImportResult {
  folder: string
  templates: number
  sets: number
  cards: number
  assets: number
  variables: number
  /** Cose non convertite o convertite in modo approssimato */
  notes: Message[]
  /** Icone della libreria prese dai cataloghi dell'app (game-icons.net, Kenney) */
  libraryIcons: number
  /** Icone della libreria non trovate, come categoria/nome */
  missingIcons: string[]
  /** Caratteri usati dai testi, da installare nel sistema se mancano */
  fonts: string[]
}

/** Il tavolo in rete avviato: gli indirizzi a cui gli ospiti si collegano */
export interface TableNetInfo {
  port: number
  local: string
  lan: string[]
  /** Il server dà anche la pagina del tavolo (la versione web è nell'app) */
  servesPage: boolean
  tunnel: string | null
  /** La pagina per gli ospiti del link pubblico, se non è quella del server (ripetitore) */
  tunnelPage?: string | null
  /** La versione di chi ospita non è più sul sito: gli ospiti ricevono una pagina più nuova */
  tunnelOutdated?: boolean
  people: NetPerson[]
}

/** Il link pubblico aperto: l'indirizzo per gli ospiti e la pagina da cui lo aprono */
export interface TableNetPublic {
  url: string
  /** null = la pagina la dà il server del tavolo (tunnel) */
  page: string | null
  outdated: boolean
}
