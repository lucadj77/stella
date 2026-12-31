import { AMOUNT, NEW_COPIES, copiesColumn, guessCopiesColumn } from '../../shared/model/copies'
import AdvancedDocumentDialog from './components/AdvancedDocumentDialog'
import { freeTemplateName } from '../../shared/model/names'
import { pageDocument } from '../../shared/model/pageDocument'
import { onImagesFolderChange, setImagesFolderState } from './components/imagesFolder'
import { onSharedFoldersChange, setSharedFoldersState } from './components/sharedFolders'
import SharedMissingBanner from './components/SharedMissingBanner'
import AiToolsDialog from './components/AiToolsDialog'
import Menu, { type MenuEntry, type MenuItem } from './components/Menu'
import { useContextMenu } from './components/useContextMenu'
import { findUsages } from '../../shared/model/usages'
import { botFits, parseBot } from '../../shared/tableBot'
import { newBotText } from '../../shared/botEdit'
import { tableFileSchema } from '../../shared/tableCheck'
import type { UsagesNav } from './components/UsagesSection'
import AgentLockOverlay from './components/AgentLockOverlay'
import HelpDialog from './components/HelpDialog'
import Tour, { TourOffer } from './components/Tour'
import GuidedPathView from './components/GuidedPath'
import { GUIDED_PATHS, type PathGo, type PathId } from './components/guidedPaths'
import {
  loadTourState,
  loadSeenSections,
  PROJECT_TOUR,
  saveSeenSections,
  saveTourState,
  SECTION_TOURS,
  sectionToShow,
  WELCOME_TOUR,
  type TourSection,
  type TourState
} from './components/tourSteps'
import VideoButton from './components/VideoButton'
import { useCurrentVideos } from './videoScreen'
import BackupDialog from './components/BackupDialog'
import SyncDialog, { DriveProjectsDialog, SyncLine } from './sync/SyncDialog'
import SyncButton from './sync/SyncButton'
import { useStellaSync } from './sync/useStellaSync'
import GoogleSheetsDialog, { type SheetImport } from './components/GoogleSheetsDialog'
import TrashDialog from './components/TrashDialog'
import ManageDialog from './manage/ManageDialog'
import ImportPackageDialog from './package/ImportPackageDialog'
import { exportPackage, readPackage, type OpenedPackage } from './package/packageZip'
import { linkTemplate } from '../../shared/model/sharedLibrary'
import ImportProjectZipDialog, { type OpenedProjectZip } from './package/ImportProjectZipDialog'
import { planImport, type ConflictChoice } from '../../shared/model/package'
import {
  lastManageTab,
  onOpenManage,
  openManage,
  storeManageTab,
  type ManageActions,
  type ManageTab
} from './manage/manageTypes'
import { movedRefs, retargetImageRefs } from '../../shared/model/imageUsage'
import CompareDialog, { type CompareBase } from './components/CompareDialog'
import SharedLibraryDialog from './components/SharedLibraryDialog'
import LibraryUpdatesBanner from './components/LibraryUpdatesBanner'
import {
  isRandomSpec,
  regenerateSheet,
  withSeed,
  type SavedGeneration,
  type SetGenerator
} from '../../shared/model/generate'
import { cardFingerprints, changedCards } from '../../shared/model/compare'
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import type {
  DeletedItem,
  LoadedProject,
  LoadedSet,
  ProjectFile,
  SetDefinition,
  ProjectNote,
  Sheet
} from '../../shared/project'
import { isValidNoteName } from '../../shared/project'
import { messageFromError, msg, type Message } from '../../shared/messages'
import { docxName, importDocx } from '../../shared/import/docx'
import {
  baseOf,
  descendantsOf,
  detach,
  isVariant,
  newDerived,
  rebase,
  rediffDerived,
  reorderVariants,
  resolveTemplates,
  syncDerived,
  variantFamily,
  variantsOf
} from '../../shared/model/inherit'
import VariantsDialog from './components/VariantsDialog'
import { setFor } from './manage/cards'
import { systemOfSet } from '../../shared/model/system'
import type { Side, Template } from '../../shared/model/template'
import { isPageSet, kindOf } from '../../shared/model/template'
import { copyName as freeCopyName } from '../../shared/model/overview'
import { addColumn, isValidSheetName, newSheet } from '../../shared/model/sheet'
import {
  renameInDefinitions,
  renameInSheet,
  renameInTemplate,
  type RefKind,
  type RenameKind
} from '../../shared/model/rename'
import {
  denormalizeTemplate,
  isValidTemplateName,
  normalizeLayer,
  normalizeTemplate,
  walkLayers
} from '../../shared/model/normalize'
import {
  useClosedSections,
  useProjectSections,
  LONG_LIST,
  usePanelCompact,
  usePanelSide,
  usePanelWidth
} from './components/usePanelWidth'
import { useDragReorder } from './components/useDragReorder'
import {
  alphabetical,
  isAlphabetical,
  moveItem,
  orderNames,
  renameInOrder,
  groupList,
  groupNames,
  groupOf,
  setGroup,
  withGroups,
  type GroupKind,
  type ListOrder,
  type OrderKind
} from '../../shared/model/order'
import {
  SetsIcon,
  StylesIcon,
  TemplateIcon,
  VariablesIcon,
  NotesIcon,
  PlaytestIcon,
  DocumentsIcon,
  TablesIcon,
  SyncIcon
} from './components/icons'
import TemplateEditor from './editor/TemplateEditor'
import { NewTemplateDialog, type NewTemplate } from './editor/dialogs'
import { KIND_CORNER } from '../../shared/model/kinds'
import { applyDie, dieSheet, dieStarterLayers } from '../../shared/model/dice'
import { starterLayers } from '../../shared/model/starters'
import { EditVariableContext, SaveVariableContext } from './components/writing'
import { askChoice, askConfirm, confirmKey, showNotice } from './components/confirm'
import ErrorBoundary from './components/ErrorBoundary'
import FirstSteps from './components/FirstSteps'
import { columnLayers } from '../../shared/model/columnTemplate'
import {
  ChangeSheetDialog,
  CopiesDialog,
  DuplicateDialog,
  NewComponentDialog
} from './components/setDialogs'
import { changeSheet, sheetChoices } from '../../shared/model/changeSheet'
import DataCheckDialog from './components/DataCheckDialog'
import ImportSheetDialog from './components/ImportSheetDialog'
import { renameSet } from '../../shared/model/renameSet'
import { sharingSets, syncSharedSheets } from '../../shared/model/sharedSheets'
import { changesData } from '../../shared/model/readOnlyData'
import { renameTemplate } from '../../shared/model/renameTemplate'
import {
  layerRenames,
  renameFieldInSheet,
  renameFieldInTemplate
} from '../../shared/model/renameLayer'
import {
  followInDocuments,
  followInGame,
  followInTables,
  renamedSets,
  type RefSnapshot
} from '../../shared/model/docRefs'
import {
  findInProject,
  isColorHit,
  replaceInProject,
  type FindHit,
  type FindPlace,
  type FindScope
} from '../../shared/model/projectFind'
import ProjectFindDialog from './components/ProjectFindDialog'
import {
  AssetsContext,
  LocalizationContext,
  NumberSettingsContext,
  ProjectCardsContext,
  AllCardsContext,
  ProjectLanguagesContext,
  ProjectColorsContext,
  SaveStyleContext,
  StylesContext,
  VariablesContext,
  assetUrl,
  onAssetsUpdate,
  publishAssetsUpdate,
  SourcesContext
} from './render/assets'
import { usesComponents } from '../../shared/model/bind'
import { imageSize } from './render/imageSize'
import { resolveAsset } from '../../shared/model/assets'
import { useProjectFonts, useRegisterFonts } from './render/fonts'
import VariableDialog from './components/VariableDialog'
import {
  renamedParameters,
  usedColors,
  variableKind,
  type Variable,
  type VariableType,
  type Variables
} from '../../shared/model/variables'
import FormatDialog from './components/FormatDialog'
import { isMacPlatform, platformKeys } from '../../shared/keys'
import ExportToast, { type ExportRun } from './export/ExportToast'
import { runExport, savedOptions } from './export/exportRun'
import type { CutTexts } from '../../shared/cutPlan'
import LanguagesDialog, { type LanguagesChange } from './components/LanguagesDialog'
import ProjectInfoDialog, { type ProjectInfo } from './components/ProjectInfoDialog'
import { localizationOf, projectLanguages } from '../../shared/model/language'
import ImportTtcDialog from './components/ImportTtcDialog'
import ImportNandeckDialog from './components/ImportNandeckDialog'
import ImportDextrousDialog from './components/ImportDextrousDialog'
import StartScreen from './components/StartScreen'
import { thumbnailTemplate } from '../../shared/model/thumbnail'
import UpdateNotice from './components/UpdateNotice'
import { checkForUpdateNow } from './components/updateCheck'
import type { UpdateChannel } from '../../shared/update'
import type { UsageState } from '../../shared/usage'
import Tooltip from './components/Tooltip'
import SidebarPreview from './components/SidebarPreview'
import { useSidebarPreview } from './components/useSidebarPreview'
import NotePanel from './components/NotePanel'
import PlaytestDialog from './components/PlaytestDialog'
import PhysicalPlaytestDialog from './components/PhysicalPlaytestDialog'
import PromoDialog from './promo/PromoDialog'
import OpenPointsDialog, { type PointsTarget } from './components/OpenPointsDialog'
import LexiconDialog from './components/LexiconDialog'
import TuckBoxDialog from './components/TuckBoxDialog'
import ImagePrototypeDialog from './components/ImagePrototypeDialog'
import { openByRow, openCount, type OpenPoint } from '../../shared/model/openPoints'
import PlaytestView from './components/PlaytestView'
import FeedbackDialog from './table/FeedbackDialog'
import { playtestMarkdown, tableRecordFromJsonl, type PlaytestRecord } from '../../shared/playtest'
import { logWithAnswer, parseReplies, type QuestionnaireLink } from '../../shared/feedbackLink'
import { PasteRepliesDialog, SendQuestionsDialog } from './components/QuestionnaireDialogs'
import type { FeedbackAnswer } from '../../shared/table'
import type { TableQuestion } from '../../shared/tableSchema'
import GamesCompareDialog from './components/GamesCompareDialog'
import TableView from './table/TableView'
import PlaytestBar from './components/PlaytestBar'
import { playtestCatalog } from '../../shared/playtestCatalog'
import type { PlaytestStatus } from '../../shared/api'
import DocumentView from './components/DocumentView'
import { useDocuments } from './components/useDocuments'
import { BUILTIN_STYLES, parseAttrs, serializeAttrs } from '../../shared/model/markup'
import { LANGUAGES, useI18n, type Language } from './i18n/context'
import type { MessageKey } from './i18n/en'
import { THEMES, applyTheme, loadTheme } from './theme/theme'
import { setLengthUnit, useLengthUnit } from './units'
import type { HistoryEntry, Place } from './history'
import { samePlace } from './navigation/navigation'
import { useNavigation } from './navigation/useNavigation'
import Sidebar, { type SidebarProps } from './shell/Sidebar'
import TopBar from './shell/TopBar'
import { ComponentHeader } from './shell/ComponentHeader'
import { installLongPress } from './shell/longPress'
import { useWidthClass } from './shell/useWidthClass'
import { VisibleSections } from './shell/areas'
import Resizer from './components/Resizer'
import {
  ComponentsHome,
  DocumentsHome,
  PlaytestHome,
  ProjectHome,
  type HomeActions
} from './home/AreaHomes'
import { menuEntries, type CommandEntry } from './shell/searchEntries'
import CommandSearch from './components/CommandSearch'
import type { EditorChange } from './editor/TemplateEditor'
import { LENGTH_UNITS, type LengthUnit } from '../../shared/model/units'
import type { AgentLock, OpenElsewhere, Theme } from '../../shared/api'
import SetView from './set/SetView'

// finestre usate di rado: si caricano la prima volta che si aprono (la versione web parte prima)
const ExportDialog = lazy(() => import('./export/ExportDialog'))
const PageDocumentExport = lazy(() => import('./export/PageDocumentExport'))

/** Errori di apertura per cui si propone di ripristinare il file di progetto o un backup */
const RESCUE_ERRORS = ['load.emptyProjectFile', 'load.unreadableProjectFile']

const NO_SOURCES = {}
const NO_ASSETS: NonNullable<LoadedProject['assets']> = []
const NO_STYLES: Record<string, string> = {}
/** Da quante voci stili e variabili hanno il campo per filtrarle */
const FILTER_FROM = 12
const NO_VARIABLES: Variables = {}
const UI_ZOOM_KEY = 'uiZoom'
const UI_ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6]
const WEBSITE = 'https://github.com/lucadj77/stella'

/** Copia delle modifiche non salvate, per recuperarle dopo una chiusura sbagliata */
interface RecoverySnapshot {
  version: 1
  file: ProjectFile
  sets: LoadedSet[]
  templates: Template[]
  dirty: string[]
  dirtySheets: string[]
  trashedSheets: string[]
  /** File dei template eliminati da spostare in deleted/ al salvataggio (manca nei recuperi vecchi) */
  trashedTemplates?: string[]
  fileDirty: boolean
}

/** Template eliminato, da spostare nel cestino al salvataggio; tpl null se viene da un recupero */
interface TrashedTemplate {
  file: string
  tpl: Template | null
}

/** Il file del template sul disco (templates/<file>.json), anche se è stato rinominato */
function diskFile(x: Template): string {
  return x.origin ?? x.file ?? x.name
}

/** Attesa dopo l'ultima modifica prima di scrivere il recupero (ms) */
const RECOVERY_DELAY = 3000

/** Ultima scelta di Dati nell'editor, per progetto e template; null: nessun dato */
type EditorData = { set: string; row: number } | null
const EDITOR_DATA_KEY = 'editorData:'

function readEditorData(folder: string): Record<string, EditorData> {
  try {
    return JSON.parse(localStorage.getItem(EDITOR_DATA_KEY + folder) ?? '{}')
  } catch {
    return {}
  }
}

function editorDataFor(folder: string | undefined, template: string): EditorData {
  return folder ? (readEditorData(folder)[template] ?? null) : null
}

function rememberEditorData(folder: string, template: string, data: EditorData): void {
  try {
    const all = readEditorData(folder)
    if (JSON.stringify(all[template] ?? null) === JSON.stringify(data)) return
    if (data) all[template] = data
    else delete all[template]
    localStorage.setItem(EDITOR_DATA_KEY + folder, JSON.stringify(all))
  } catch {
    // preferenza non essenziale
  }
}

function loadUiZoom(): number {
  try {
    const z = Number(localStorage.getItem(UI_ZOOM_KEY))
    return UI_ZOOMS.includes(z) ? z : 1
  } catch {
    return 1
  }
}

/** Stato dei dati per annulla/ripristina */
/** Stato del progetto per ⌘Z: vedi history.ts */
type DataSnapshot = HistoryEntry
const COALESCE_MS = 1200
type Selected = Place
interface UndoStack {
  past: DataSnapshot[]
  future: DataSnapshot[]
  /** Chiave dell'ultimo passo: le modifiche ravvicinate con la stessa chiave si uniscono */
  key?: string
  at: number
}

/** Ridisegna la miniatura per la schermata di ingresso; un errore non disturba il lavoro */
async function updateThumbnail(project: LoadedProject, onlyIfStale: boolean): Promise<void> {
  const cover = project.file.cover
  const image = cover && 'image' in cover ? resolveAsset(cover.image, project.assets) : null
  const size = image?.ok ? await imageSize(assetUrl(image.path)) : null
  const tpl = thumbnailTemplate(project, size ? size.w / size.h : undefined)
  if (!tpl) return
  const context = {
    assets: project.assets,
    fonts: project.fonts,
    styles: project.file.styles ?? {},
    variables: project.file.variables ?? {}
  }
  window.api.saveThumbnail(project.folder, tpl, context, onlyIfStale).catch((e) => console.error(e))
}

function App(): React.JSX.Element {
  const { t, lang, setLang } = useI18n()
  // dimensione dell'interfaccia: ingrandisce testi e controlli insieme, come ⌘+ nel browser
  const [uiZoom, setUiZoom] = useState(loadUiZoom)
  useEffect(() => window.api.setUiZoom(uiZoom), [uiZoom])
  const changeUiZoom = (z: number): void => {
    setUiZoom(z)
    try {
      localStorage.setItem(UI_ZOOM_KEY, String(z))
    } catch {
      // preferenza non essenziale
    }
  }
  // canale degli aggiornamenti; nel browser dice quale versione web è aperta
  const [channel, setChannel] = useState<UpdateChannel | null>(null)
  useEffect(() => {
    window.api.updateChannel().then(setChannel, () => {})
  }, [])
  const changeChannel = (c: UpdateChannel): void => {
    if (window.api.isWeb) {
      // la stabile sta in app/, la beta in beta/, accanto al sito di presentazione
      const here = location.pathname.replace(/[^/]*$/, '').replace(/(app|beta)\/$/, '')
      location.href = `${here}${c === 'beta' ? 'beta' : 'app'}/`
      return
    }
    setChannel(c)
    window.api.setUpdateChannel(c).then(checkForUpdateNow, () => {})
  }
  // conteggio d'uso dichiarato: al primo avvio un messaggio ne spiega lo scopo e lo si può spegnere
  const [usage, setUsageState] = useState<UsageState | null>(null)
  const usageStarted = useRef(false)
  useEffect(() => {
    if (usageStarted.current) return
    usageStarted.current = true
    window.api.usageStatus().then(
      async (s) => {
        if (!s) return
        setUsageState(s)
        if (!s.asked) {
          // chiudere la finestra senza scegliere non decide nulla: niente conteggio, la si rivede
          // al prossimo avvio
          const answer = await askChoice({
            title: t('usage.title'),
            message: t('usage.message'),
            ok: t('usage.ok'),
            alt: t('usage.off'),
            cancel: null
          })
          if (answer === 'cancel') return
          const on = answer === 'ok'
          await window.api.setUsage(on)
          setUsageState({ enabled: on, asked: true })
          if (!on) return
        } else if (!s.enabled) return
        await window.api.countUsage(lang)
      },
      () => {}
    )
  }, [t, lang])
  const changeUsage = (enabled: boolean): void => {
    setUsageState({ enabled, asked: true })
    window.api.setUsage(enabled).catch(() => {})
  }
  const [theme, setTheme] = useState(loadTheme)
  const lengthUnit = useLengthUnit()
  const changeTheme = (th: Theme): void => {
    setTheme(th)
    applyTheme(th)
  }
  const [error, setError] = useState<Message | null>(null)
  const [project, setProjectState] = useState<LoadedProject | null>(null)
  // i set che condividono un foglio ricevono ognuno le modifiche ai dati fatte dagli altri;
  // con il file dati in sola lettura una modifica ai dati non passa
  const setProject = useCallback(
    (u: React.SetStateAction<LoadedProject | null>): void =>
      setProjectState((prev) => {
        const next = typeof u === 'function' ? u(prev) : u
        if (!prev || !next || next.sets === prev.sets) return next
        if (next.folder === prev.folder && next.file.dataReadOnly && changesData(prev, next)) {
          queueMicrotask(() => setError(msg('data.readOnly')))
          return prev
        }
        const sets = syncSharedSheets(prev.sets, next.sets)
        return sets === next.sets ? next : { ...next, sets }
      }),
    []
  )
  useRegisterFonts(project?.fonts)
  // la versione installata resta visibile nel titolo della finestra
  const projectName = project?.file.name
  useEffect(() => {
    document.title = [projectName, `Stella Game Center ${__APP_VERSION__}`]
      .filter(Boolean)
      .join(' — ')
  }, [projectName])
  // icone e font importati: gli asset cambiano senza ricaricare il progetto
  useEffect(() => onAssetsUpdate((u) => setProject((p) => p && { ...p, ...u })), [setProject])
  // dove ci si trova: schermata aperta, tavolo, riassunto di una partita, «Gestisci il progetto»
  const {
    selected,
    setSelected,
    tableOpen,
    setTableOpen,
    viewingPlaytest,
    setViewingPlaytest,
    managing,
    setManaging,
    area,
    home: areaHome,
    owner,
    setArea,
    go
  } = useNavigation<ManageTab>()
  /**
   * Carta da mostrare nell'editor quando lo si apre da "Modifica template" di un set. Vale solo
   * per quella scelta (`for`): riaprendo il template in un altro modo l'editor parte senza dati.
   */
  const [editPreview, setEditPreview] = useState<{
    for: Selected
    set: string
    row: number
  } | null>(null)
  /** Carta da selezionare quando si apre un set con "Apri set" dall'editor; vale solo per quella scelta */
  const [openRow, setOpenRow] = useState<{ for: Selected; row: number } | null>(null)
  /** Nota aperta nel pannello accanto alla schermata */
  const [openNote, setOpenNote] = useState<string | null>(null)
  // playtest su Tabletop Simulator: finestra dei controlli, stato della registrazione, riassunto aperto
  const [playtestDialog, setPlaytestDialog] = useState(false)
  const [playtest, setPlaytest] = useState<PlaytestStatus>({ recording: false })
  const [playtestStopping, setPlaytestStopping] = useState(false)
  /** «Confronta le partite» (Playtest ▾) */
  const [gamesCompare, setGamesCompare] = useState(false)
  /** Il tavolo da aprire, scelto nella colonna a sinistra */
  const [tableStart, setTableStart] = useState<string | null>(null)
  /** Il profilo di bot da aprire in Prepara il tavolo › Bot, insieme al tavolo */
  const [botStart, setBotStart] = useState<string | null>(null)
  const openTable = (name: string | null): void => {
    setTableStart(name)
    setBotStart(null)
    setTableOpen(true)
  }
  useEffect(() => {
    if (window.api.isWeb) return undefined
    void window.api.playtestStatus().then(setPlaytest)
    return window.api.onPlaytestStatus(setPlaytest)
  }, [])
  const [loading, setLoading] = useState(false)
  /** Template modificati e non ancora salvati */
  const [dirty, setDirty] = useState<Set<string>>(new Set())
  const [creating, setCreating] = useState(false)
  /** Stile aperto nell'editor: '' per uno nuovo */
  const [editingStyle, setEditingStyle] = useState<string | null>(null)
  // cambia quando una rinomina riscrive i template: l'editor aperto riparte dal template nuovo
  const [editorRev, setEditorRev] = useState(0)
  /** Variabile aperta nell'editor: '' per una nuova */
  const [editingVariable, setEditingVariable] = useState<string | null>(null)
  // la versione in modifica nella finestra della variabile: l'anteprima la mostra subito
  const [variableDraft, setVariableDraft] = useState<Variable | null>(null)
  const [variableTab, setVariableTab] = useState<VariableType | 'all'>('all')
  const [creatingSet, setCreatingSet] = useState(false)
  /** Finestra «Nuovo documento avanzato» aperta */
  const [creatingPages, setCreatingPages] = useState(false)
  /** Documento avanzato (nome del set di pagine) nella finestra di esportazione */
  const [exportingPages, setExportingPages] = useState<string | null>(null)
  /** La finestra Esporta aperta, con il profilo da caricare ('' per le ultime opzioni) */
  const [exporting, setExportingState] = useState<string | null>(null)
  const setExporting = (open: boolean, profile = ''): void =>
    setExportingState(open ? profile : null)
  /** «Ripeti l'ultima esportazione» in corso o appena finita, senza la finestra */
  const [exportRun, setExportRun] = useState<ExportRun | null>(null)
  const { has: hasFont } = useProjectFonts()
  /** Progetto in cui si è aperta l'esportazione: l'ultimo dei primi passi */
  const [exportedIn, setExportedIn] = useState<string | null>(null)
  const [backingUp, setBackingUp] = useState(false)
  const [trashOpen, setTrashOpen] = useState(false)
  const [importingPackage, setImportingPackage] = useState<OpenedPackage | null>(null)
  const [importingZip, setImportingZip] = useState<OpenedProjectZip | null>(null)
  useEffect(
    () =>
      onOpenManage((tab, focus) => {
        if (tab) storeManageTab(tab)
        setManaging({ tab: tab ?? lastManageTab(), focus })
      }),
    [setManaging]
  )
  const [sheetsOpen, setSheetsOpen] = useState(false)
  const [languagesOpen, setLanguagesOpen] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  /** Lingua in cui si mostrano le carte, per il progetto aperto; null è la principale */
  const [shownLanguage, setShownLanguage] = useState<{ folder: string; language: string } | null>(
    null
  )
  /** Confronto con un backup o con l'ultima esportazione: le carte cambiate da allora */
  const [comparing, setComparing] = useState(false)
  const [compareBase, setCompareBase] = useState<CompareBase | null>(null)
  /** La finestra della libreria di una cartella condivisa: aperta, e da quale cartella partire */
  const [libraryOpen, setLibraryOpen] = useState<{ folder?: string } | null>(null)
  /** Elementi ripristinati dal cestino: escono da deleted/ quando il progetto si salva */
  const [restored, setRestored] = useState<
    { file: string; kind: 'template' | 'set'; name: string }[]
  >([])
  const [aiTools, setAiTools] = useState(false)
  /** Cerca e sostituisci in tutto il progetto */
  const [findingAll, setFindingAll] = useState(false)
  /**
   * Dopo «Salva come colore del progetto» nel selettore: il codice del colore e il nome, per
   * proporre di usare il nome anche dove lo stesso codice è scritto a mano
   */
  const [colorOffer, setColorOffer] = useState<{ name: string; color: string } | null>(null)
  const [help, setHelp] = useState(false)
  // larghezza della finestra; in media e stretta la barra laterale è un cassetto che si apre da ☰
  const widthNow = useWidthClass()
  // «Stili e variabili»: un pannello a scomparsa sopra il lato sinistro, al posto della vecchia
  // barra laterale. Resta aperto mentre si lavora; si chiude con × o Esc e ricorda la scheda
  const [stylesOpen, setStylesOpen] = useState(false)
  const [stylesTab, setStylesTabState] = useState<'styles' | 'variables'>(() => {
    try {
      return localStorage.getItem('stylesDrawer.tab') === 'variables' ? 'variables' : 'styles'
    } catch {
      return 'styles'
    }
  })
  const setStylesTab = (tab: 'styles' | 'variables'): void => {
    setStylesTabState(tab)
    try {
      localStorage.setItem('stylesDrawer.tab', tab)
    } catch {
      // senza memoria locale la scheda vale finché l'app resta aperta
    }
  }
  useEffect(() => {
    if (!stylesOpen) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !document.querySelector('.dialog-backdrop, .menu-panel'))
        setStylesOpen(false)
    }
    // un clic fuori dal pannello lo chiude (non le finestre e i menu aperti dal pannello stesso)
    const onDown = (e: PointerEvent): void => {
      const target = e.target as Element | null
      if (!target?.closest || document.querySelector('.dialog-backdrop, .menu-panel')) return
      if (
        target.closest(
          '.styles-drawer, .styles-open, .guided-path, .sidebar-preview, [role="dialog"], [role="menu"], [role="listbox"]'
        )
      )
        return
      setStylesOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown, true)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown, true)
    }
  }, [stylesOpen])
  const drawer = stylesOpen
  // la pressione lunga apre i menu del tasto destro anche su iPad e iPhone
  useEffect(() => installLongPress(), [])
  // la sezione della guida scelta dalla ricerca delle funzioni, da leggere nella finestra Aiuto
  const [helpPart, setHelpPart] = useState<string | undefined>(undefined)
  /** Ricerca delle funzioni aperta (⌘K / Ctrl+K) */
  const [searching, setSearching] = useState(false)
  // giro guidato: proposto al primo avvio, poi una volta sulla schermata del progetto
  const [tourState, setTourState] = useState<TourState>(loadTourState)
  const [touring, setTouringState] = useState<'welcome' | 'project' | TourSection | null>(null)
  // il giro del progetto indica il componente, le sue schede e l'anteprima: si fa sul primo set
  const setTouring = useCallback(
    (tour: 'welcome' | 'project' | TourSection | null): void => {
      if (tour === 'project') go({ kind: 'set', index: 0 })
      setTouringState(tour)
    },
    [go]
  )
  // le sezioni (template, documenti, tavolo…) hanno un giro breve la prima volta che ci si entra
  // il percorso guidato in corso: mentre c'è, i giri delle sezioni aspettano
  const [guiding, setGuiding] = useState<PathId | null>(null)
  const [seenSections, setSeenSections] = useState<TourSection[]>(loadSeenSections)
  const changeTourState = (s: TourState): void => {
    setTourState(s)
    saveTourState(s)
  }
  const endTour = (completed: boolean): void => {
    const section = SECTION_TOURS.find((x) => x.id === touring)
    setTouring(null)
    // il giro di una sezione, finito o saltato, non torna; gli altri restano attivi
    if (section) {
      const seen = [...seenSections, section.id]
      setSeenSections(seen)
      saveSeenSections(seen)
      return
    }
    // dopo l'ingresso tocca alla schermata del progetto (se non l'ha già visto); saltarlo lo spegne
    const next: TourState = !completed
      ? 'off'
      : touring === 'welcome' && tourState !== 'done'
        ? 'project'
        : 'done'
    changeTourState(next)
  }
  /** Il giro riattivato dalle impostazioni: tornano anche quelli delle sezioni */
  const turnTourOn = (on: boolean): void => {
    changeTourState(on ? 'ask' : 'off')
    if (on) {
      setSeenSections([])
      saveSeenSections([])
    }
  }
  // il giro del progetto parte da solo la prima volta che se ne apre uno, a schermata pronta
  const tourHasProject = project !== null
  useEffect(() => {
    if (!tourHasProject || tourState !== 'project' || touring) return undefined
    const timer = setTimeout(() => setTouring('project'), 1200)
    return () => clearTimeout(timer)
  }, [tourHasProject, tourState, touring, setTouring])
  // quello di una sezione quando la sezione resta sullo schermo un momento (non di passaggio)
  useEffect(() => {
    if (!tourHasProject || tourState === 'off' || tourState === 'project' || touring || guiding)
      return undefined
    let waiting: TourSection | null = null
    const timer = setInterval(() => {
      const s = sectionToShow(seenSections)
      if (s && s === waiting) setTouring(s)
      waiting = s
    }, 700)
    return () => clearInterval(timer)
  }, [tourHasProject, tourState, touring, guiding, seenSections, setTouring])
  const contextMenu = useContextMenu()
  // F1 apre l'aiuto da qualsiasi schermata
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'F1') return
      e.preventDefault()
      setHelp(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // ⌘K / Ctrl+K apre e chiude la ricerca delle funzioni, con un progetto aperto
  const hasProjectOpen = !!project
  useEffect(() => {
    if (!hasProjectOpen) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      e.preventDefault()
      setSearching((s) => !s)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hasProjectOpen])
  // { ttc }: una cartella Tabletop Creator trascinata nella schermata di avvio
  const [importing, setImporting] = useState<
    false | 'ttc' | 'nandeck' | 'dextrous' | { ttc: string }
  >(false)
  const [duplicating, setDuplicating] = useState<Selected | null>(null)
  /** Set di cui si sta cambiando il nome */
  const [renamingSet, setRenamingSet] = useState<number | null>(null)
  const [changingSheet, setChangingSheet] = useState<number | null>(null)
  /** Il set di cui si sceglie la colonna delle copie */
  const [choosingCopies, setChoosingCopies] = useState<number | null>(null)
  /** Template di cui si sta cambiando il nome */
  const [renamingTemplate, setRenamingTemplate] = useState<string | null>(null)
  // nome nuovo per un tavolo di gioco o un playtest (dal menu della barra laterale)
  const [renamingItem, setRenamingItem] = useState<{
    kind: 'table' | 'playtest'
    name: string
  } | null>(null)
  /** Template da cui si sta creando un derivato */
  const [deriving, setDeriving] = useState<string | null>(null)
  /** Template di cui si guardano le varianti */
  const [variantsFor, setVariantsFor] = useState<string | null>(null)
  /** Fogli modificati e non ancora salvati, per nome del foglio */
  const [dirtySheets, setDirtySheets] = useState<Set<string>>(new Set())
  /**
   * Fogli sul disco dei set eliminati e non ancora salvati: al salvataggio vanno in deleted/ anche
   * se nel frattempo un set nuovo ha preso lo stesso nome (il foglio nuovo si scrive da capo)
   */
  const [trashedSheets, setTrashedSheets] = useState<Set<string>>(new Set())
  /**
   * Template eliminati e non ancora salvati: il file (templates/<file>.json) va in deleted/ solo
   * al salvataggio, come i fogli dei set. `tpl` è il template eliminato: se un annulla lo rimette,
   * il file resta dov'è.
   */
  const [trashedTemplates, setTrashedTemplates] = useState<TrashedTemplate[]>([])
  /** file di progetto da riscrivere (set nuovi) */
  const [fileDirty, setFileDirty] = useState(false)
  /** Il file dati è cambiato fuori da Stella e non si è ancora riletto */
  const [dataChanged, setDataChanged] = useState(false)
  /** File del progetto cambiati fuori da Stella (un'altra persona sulla cartella condivisa) */
  const [filesChanged, setFilesChanged] = useState<string[]>([])
  /** Un'altra Stella ha lo stesso progetto aperto */
  const [elsewhere, setElsewhere] = useState<OpenElsewhere | null>(null)
  const [elsewhereClosed, setElsewhereClosed] = useState(false)
  useEffect(
    () =>
      window.api.onProjectFilesChanged((files) =>
        setFilesChanged((old) => [...new Set([...old, ...files])].sort())
      ),
    []
  )
  useEffect(
    () =>
      window.api.onOpenElsewhere((other) => {
        setElsewhere(other)
        if (!other) setElsewhereClosed(false)
      }),
    []
  )
  // avvisi del caricamento chiusi con ×: valgono finché il progetto non si ricarica, che dà
  // un elenco di avvisi nuovo
  const [closedWarnings, setClosedWarnings] = useState<{ of: unknown; idx: number[] }>({
    of: null,
    idx: []
  })
  /** Finestra Controlla file dati aperta */
  const [checkingData, setCheckingData] = useState(false)
  /** Finestra per importare un foglio da un altro file aperta */
  const [importingSheet, setImportingSheet] = useState(false)
  const [history, setHistoryRaw] = useState<UndoStack>({ past: [], future: [], at: 0 })
  // il passo nuovo ricorda dove è avvenuto e i template di quel momento (per descriverlo)
  const projectRef = useRef(project)
  useEffect(() => {
    projectRef.current = project
  })
  // il passo nuovo ricorda dove è avvenuto e i template di quel momento (per descriverlo)
  const templatesNow = project?.templates
  const setHistory = useCallback(
    (u: React.SetStateAction<UndoStack>): void => {
      const where = selected
      const view = templatesNow
      setHistoryRaw((h) => {
        const time = Date.now()
        const n = typeof u === 'function' ? u(h) : u
        const last = n.past[n.past.length - 1]
        if (!last || last.where || n.past === h.past) return n
        return {
          ...n,
          past: [...n.past.slice(0, -1), { ...last, where, view: last.view ?? view, time }]
        }
      })
    },
    [selected, templatesNow]
  )
  /** Lato e selezione da rimettere nell'editor dopo aver annullato una sua modifica */
  const [editorRestore, setEditorRestore] = useState<{
    side?: Side
    selection?: string[]
  } | null>(null)
  const clearEditorRestore = useCallback(() => setEditorRestore(null), [])
  const [saving, setSaving] = useState(false)
  const readOnlyData = !!project?.file.dataReadOnly
  // in sola lettura i fogli non si salvano: una modifica rifiutata non chiede di salvare. Senza
  // progetto aperto (schermata di ingresso) non c'è niente da salvare, anche se un segno di
  // modifica è rimasto indietro
  const anyDirty =
    !!project &&
    (dirty.size > 0 ||
      (dirtySheets.size > 0 && !readOnlyData) ||
      fileDirty ||
      trashedTemplates.length > 0)
  /** Vero, con un avviso, se il file dati è in sola lettura e quindi l'azione non si fa */
  const dataLocked = (): boolean => {
    if (!project?.file.dataReadOnly) return false
    setError(msg('data.readOnly'))
    return true
  }
  const [sidebarWidth, setSidebarWidth] = usePanelWidth('sidebar.v2', 260)
  const [sidebarSide, toggleSidebarSide] = usePanelSide('sidebar', 'left')
  /**
   * Pannello laterale classico (Impostazioni): la barra con tutte le voci del progetto com'era
   * prima del riordino, accanto all'interfaccia di adesso. Spento di serie; solo in larghezza ampia
   */
  const [classicSidebar, setClassicSidebar] = usePanelCompact('classicSidebar')
  const [markdownTyping, setMarkdownTyping] = usePanelCompact('markdownTyping')
  const showClassic = !!project && classicSidebar && widthNow === 'wide'
  // ridotto a icone si ricorda a parte per l'editor del template, dove serve spazio per la tela
  const [mainCompact, setMainCompact] = usePanelCompact('sidebar')
  const [editorCompact, setEditorCompact] = usePanelCompact('sidebar.editor', true)
  const inEditor = selected.kind === 'template'
  const sidebarCompact = inEditor ? editorCompact : mainCompact
  const setSidebarCompact = inEditor ? setEditorCompact : setMainCompact
  const [closedSections, setSectionClosed] = useClosedSections('sidebar')
  /** "Un gruppo alla volta": aprendo una sezione della barra laterale le altre si chiudono */
  const [oneSection, setOneSection] = usePanelCompact('sidebarOneSection')
  // stili e variabili: aperti o chiusi per progetto, chiusi da soli se l'elenco è lungo
  const [projectSectionOpen, setProjectSectionOpen] = useProjectSections(project?.folder ?? null)
  /** Testo per filtrare stili e variabili nella barra laterale */
  const [listFilter, setListFilter] = useState<Partial<Record<GroupKind, string>>>({})
  /** Titolo del gruppo su cui si sta trascinando una voce */
  const [groupDrop, setGroupDrop] = useState<string | null>(null)
  const sidebarPreview = useSidebarPreview()

  /** Progetto che non si è aperto per il file di progetto rovinato: si può ripristinare */
  const [rescueFolder, setRescueFolder] = useState<string | null>(null)
  /** Progetto di cui questa sessione ha scritto il recupero: si toglie quando torna salvato */
  const recoveryFolder = useRef<string | null>(null)
  // copia delle modifiche non salvate: se Stella si chiude male, riaprendo il progetto si
  // propone di recuperarle (vedi main/project/recovery.ts)
  const offerRecovery = useRef<(loaded: LoadedProject) => Promise<void>>(async () => undefined)
  useEffect(() => {
    offerRecovery.current = async (loaded) => {
      const found = await window.api.readRecovery(loaded.folder).catch(() => null)
      if (!found) return
      let r: RecoverySnapshot
      try {
        r = JSON.parse(found.json)
      } catch {
        void window.api.clearRecovery(loaded.folder)
        return
      }
      if (r.version !== 1) return
      const when = new Date(found.at).toLocaleString(lang)
      const ok = await askConfirm({
        title: t('recovery.title'),
        message: t('recovery.text', { when }),
        ok: t('recovery.ok'),
        cancel: t('recovery.discard')
      })
      if (!ok) {
        void window.api.clearRecovery(loaded.folder)
        return
      }
      setProjectState((p) =>
        p?.folder === loaded.folder
          ? { ...p, file: r.file, sets: r.sets, templates: r.templates }
          : p
      )
      setDirty(new Set(r.dirty))
      setDirtySheets(new Set(r.dirtySheets))
      setTrashedSheets(new Set(r.trashedSheets))
      setTrashedTemplates((r.trashedTemplates ?? []).map((file) => ({ file, tpl: null })))
      setFileDirty(r.fileDirty)
      setHistoryRaw({ past: [], future: [], at: 0 })
      setEditorRev((n) => n + 1)
      recoveryFolder.current = loaded.folder
    }
  })

  const load = useCallback(
    async (folder: string) => {
      setLoading(true)
      setError(null)
      setRescueFolder(null)
      try {
        const loaded = await window.api.loadProject(folder)
        // un altro progetto si apre sulla Panoramica; ricaricando lo stesso si resta dove si è
        if (projectRef.current?.folder !== loaded.folder) setArea('project')
        // un progetto letto dal disco sostituisce tutto: niente controlli sui dati
        setProjectState(loaded)
        setDataChanged(false)
        setDirty(new Set())
        setDirtySheets(new Set())
        setTrashedSheets(new Set())
        setTrashedTemplates([])
        setRestored([])
        setCompareBase(null)
        setFileDirty(false)
        setHistoryRaw({ past: [], future: [], at: 0 })
        // l'editor del template aperto riparte dal disco (Ricarica, o un agente che ha finito)
        setEditorRev((r) => r + 1)
        setSelected((s) =>
          s.kind === 'set'
            ? { kind: 'set', index: s.index < loaded.sets.length ? s.index : 0 }
            : (s.kind === 'template' ? loaded.templates : (loaded.documents ?? [])).some(
                  (x) => x.name === s.name
                )
              ? s
              : { kind: 'set', index: 0 }
        )
        updateThumbnail(loaded, true).catch((e) => console.error(e))
        void offerRecovery.current(loaded)
      } catch (e) {
        const m = messageFromError(e)
        setError(m)
        // il file di progetto è rovinato o manca: si propone la copia o un backup
        if (RESCUE_ERRORS.includes(m.key)) setRescueFolder(folder)
        else if (m.key === 'load.noProjectFile')
          // una cartella qualsiasi non ha stella.json: si propone solo se c'è qualcosa da ripristinare
          window.api.projectRescue(folder).then(
            (r) => (r.copy || r.backups.length) && setRescueFolder(folder),
            () => undefined
          )
      } finally {
        setLoading(false)
      }
    },
    [setSelected, setArea]
  )

  // StellaSync: sincronizzazione con Google Drive (solo nell'app per computer)
  // Un'IA che lavora con il comando stella (vedi docs/cli.md): `stella begin` legge da qui se ci sono
  // modifiche non salvate; mentre lavora l'app è bloccata, quando finisce si ricarica il progetto
  const [agentLock, setAgentLock] = useState<{ folder: string; lock: AgentLock } | null>(null)
  const stellaSync = useStellaSync({
    folder: project?.folder ?? null,
    dirty: anyDirty,
    locked: !!agentLock && agentLock.folder === project?.folder,
    reload: load
  })
  const [syncOpen, setSyncOpen] = useState(false)
  const [driveOpen, setDriveOpen] = useState(false)

  /** Rilegge solo i dati, quando il file dati è cambiato fuori da Stella; i template restano */
  const reloadData = useCallback(async () => {
    try {
      const loaded = await window.api.reloadData()
      setDataChanged(false)
      setError(null)
      setProjectState((p) =>
        p?.folder !== loaded.folder
          ? p
          : {
              ...p,
              sets: p.sets.map((s) => ({
                ...s,
                data: loaded.sets.find((x) => x.name === s.name)?.data ?? null
              })),
              unusedSheets: loaded.unusedSheets,
              unusedData: loaded.unusedData,
              diskSheets: loaded.diskSheets,
              dataFileLosses: loaded.dataFileLosses
            }
      )
      // i passi da annullare hanno i dati di prima
      setHistoryRaw({ past: [], future: [], at: 0 })
      setDirtySheets(new Set())
    } catch (e) {
      setError(messageFromError(e))
    }
  }, [])
  // senza modifiche ai dati da salvare si rilegge subito; altrimenti si chiede (banner)
  const canReloadData =
    !fileDirty && trashedSheets.size === 0 && (dirtySheets.size === 0 || readOnlyData)
  const canReloadRef = useRef(canReloadData)
  useEffect(() => {
    canReloadRef.current = canReloadData
  }, [canReloadData])
  useEffect(
    () =>
      window.api.onDataFileChanged(() =>
        canReloadRef.current ? void reloadData() : setDataChanged(true)
      ),
    [reloadData]
  )

  /** Sola lettura del file dati: si attiva solo senza modifiche ai dati da salvare */
  const setDataReadOnly = (on: boolean): void => {
    if (!project) return
    if (on && (dirtySheets.size > 0 || trashedSheets.size > 0)) {
      setError(msg('data.saveFirst'))
      return
    }
    const file: ProjectFile = { ...project.file, dataReadOnly: true }
    if (!on) delete file.dataReadOnly
    setProject({ ...project, file })
    setFileDirty(true)
  }

  const folder = project?.folder ?? null
  // un altro progetto si apre nella sua lingua principale
  const cardLanguage = shownLanguage?.folder === folder ? shownLanguage.language : null
  const setCardLanguage = (language: string | null): void =>
    setShownLanguage(language && folder ? { folder, language } : null)
  const projectFile = project?.file
  const languages = useMemo(
    () => (projectFile ? projectLanguages(projectFile) : []),
    [projectFile?.languages] // eslint-disable-line react-hooks/exhaustive-deps
  )
  // dipende solo da lingue e nomi tradotti: se nascesse a ogni modifica del progetto, nella
  // lingua secondaria ogni tasto svuoterebbe la cache delle carte legate e ridisegnerebbe tutto
  const localizationKey = project
    ? JSON.stringify([
        project.file.languages,
        project.file.names,
        project.sets.map((s) => [s.name, s.names])
      ])
    : ''
  const localization = useMemo(
    () => (project ? localizationOf(project.file, project.sets, cardLanguage) : undefined),
    [localizationKey, cardLanguage] // eslint-disable-line react-hooks/exhaustive-deps
  )
  // le carte del progetto servono solo a chi mostra un componente in un livello immagine: senza,
  // a ogni modifica di un set tutte le carte legate si rifarebbero
  const projectSets = project?.sets
  const projectTemplates = project?.templates
  const allCards = useMemo(
    () =>
      projectSets && projectTemplates && projectFile
        ? {
            sets: projectSets,
            templates: projectTemplates,
            project: {
              name: projectFile.name,
              author: projectFile.author,
              version: projectFile.version
            }
          }
        : undefined,
    [projectSets, projectTemplates, projectFile?.name, projectFile?.author, projectFile?.version] // eslint-disable-line react-hooks/exhaustive-deps
  )
  const projectCards = useMemo(
    () => (allCards && usesComponents(allCards.sets, allCards.templates) ? allCards : undefined),
    [allCards]
  )
  const numberSettings = useMemo(
    () => ({
      languages: projectFile?.languages,
      numberFormat: projectFile?.numberFormat,
      numberFormats: projectFile?.numberFormats
    }),
    [projectFile?.languages, projectFile?.numberFormat, projectFile?.numberFormats]
  )

  /** Lingue del progetto, nomi tradotti e colonne da tradurre: ⌘Z annulla */
  const saveLanguages = (c: LanguagesChange): void => {
    if (!project) return
    /** Toglie i nomi vuoti: un oggetto senza nomi non resta nel file */
    const withNames = <T extends { names?: Record<string, string> }>(
      o: T,
      names: Record<string, string> | undefined
    ): T => {
      const next = { ...o, names }
      if (!names || !Object.keys(names).length) delete next.names
      return next
    }
    const file: ProjectFile = withNames({ ...project.file, languages: c.languages }, c.names)
    if (!c.languages.length) delete file.languages
    // numeri come prima e stili abituali delle lingue: non restano nel file
    if (c.numberFormat === 'plain') delete file.numberFormat
    else file.numberFormat = c.numberFormat
    if (Object.keys(c.numberFormats).length) file.numberFormats = c.numberFormats
    else delete file.numberFormats
    file.sets = file.sets.map((s, i) => withNames(s, c.setNames[i]))
    // le colonne vanno nel foglio: due set con lo stesso foglio le ricevono una volta sola
    const bySheet = new Map<string, string[]>()
    project.sets.forEach((s, i) => {
      const key = s.sheet ?? s.name
      bySheet.set(key, [...new Set([...(bySheet.get(key) ?? []), ...(c.columns[i] ?? [])])])
    })
    const changedSheets: string[] = []
    const sets = project.sets.map((s, i) => {
      const cols = bySheet.get(s.sheet ?? s.name) ?? []
      let data = s.data
      if (data && cols.length && !project.file.dataReadOnly) {
        for (const h of cols) data = addColumn(data, h)
        changedSheets.push(data.name)
      }
      return withNames({ ...s, data }, c.setNames[i])
    })
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({ ...project, file, sets })
    setFileDirty(true)
    if (changedSheets.length) setDirtySheets((d) => new Set([...d, ...changedSheets]))
    if (cardLanguage && !c.languages.slice(1).includes(cardLanguage)) setCardLanguage(null)
    setLanguagesOpen(false)
  }
  useEffect(() => {
    window.api.setAppState(folder, anyDirty).catch((e) => console.error(e))
  }, [folder, anyDirty])
  useEffect(() => {
    if (!folder) return
    let working = false
    return window.api.onAgentLock((lock) => {
      setAgentLock(lock && { folder, lock })
      if (working && !lock) load(folder)
      working = !!lock
    })
  }, [folder, load])

  const openExport = (profile = ''): void => {
    if (exportRun?.progress) return
    setExporting(true, profile)
    if (project) setExportedIn(project.folder)
  }

  /** Esporta di nuovo con le opzioni dell'ultima esportazione, senza aprire la finestra */
  const repeatExport = async (): Promise<void> => {
    const last = project?.file.export?.last
    if (!project || exporting !== null || exportRun?.progress) return
    // nell'app per tablet e telefono le esportazioni rimandano al computer
    if (!last || window.api.mobileApp) return openExport()
    const what = savedOptions(last.kind, project.file.export)
    const languages = projectLanguages(project.file)
    setExportRun({ what, progress: { done: 0, total: 0 } })
    const off = window.api.onExportProgress((progress) =>
      setExportRun((r) => (r?.progress ? { ...r, progress } : r))
    )
    try {
      const result = await runExport(
        project,
        what,
        last.language ?? languages[0] ?? '',
        hasFont,
        null,
        { tr: t as CutTexts['tr'], locale: lang }
      )
      setExportRun({ what, result })
    } catch (e) {
      setExportRun({ what, error: messageFromError(e) })
    } finally {
      off()
    }
  }

  /** Chiede conferma prima di perdere modifiche non salvate */
  const discardOk = async (): Promise<boolean> => {
    if (!anyDirty) return true
    if (!(await confirmKey(t, 'app.discardChanges', undefined, { danger: true }))) return false
    // le modifiche scartate non si propongono più come recupero
    // atteso: tornando alla schermata di ingresso i recenti non lo segnano più come non salvato
    if (project) await window.api.clearRecovery(project.folder).catch(() => undefined)
    return true
  }

  const open = async (): Promise<void> => {
    const folder = await window.api.chooseProjectFolder()
    if (folder) load(folder)
  }

  /** Nome, autore, versione e copertina da Informazioni progetto: ⌘Z annulla */
  const saveProjectInfo = (info: ProjectInfo): void => {
    if (!project) return
    const file: ProjectFile = { ...project.file, name: info.name }
    const put = <K extends 'author' | 'version'>(key: K, v: string): void => {
      if (v) file[key] = v
      else delete file[key]
    }
    put('author', info.author)
    put('version', info.version)
    if (info.cover) file.cover = info.cover
    else delete file.cover
    setInfoOpen(false)
    if (JSON.stringify(file) === JSON.stringify(project.file)) return
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({ ...project, file })
    setFileDirty(true)
  }

  /** Rinomina la cartella del progetto e lo riapre da lì: prima si salva */
  const renameFolder = async (name: string): Promise<void> => {
    if (!project) return
    if (anyDirty) {
      await showNotice(t, t('relocate.saveFirst'))
      return
    }
    try {
      const to = await window.api.renameProjectFolder(name)
      setInfoOpen(false)
      if (to && to !== project.folder) await load(to)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  /** Copia o sposta la cartella del progetto: prima si salva, così la copia è completa */
  const relocate = async (mode: 'copy' | 'move'): Promise<void> => {
    if (!project) return
    if (anyDirty) {
      await showNotice(t, t('relocate.saveFirst'))
      return
    }
    try {
      const to = await window.api.relocateProject(mode, {
        title: t(mode === 'copy' ? 'relocate.copyTitle' : 'relocate.moveTitle'),
        button: t(mode === 'copy' ? 'relocate.copyButton' : 'relocate.moveButton'),
        copy: t('relocate.copySuffix')
      })
      if (!to) return
      if (mode === 'move') {
        await load(to)
        return
      }
      const open = await askConfirm({
        title: t('relocate.copied'),
        message: to,
        ok: t('relocate.openCopy'),
        cancel: t('relocate.stay')
      })
      if (open) await load(to)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  /** Torna alla schermata di ingresso */
  const closeProject = async (): Promise<void> => {
    if (!(await discardOk())) return
    setProject(null)
    // le modifiche scartate non restano segnate: chiudendo l'app non si chiede di salvarle
    setDirty(new Set())
    setDirtySheets(new Set())
    setTrashedSheets(new Set())
    setTrashedTemplates([])
    setRestored([])
    setFileDirty(false)
    setError(null)
    setSelected({ kind: 'set', index: 0 })
    setArea('project')
  }

  const updateTemplate = useCallback(
    (tpl: Template, change?: EditorChange) => {
      // ogni modifica dell'editor è un passo della cronologia del progetto; quelle ravvicinate
      // con la stessa chiave (e un trascinamento intero) diventano un solo passo
      const p0 = projectRef.current
      // un livello rinominato: seguono i richiami ({img}) nel template e nei derivati, e le
      // colonne nei fogli dei set; allora ⌘Z deve riportare indietro anche i fogli
      const before = p0?.templates.find((x) => x.name === tpl.name)
      const renames = before ? layerRenames(before, tpl) : []
      if (renames.length)
        for (const [from, to] of renames) tpl = renameFieldInTemplate(tpl, from, to)
      if (p0 && change) {
        const now = Date.now()
        setHistoryRaw((h) => {
          const last = h.past[h.past.length - 1]
          const same =
            change.key !== undefined &&
            change.key === h.key &&
            !renames.length &&
            last?.tplOnly &&
            last.where?.kind === 'template' &&
            last.where.name === tpl.name &&
            (change.gesture || now - h.at < COALESCE_MS)
          if (same) return { ...h, at: now }
          const entry: HistoryEntry = {
            sets: p0.sets,
            file: p0.file,
            templates: p0.templates,
            tplOnly: !renames.length,
            where: { kind: 'template', name: tpl.name },
            side: change.side,
            selection: change.selection,
            view: p0.templates,
            time: now
          }
          return { past: [...h.past.slice(-99), entry], future: [], key: change.key, at: now }
        })
      }
      setProject((p) => {
        if (!p) return p
        const family = new Set([
          tpl.name,
          ...descendantsOf(p.templates, tpl.name).map((x) => x.name)
        ])
        let next = p.templates.map((x) => (x.name === tpl.name ? tpl : x))
        let sets = p.sets
        if (renames.length) {
          const touched: string[] = []
          next = next.map((x) => {
            if (x.name === tpl.name || !family.has(x.name)) return x
            let y = x
            for (const [from, to] of renames) y = renameFieldInTemplate(y, from, to)
            if (y !== x) touched.push(x.name)
            return y
          })
          if (touched.length) setDirty((d) => new Set([...d, ...touched]))
          // i fogli dei set che usano il template o un suo derivato; un foglio condiviso una volta
          const done = new Map<string, Sheet>()
          sets = p.sets.map((x) => {
            if (!x.data || !family.has(x.template)) return x
            let data = done.get(x.data.name)
            if (!data) {
              data = x.data
              for (const [from, to] of renames) data = renameFieldInSheet(data, from, to)
              done.set(x.data.name, data)
            }
            return data === x.data ? x : { ...x, data }
          })
          const changedSheets = [...done.entries()]
            .filter(([name, d]) => p.sets.some((x) => x.data?.name === name && x.data !== d))
            .map(([name]) => name)
          if (changedSheets.length) setDirtySheets((d) => new Set([...d, ...changedSheets]))
        }
        // i derivati seguono subito il base; quelli che cambiano per una rinomina vanno salvati
        const synced = syncDerived(p.templates, next)
        if (synced.changed.length) setDirty((d) => new Set([...d, ...synced.changed]))
        return { ...p, sets, templates: synced.templates }
      })
      setDirty((d) => (d.has(tpl.name) ? d : new Set(d).add(tpl.name)))
    },
    [setProject]
  )

  /** Nuovo template derivato: uguale al base finché non lo si modifica */
  const deriveTemplate = (from: string, name: string): void => {
    const base = project?.templates.find((x) => x.name === from)
    if (!base) return
    const tpl = newDerived(base, name)
    setProject((p) => p && { ...p, templates: [...p.templates, tpl] })
    setDirty((d) => new Set(d).add(name))
    setSelected({ kind: 'template', name })
  }

  /** Nuova variante: un derivato che sta dentro il base e si sceglie carta per carta */
  const addVariant = (from: string, name: string): void => {
    const base = project?.templates.find((x) => x.name === from)
    if (!base) return
    const variants = variantsOf(project!.templates, from)
    const last = variants.reduce((m, v, i) => Math.max(m, v.variantOrder ?? i + 1), 0)
    const tpl = newDerived(base, name, true, last + 1)
    setProject((p) => p && { ...p, templates: [...p.templates, tpl] })
    setDirty((d) => new Set(d).add(name))
  }

  /** Nuovo ordine delle varianti di un template: si salvano quelle che cambiano posto */
  const orderVariants = (from: string, names: string[]): void => {
    if (!project) return
    const changed = reorderVariants(project.templates, from, names)
    if (!changed.length) return
    const byName = new Map(changed.map((v) => [v.name, v]))
    setProject((p) => p && { ...p, templates: p.templates.map((x) => byName.get(x.name) ?? x) })
    setDirty((d) => {
      const next = new Set(d)
      for (const v of changed) next.add(v.name)
      return next
    })
  }

  /** Una variante cambiata nella finestra delle varianti: si salvano solo le differenze */
  const changeVariant = (v: Template, key: string): void => {
    const base = project?.templates.find((x) => x.name === v.extends)
    if (base) updateTemplate(rebase(base, v), { key, side: 'front', selection: [] })
  }

  /** Il derivato diventa un template normale, con i valori che ha ora */
  const detachTemplate = async (name: string): Promise<void> => {
    const tpl = project?.templates.find((x) => x.name === name)
    if (!tpl?.extends) return
    if (!(await confirmKey(t, 'inherit.detachConfirm', { name, base: tpl.extends }))) return
    setProject(
      (p) => p && { ...p, templates: p.templates.map((x) => (x.name === name ? detach(x) : x)) }
    )
    setDirty((d) => new Set(d).add(name))
    setEditorRev((r) => r + 1)
  }

  /** Modifica del foglio di un set; le modifiche ravvicinate con la stessa chiave si annullano insieme */
  const updateSheet = (index: number, sheet: Sheet, key?: string): void => {
    if (!project || dataLocked()) return
    const now = Date.now()
    const coalesce = key !== undefined && key === history.key && now - history.at < COALESCE_MS
    setHistory((h) => ({
      past: coalesce ? h.past : [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      key,
      at: now
    }))
    // aggiornamento funzionale: nello stesso evento può cambiare anche altro (per esempio uno stile)
    setProject(
      (p) => p && { ...p, sets: p.sets.map((x, i) => (i === index ? { ...x, data: sheet } : x)) }
    )
    setDirtySheets((d) => (d.has(sheet.name) ? d : new Set(d).add(sheet.name)))
  }

  /** Assegna al set un altro template; i dati non cambiano e ⌘Z annulla */
  const setTemplate = (index: number, template: string): void => {
    if (!project || project.sets[index]?.template === template) return
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      sets: project.sets.map((x, i) => (i === index ? { ...x, template } : x)),
      file: {
        ...project.file,
        sets: project.file.sets.map((x, i) => (i === index ? { ...x, template } : x))
      }
    })
    setFileDirty(true)
  }

  /** Colonne mostrate nel set: è una preferenza, salvata nel progetto ma fuori dall'annulla */
  const setColumnsView = (
    index: number,
    view: Pick<
      SetDefinition,
      'hiddenColumns' | 'showComputed' | 'pinnedProperties' | 'colors' | 'generations' | 'copies'
    >
  ): void => {
    if (!project) return
    const patch = <T extends SetDefinition>(x: T): T => {
      const next = { ...x, ...view }
      if (!next.hiddenColumns?.length) delete next.hiddenColumns
      if (!next.showComputed) delete next.showComputed
      if (!next.pinnedProperties?.length) delete next.pinnedProperties
      if (!next.colors) delete next.colors
      if (!next.generations?.length) delete next.generations
      if (!next.copies || next.copies === AMOUNT) delete next.copies
      return next
    }
    setProject({
      ...project,
      sets: project.sets.map((x, i) => (i === index ? patch(x) : x)),
      file: { ...project.file, sets: project.file.sets.map((x, i) => (i === index ? patch(x) : x)) }
    })
    setFileDirty(true)
  }

  /**
   * Seme del set e, se le righe vengono da una generazione a caso, le carte rigenerate con quel
   * seme; `generated` arriva da Genera con le carte appena scritte. ⌘Z annulla
   */
  const changeRandom = (
    index: number,
    seed: number | undefined,
    generated?: {
      sheet: Sheet
      generator?: SetGenerator | null
      generations?: SavedGeneration[]
    }
  ): void => {
    const set = project?.sets[index]
    if (!project || !set) return
    // da Genera: undefined tiene le impostazioni di prima, null le toglie
    const generator =
      generated && generated.generator !== undefined
        ? (generated.generator ?? undefined)
        : set.generator
    const regen = !generated && set.data && generator && isRandomSpec(generator.spec)
    if ((generated || regen) && dataLocked()) return
    const data = generated
      ? generated.sheet
      : regen
        ? regenerateSheet(set.data!, generator!, seed ?? 0, copiesColumn(set))
        : set.data
    const nextGen =
      generator && seed !== undefined && isRandomSpec(generator.spec)
        ? { ...generator, spec: withSeed(generator.spec, seed) }
        : generator
    const patch = <T extends SetDefinition>(x: T): T => {
      const next = { ...x, seed }
      if (seed === undefined) delete next.seed
      if (nextGen) next.generator = nextGen
      else delete next.generator
      if (generated?.generations) next.generations = generated.generations
      return next
    }
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      sets: project.sets.map((x, i) => (i === index ? { ...patch(x), data } : x)),
      file: { ...project.file, sets: project.file.sets.map((x, i) => (i === index ? patch(x) : x)) }
    })
    setFileDirty(true)
    if (data && data !== set.data)
      setDirtySheets((d) => (d.has(data.name) ? d : new Set(d).add(data.name)))
  }

  /** Sposta un set nella barra laterale; il set aperto resta aperto. ⌘Z annulla */
  const reorderSets = (order: number[]): void => {
    if (!project || order.every((x, i) => x === i)) return
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      sets: order.map((i) => project.sets[i]),
      file: { ...project.file, sets: order.map((i) => project.file.sets[i]) }
    })
    setFileDirty(true)
    // correzione del posto (funzione), non un'apertura: chi riordina dalla casa resta lì
    setSelected((p) => (p.kind === 'set' ? { kind: 'set', index: order.indexOf(p.index) } : p))
  }
  const moveSet = (from: number, to: number): void =>
    reorderSets(moveItem(project?.sets.map((_, i) => i) ?? [], from, to))
  const sortSetsAlpha = (): void => {
    if (!project) return
    const idx = project.sets.map((_, i) => i)
    reorderSets(idx.sort((a, b) => alphabetical(project.sets[a].name, project.sets[b].name)))
  }

  /** Ordine scelto a mano di template, stili o variabili; `null` torna all'ordine alfabetico */
  const setListOrder = (kind: OrderKind, names: string[] | null): void =>
    changeOrder((o) => {
      const order = { ...o }
      if (names) order[kind] = names
      else delete order[kind]
      return order
    })

  /**
   * Sposta una voce di stili o variabili trascinandola: nell'elenco da `from` a `to` e nel gruppo
   * `group`, o in quello della voce `target` su cui è stata lasciata
   */
  const dropInGroups = (
    kind: GroupKind,
    names: string[],
    from: number,
    to: number,
    target: { item: number } | { group: string }
  ): void => {
    const current = project?.file.order
    const group = 'group' in target ? target.group : groupOf(current, kind, names[target.item])
    if (from === to && groupOf(current, kind, names[from]) === group) return
    changeOrder((o) =>
      setGroup({ ...o, [kind]: moveItem(names, from, to) }, kind, names[from], group)
    )
  }

  const changeOrder = (change: (order: ListOrder) => ListOrder | undefined): void => {
    if (!project) return
    const order = change({ ...project.file.order }) ?? {}
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      file: { ...project.file, order: Object.keys(order).length ? order : undefined }
    })
    setFileDirty(true)
  }

  /**
   * Annulla (o ripristina) `steps` passi della cronologia del progetto, qualunque schermata sia
   * aperta: poi torna dove è avvenuto l'ultimo passo annullato, con l'editor sul lato di allora.
   */
  const undoData = (redo: boolean, steps = 1): void => {
    if (!project) return
    let p = project
    let past = history.past
    let future = history.future
    let last: DataSnapshot | null = null
    for (let i = 0; i < steps; i++) {
      const from = redo ? future : past
      const snap = from[from.length - 1]
      if (!snap) break
      last = snap
      const current: DataSnapshot = {
        sets: p.sets,
        file: p.file,
        templates: snap.templates && p.templates,
        tplOnly: snap.tplOnly,
        where: snap.where,
        side: snap.side,
        selection: snap.selection,
        view: p.templates,
        time: snap.time
      }
      if (redo) {
        past = [...past, current]
        future = future.slice(0, -1)
      } else {
        past = past.slice(0, -1)
        future = [...future, current]
      }
      const before = p
      if (snap.tplOnly) {
        // modifica dell'editor: tornano solo i template, dati e file del progetto restano
        const templates = snap.templates ?? p.templates
        const changed = new Set<string>()
        for (const x of templates) {
          const y = p.templates.find((o) => o.name === x.name)
          if (y !== x) changed.add(x.name)
        }
        if (changed.size) setDirty((d) => new Set([...d, ...changed]))
        p = { ...p, templates }
        continue
      }
      // un set eliminato che torna riprende il suo foglio, che non è più tra quelli non collegati
      const linked = new Set(snap.sets.flatMap((x) => (x.data ? [x.data.name] : [])))
      // un set eliminato che torna non deve più perdere il suo foglio sul disco
      setTrashedSheets((t) => {
        const next = new Set(t)
        for (const x of snap.sets) if (x.data) next.delete(x.data.origin ?? x.data.name)
        return next
      })
      p = {
        ...p,
        sets: snap.sets,
        file: snap.file,
        templates: snap.templates ?? p.templates,
        unusedSheets: p.unusedSheets.filter((x) => !linked.has(x)),
        unusedData: p.unusedData?.filter((x) => !linked.has(x.name))
      }
      // ciò che cambia tornando indietro va comunque salvato
      setDirtySheets((d) => {
        const next = new Set(d)
        for (const x of [...snap.sets, ...before.sets]) {
          const was = before.sets.find((y) => y.name === x.name)?.data
          const now = snap.sets.find((y) => y.name === x.name)?.data
          if (x.data && was !== now) next.add(x.data.name)
        }
        return next
      })
      if (snap.file !== before.file) setFileDirty(true)
      if (snap.templates) markRenamed(before, p)
    }
    if (!last) return
    setHistoryRaw({ past, future, at: 0 })
    setProject(p)
    // si torna dove è avvenuta la modifica, se c'è ancora
    const where = last.where
    const exists =
      !!where &&
      (where.kind === 'set'
        ? where.index < p.sets.length
        : where.kind === 'template'
          ? p.templates.some((x) => x.name === where.name)
          : (p.documents ?? []).some((x) => x.name === where.name))
    if (where && exists) {
      if (where.kind === 'template')
        setEditorRestore({ side: last.side, selection: last.selection })
      if (!samePlace(where, selected)) setSelected(where)
    }
  }

  /** Dopo una rinomina: template e fogli cambiati vanno salvati, l'editor riparte dal template nuovo */
  const markRenamed = (before: LoadedProject, after: LoadedProject): void => {
    const tpls = after.templates.filter((t, i) => t !== before.templates[i]).map((t) => t.name)
    const sheets = after.sets.flatMap((x, i) =>
      x.data && x.data !== before.sets[i].data ? [x.data.name] : []
    )
    if (tpls.length) {
      setDirty((d) => new Set([...d, ...tpls]))
      setEditorRev((r) => r + 1)
    }
    if (sheets.length) setDirtySheets((d) => new Set([...d, ...sheets]))
  }

  /** Crea, modifica, rinomina (con `oldName`) o elimina (def null) uno stile del progetto */
  const saveStyle = useCallback(
    (name: string, def: string | null, oldName?: string, group?: string): void => {
      setProject((p) => {
        if (!p) return p
        const renaming = !!oldName && oldName !== name && def !== null
        const base = renaming ? renameReferences(p, 'style', oldName, name) : p
        const styles = { ...base.file.styles }
        if (renaming) delete styles[oldName]
        if (def === null) delete styles[name]
        else styles[name] = def
        setHistory((h) => ({
          past: [
            ...h.past.slice(-99),
            { sets: p.sets, file: p.file, templates: renaming ? p.templates : undefined }
          ],
          future: [],
          at: 0
        }))
        if (renaming) markRenamed(p, base)
        let order = renaming
          ? renameInOrder(base.file.order, 'styles', oldName, name)
          : base.file.order
        if (def === null) order = setGroup(order, 'styles', name, '')
        else if (group !== undefined) order = setGroup(order, 'styles', name, group)
        return { ...base, file: { ...base.file, styles, order } }
      })
      setFileDirty(true)
    },
    [setProject, setHistory]
  )

  // Note del progetto: si scrivono subito su disco, poco dopo l'ultima modifica, senza passare dal
  // salvataggio del progetto né dall'annulla
  const noteTimers = useRef(new Map<string, { timer: number; text: string }>())
  const writeNote = (name: string, text: string, oldName?: string): Promise<void> =>
    window.api.saveNote(name, text, oldName).catch((e) => setError(messageFromError(e)))
  const flushNote = (name: string): void => {
    const pending = noteTimers.current.get(name)
    if (!pending) return
    window.clearTimeout(pending.timer)
    noteTimers.current.delete(name)
    void writeNote(name, pending.text)
  }
  const setNotes = (change: (notes: ProjectNote[]) => ProjectNote[]): void =>
    setProject((p) => p && { ...p, notes: change(p.notes ?? []) })
  const changeNote = (name: string, text: string): void => {
    setNotes((notes) => notes.map((n) => (n.name === name ? { ...n, text } : n)))
    const old = noteTimers.current.get(name)
    if (old) window.clearTimeout(old.timer)
    noteTimers.current.set(name, { text, timer: window.setTimeout(() => flushNote(name), 600) })
  }
  /** "Fine test": scrive il riassunto, lo aggiunge alla sezione Playtest e lo apre */
  const stopPlaytest = async (): Promise<void> => {
    setPlaytestStopping(true)
    try {
      const done = await window.api.playtestStop()
      setPlaytest({ recording: false })
      if (done) {
        setProject(
          (p) =>
            p && {
              ...p,
              playtests: [done, ...(p.playtests ?? []).filter((x) => x.name !== done.name)]
            }
        )
        setViewingPlaytest(done.name)
      }
    } catch (e) {
      setError(messageFromError(e))
    } finally {
      setPlaytestStopping(false)
    }
  }
  /** Riscrive il riassunto di un playtest dagli eventi registrati, con i nomi di adesso */
  /** Le note di un playtest in una nota nuova del progetto (Raccogli le note) */
  const collectPlaytestNotes = async (playtest: string, lines: string[]): Promise<void> => {
    const names = new Set((project?.notes ?? []).map((n) => n.name))
    const base = t('playtest.notesName', { name: playtest }).replace(/[\\/:*?"<>|]/g, '-')
    let name = base
    for (let i = 2; names.has(name); i++) name = `${base} ${i}`
    const text = `# ${t('playtest.notesTitle', { name: playtest })}\n\n${lines.join('\n')}\n`
    await writeNote(name, text)
    setNotes((notes) => [...notes, { name, text }].sort((a, b) => a.name.localeCompare(b.name)))
    setViewingPlaytest(null)
    setOpenNote(name)
  }
  const regeneratePlaytest = async (name: string): Promise<void> => {
    if (!project) return
    try {
      const text = await window.api.playtestRegenerate(
        name,
        playtestCatalog(project),
        lang === 'it' ? 'it' : 'en'
      )
      if (text == null) {
        setError(msg('playtest.noRaw'))
        return
      }
      setProject(
        (p) =>
          p && {
            ...p,
            playtests: (p.playtests ?? []).map((x) => (x.name === name ? { name, text } : x))
          }
      )
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  /** Le risposte alle domande date dopo la partita, dalla finestra del playtest */
  const [laterAnswers, setLaterAnswers] = useState<{
    name: string
    text: string
    questions: TableQuestion[]
    seats: { seat: number; name: string }[]
    answered: Map<number, FeedbackAnswer[]>
  } | null>(null)
  /** Le domande di una partita, o quelle che il suo tavolo ha adesso */
  const questionsOf = (rec: PlaytestRecord): TableQuestion[] => {
    if (rec.feedback?.questions.length) return rec.feedback.questions
    const file = project?.tables?.find((x) => x.name === (rec.tableBase ?? rec.table))
    return file ? (tableFileSchema(file.text).questions ?? []) : []
  }
  /** Scrive il log e il riassunto di un playtest, e aggiorna il progetto */
  const rewritePlaytest = async (name: string, text: string): Promise<boolean> => {
    const rec = tableRecordFromJsonl(text)
    if (!rec) return false
    const md = playtestMarkdown(rec, `${name}.jsonl`, lang === 'it' ? 'it' : 'en')
    await window.api.writePlaytest(name, text, md)
    setProject(
      (p) =>
        p && {
          ...p,
          playtests: (p.playtests ?? []).map((x) => (x.name === name ? { name, text: md } : x))
        }
    )
    return true
  }
  const [sendQuestions, setSendQuestions] = useState<
    (Omit<QuestionnaireLink, 'to' | 'lang'> & { to?: string; contacts: [string, string][] }) | null
  >(null)
  const [pasteReplies, setPasteReplies] = useState(false)
  /** «Annota una partita al tavolo vero» è aperta */
  const [physicalOpen, setPhysicalOpen] = useState(false)
  const [promoOpen, setPromoOpen] = useState(false)
  const [tuckOpen, setTuckOpen] = useState(false)
  const [protoOpen, setProtoOpen] = useState(false)
  /** I punti aperti: la finestra, con il set o il componente da cui è stata aperta */
  const [pointsOpen, setPointsOpen] = useState<{ target?: PointsTarget } | null>(null)
  const [lexiconOpen, setLexiconOpen] = useState(false)
  const openSendQuestions = async (name: string): Promise<void> => {
    if (!project) return
    try {
      const log = (await window.api.readPlaytestLogs()).find((l) => l.name === name)
      const rec = log ? tableRecordFromJsonl(log.text) : null
      if (!rec) {
        setError(msg('playtest.noRaw'))
        return
      }
      const questions = questionsOf(rec)
      if (!questions.length) {
        setError(msg('playtest.noQuestions'))
        return
      }
      const file = project.tables?.find((x) => x.name === (rec.tableBase ?? rec.table))
      const to = file ? tableFileSchema(file.text).answersEmail : undefined
      setSendQuestions({
        // l'inizio della partita: lo stesso codice del link mostrato al tavolo
        id: rec.started,
        game: rec.game,
        table: rec.table ?? '',
        questions,
        ...(to ? { to } : {}),
        contacts: Object.entries(rec.contacts ?? {}).map(([p, c]) => [rec.names[p] || p, c])
      })
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  /** Le risposte incollate: ognuna va nel playtest che dice il suo codice */
  const addPastedReplies = async (
    text: string
  ): Promise<{ added: { name: string; playtest: string }[]; missing: string[] }> => {
    const replies = parseReplies(text)
    const logs = await window.api.readPlaytestLogs()
    const added: { name: string; playtest: string }[] = []
    const missing: string[] = []
    const texts = new Map(logs.map((l) => [l.name, l.text]))
    // il codice è l'inizio della partita (o, nei primi link, il nome del playtest)
    const byStart = new Map(
      logs.flatMap((l) => {
        const started = tableRecordFromJsonl(l.text)?.started
        return started ? [[started, l.name] as const] : []
      })
    )
    for (const r of replies) {
      const name = texts.has(r.id) ? r.id : byStart.get(r.id)
      const log = name ? texts.get(name) : undefined
      const rec = log ? tableRecordFromJsonl(log) : null
      if (!log || !rec) {
        missing.push(r.id)
        continue
      }
      const questions = questionsOf(rec)
      const next = logWithAnswer(log, questions, r.name, r.values.slice(0, questions.length), [
        ...Object.keys(rec.colors ?? {})
      ])
      if (name && (await rewritePlaytest(name, next))) {
        texts.set(name, next)
        added.push({ name: r.name, playtest: name })
      }
    }
    return { added, missing }
  }
  const openLaterAnswers = async (name: string): Promise<void> => {
    if (!project) return
    try {
      const log = (await window.api.readPlaytestLogs()).find((l) => l.name === name)
      const rec = log ? tableRecordFromJsonl(log.text) : null
      if (!log || !rec) {
        setError(msg('playtest.noRaw'))
        return
      }
      const questions = questionsOf(rec)
      if (!questions.length) {
        setError(msg('playtest.noQuestions'))
        return
      }
      const players = [
        ...new Set([
          ...Object.keys(rec.colors ?? {}),
          ...(rec.feedback?.answers ?? []).map((a) => a.player)
        ])
      ]
      setLaterAnswers({
        name,
        text: log.text,
        questions,
        seats: players.map((n, seat) => ({ seat, name: n })),
        answered: new Map(
          players.flatMap((n, seat): [number, FeedbackAnswer[]][] => {
            const a = rec.feedback?.answers.find((x) => x.player === n)
            return a ? [[seat, a.values]] : []
          })
        )
      })
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const saveLaterAnswer = async (seat: number, values: FeedbackAnswer[]): Promise<void> => {
    const st = laterAnswers
    if (!st) return
    const player = st.seats[seat]?.name
    if (player === undefined) return
    const text = logWithAnswer(
      st.text,
      st.questions,
      player,
      values,
      st.seats.map((x) => x.name)
    )
    try {
      if (!(await rewritePlaytest(st.name, text))) return
      setLaterAnswers({ ...st, text, answered: new Map(st.answered).set(seat, values) })
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const newNote = async (): Promise<void> => {
    const names = new Set((project?.notes ?? []).map((n) => n.name))
    const base = t('notes.newName')
    let name = base
    for (let i = 2; names.has(name); i++) name = `${base} ${i}`
    await writeNote(name, '')
    setNotes((notes) => [...notes, { name, text: '' }].sort((a, b) => a.name.localeCompare(b.name)))
    setOpenNote(name)
  }
  const renameNote = async (from: string, to: string): Promise<void> => {
    const pending = noteTimers.current.get(from)
    if (pending) window.clearTimeout(pending.timer)
    noteTimers.current.delete(from)
    const text = pending?.text ?? project?.notes?.find((n) => n.name === from)?.text ?? ''
    try {
      await window.api.saveNote(to, text, from)
    } catch (e) {
      setError(messageFromError(e))
      return
    }
    setNotes((notes) =>
      notes
        .map((n) => (n.name === from ? { name: to, text } : n))
        .sort((a, b) => a.name.localeCompare(b.name))
    )
    setOpenNote(to)
  }
  const deleteNote = async (name: string): Promise<void> => {
    const pending = noteTimers.current.get(name)
    if (pending) window.clearTimeout(pending.timer)
    noteTimers.current.delete(name)
    await window.api.deleteNote(name).catch((e) => setError(messageFromError(e)))
    setNotes((notes) => notes.filter((n) => n.name !== name))
    setOpenNote((o) => (o === name ? null : o))
  }
  const closeNote = (): void => {
    if (openNote) flushNote(openNote)
    setOpenNote(null)
  }

  const documents = useDocuments(project, setProject, setError)
  const tables = useDocuments(project, setProject, setError, 'tables')
  const newTable = async (): Promise<void> => {
    const name = await tables.restore(t('tables.newName'), 'players 1-4\narea common\n')
    openTable(name)
  }
  const tableMenu = (name: string): MenuItem[] => [
    { label: t('tables.open'), onClick: () => openTable(name) },
    { label: t('rename.ok'), onClick: () => setRenamingItem({ kind: 'table', name }) },
    {
      label: t('sidebar.duplicate'),
      onClick: () =>
        void tables.restore(name, project?.tables?.find((x) => x.name === name)?.text ?? '')
    },
    'sep',
    {
      label: t('tables.delete'),
      danger: true,
      onClick: () =>
        void confirmKey(t, 'tables.deleteConfirm', { name }, { danger: true }).then((ok) => {
          if (ok) void tables.remove(name)
        })
    }
  ]
  /** I profili dei bot riletti dal disco, dopo una modifica fatta da qui */
  const refreshBots = async (): Promise<void> => {
    const bots = await window.api.listBots()
    setProject((p) => p && { ...p, bots })
  }
  /** Apre un profilo su un tavolo che lo usa (il primo), in Prepara il tavolo › Bot */
  const openBot = (name: string): void => {
    const tablesList = project?.tables ?? []
    const bot = project?.bots?.find((b) => b.name === name)
    if (!tablesList.length || !bot) {
      setError(msg('manage.bots.noTable'))
      return
    }
    const profile = parseBot(bot.text, name)
    const table = tablesList.find((x) => botFits(profile, x.name)) ?? tablesList[0]
    setTableStart(table.name)
    setBotStart(name)
    setTableOpen(true)
  }
  const freeBotName = (base: string): string => {
    const taken = new Set((project?.bots ?? []).map((b) => b.name.toLowerCase()))
    if (!taken.has(base.toLowerCase())) return base
    let n = 2
    while (taken.has(`${base} ${n}`.toLowerCase())) n++
    return `${base} ${n}`
  }
  const newBot = async (): Promise<void> => {
    const taken = new Set((project?.bots ?? []).map((b) => b.name.toLowerCase()))
    let n = 1
    while (taken.has(t('table.botEdit.newName', { n }).toLowerCase())) n++
    const name = t('table.botEdit.newName', { n })
    try {
      const first = project?.tables?.[0]
      const steps = first
        ? [...new Set((tableFileSchema(first.text).flow?.phases ?? []).flatMap((p) => p.steps))]
        : []
      await window.api.saveBot(
        name,
        newBotText(
          name,
          first?.name ?? '',
          [t('table.botEdit.newComment')],
          steps.map((s) => ({ name: s, comment: t('table.botEdit.stepComment', { step: s }) }))
        )
      )
      await refreshBots()
    } catch (e) {
      setError(messageFromError(e))
      return
    }
    openBot(name)
  }
  const botMenu = (name: string): MenuItem[] => [
    { label: t('manage.bots.open'), onClick: () => openBot(name) },
    {
      label: t('sidebar.duplicate'),
      onClick: () => {
        const text = project?.bots?.find((b) => b.name === name)?.text ?? ''
        void window.api
          .saveBot(freeBotName(name), text)
          .then(refreshBots, (e) => setError(messageFromError(e)))
      }
    },
    'sep',
    {
      label: t('sidebar.delete'),
      danger: true,
      onClick: () =>
        void confirmKey(t, 'manage.bots.deleteConfirm', { name }, { danger: true }).then((ok) => {
          if (ok)
            void window.api.deleteBot(name).then(refreshBots, (e) => setError(messageFromError(e)))
        })
    }
  ]
  const renamePlaytest = async (from: string, to: string): Promise<boolean> => {
    try {
      await window.api.renamePlaytest(from, to)
    } catch (e) {
      setError(messageFromError(e))
      return false
    }
    setProject(
      (p) =>
        p && {
          ...p,
          playtests: (p.playtests ?? [])
            .map((x) => (x.name === from ? { ...x, name: to } : x))
            .sort((a, b) => b.name.localeCompare(a.name))
        }
    )
    setViewingPlaytest((v) => (v === from ? to : v))
    return true
  }
  const playtestMenu = (name: string): MenuItem[] => [
    { label: t('rename.ok'), onClick: () => setRenamingItem({ kind: 'playtest', name }) },
    'sep',
    {
      label: t('sidebar.delete'),
      danger: true,
      onClick: () =>
        void confirmKey(t, 'playtest.deleteConfirm', { name }, { danger: true }).then(
          async (ok) => {
            if (!ok) return
            try {
              await window.api.deletePlaytest(name)
            } catch (e) {
              setError(messageFromError(e))
              return
            }
            setProject(
              (p) => p && { ...p, playtests: (p.playtests ?? []).filter((x) => x.name !== name) }
            )
            setViewingPlaytest((v) => (v === name ? null : v))
          }
        )
    }
  ]
  const openDocument = selected.kind === 'document' ? selected.name : null
  /** Esporta ▾ › Questo documento…: la finestra di esportazione del documento aperto */
  const [docExportRequest, setDocExportRequest] = useState(0)
  // i documenti seguono le rinomine (set, colonne, valori delle carte, livelli, variabili,
  // stili), da qualunque parte arrivino: modifica, annulla, file ricaricato
  const [refsNotice, setRefsNotice] = useState<string | null>(null)
  const refsBefore = useRef<{ folder: string; snap: RefSnapshot } | null>(null)
  useEffect(() => {
    if (!project) {
      refsBefore.current = null
      return
    }
    const snap: RefSnapshot = {
      sets: project.sets,
      templates: project.templates,
      variables: project.file.variables,
      styles: project.file.styles
    }
    const prev = refsBefore.current
    refsBefore.current = { folder: project.folder, snap }
    if (!prev || prev.folder !== project.folder) return
    const docs = followInDocuments(project.documents ?? [], prev.snap, snap)
    // anche le note mostrano variabili, stili e carte: seguono le stesse rinomine
    const notes = followInDocuments(project.notes ?? [], prev.snap, snap)
    // i tavoli di gioco nominano set, colonne e variabili; le partite salvate i set delle carte
    const tbl = followInTables(project.tables ?? [], prev.snap, snap)
    const renamed = renamedSets(prev.snap, snap)
    if (renamed.size && !window.api.isWeb)
      void (async () => {
        try {
          for (const g of await window.api.listTableGames()) {
            const text = await window.api.readTableGame(g.name)
            const next = text ? followInGame(text, renamed) : null
            if (next) await window.api.saveTableGame(g.name, next)
          }
        } catch {
          // una partita che non si legge resta com'è
        }
      })()
    if (!docs.changed.length && !notes.changed.length && !tbl.changed.length) return
    for (const d of docs.changed) documents.change(d.name, d.text)
    for (const n of notes.changed) changeNote(n.name, n.text)
    for (const d of tbl.changed) {
      tables.change(d.name, d.text)
      tables.flush(d.name)
    }
    setRefsNotice(
      t('doc.refsUpdated', {
        n: docs.count + notes.count + tbl.count,
        docs: [...docs.changed, ...notes.changed, ...tbl.changed].map((d) => d.name).join(', ')
      })
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    project?.folder,
    project?.sets,
    project?.templates,
    project?.file.variables,
    project?.file.styles
  ])
  /**
   * Sostituisce nei punti scelti del cerca nel progetto, dopo un backup con un nome che lo dice.
   * Documenti e note si scrivono subito; dati, template e variabili si salvano e si annullano
   * come le altre modifiche.
   */
  const replaceAcrossProject = async (
    hits: FindHit[],
    query: string,
    replacement: string
  ): Promise<number> => {
    if (!project) return 0
    // il backup deve avere i documenti e le note come sono adesso
    for (const d of project.documents ?? []) documents.flush(d.name)
    for (const n of project.notes ?? []) flushNote(n.name)
    await window.api.createBackup(t('findAll.backupLabel', { query }))
    const r = replaceInProject(findScope(project), hits, replacement)
    for (const d of r.documents) documents.change(d.name, d.text)
    for (const n of r.notes) changeNote(n.name, n.text)
    const variablesChanged = r.variables !== (project.file.variables ?? {})
    if (r.sets === project.sets && r.templates === project.templates && !variablesChanged)
      return r.count
    const synced = syncDerived(project.templates, r.templates)
    setHistory((h) => ({
      past: [
        ...h.past.slice(-99),
        {
          sets: project.sets,
          file: project.file,
          templates: r.templates !== project.templates ? project.templates : undefined
        }
      ],
      future: [],
      at: 0
    }))
    setProject(
      (p) =>
        p && {
          ...p,
          sets: r.sets,
          templates: synced.templates,
          file: variablesChanged ? { ...p.file, variables: r.variables } : p.file
        }
    )
    const sheets = r.sets.flatMap((x, i) =>
      x.data && x.data !== project.sets[i].data ? [x.data.name] : []
    )
    if (sheets.length) setDirtySheets((d) => new Set([...d, ...sheets]))
    const templates = r.templates
      .filter((x, i) => x !== project.templates[i])
      .map((x) => x.name)
      .concat(synced.changed)
    if (templates.length) {
      setDirty((d) => new Set([...d, ...templates]))
      setEditorRev((v) => v + 1)
    }
    if (variablesChanged) setFileDirty(true)
    return r.count
  }
  /**
   * Dopo lo spostamento di immagini in un'altra cartella: i riferimenti scritti con la cartella
   * (images/spada) si aggiornano; quelli con il solo nome continuano a funzionare. Si annulla con
   * ⌘Z come le altre modifiche, ma i file restano dove sono.
   */
  const retargetImages = (moves: { from: string; to: string }[]): void => {
    if (!project) return
    for (const d of project.documents ?? []) documents.flush(d.name)
    const docs = project.documents ?? []
    const r = retargetImageRefs(
      {
        templates: project.templates,
        sets: project.sets,
        documents: docs,
        variables: project.file.variables ?? {},
        styles: project.file.styles ?? {},
        cover: project.file.cover
      },
      movedRefs(moves)
    )
    if (!r.count) return
    r.documents.forEach((d, i) => d !== docs[i] && documents.change(d.name, d.text))
    const fileChanged =
      r.variables !== (project.file.variables ?? {}) ||
      r.styles !== (project.file.styles ?? {}) ||
      r.cover !== project.file.cover
    if (r.sets === project.sets && r.templates === project.templates && !fileChanged) return
    const synced = syncDerived(project.templates, r.templates)
    setHistory((h) => ({
      past: [
        ...h.past.slice(-99),
        {
          sets: project.sets,
          file: project.file,
          templates: r.templates !== project.templates ? project.templates : undefined
        }
      ],
      future: [],
      at: 0
    }))
    setProject(
      (p) =>
        p && {
          ...p,
          sets: r.sets,
          templates: synced.templates,
          file: fileChanged
            ? { ...p.file, variables: r.variables, styles: r.styles, cover: r.cover }
            : p.file
        }
    )
    const sheets = r.sets.flatMap((x, i) =>
      x.data && x.data !== project.sets[i].data ? [x.data.name] : []
    )
    if (sheets.length) setDirtySheets((d) => new Set([...d, ...sheets]))
    const templates = r.templates
      .filter((x, i) => x !== project.templates[i])
      .map((x) => x.name)
      .concat(synced.changed)
    if (templates.length) {
      setDirty((d) => new Set([...d, ...templates]))
      setEditorRev((v) => v + 1)
    }
    if (fileChanged) setFileDirty(true)
  }
  /** Pacchetto di un template o di un set (ZIP con immagini, font, variabili e stili) */
  const savePackage = async (kind: 'template' | 'set', name: string): Promise<void> => {
    if (!project) return
    try {
      const r = await exportPackage(project, { kind, name })
      if (r)
        await showNotice(
          t,
          t('package.saved', { name }),
          t('package.savedDetail', {
            file: r.path,
            templates: r.manifest.templates.length,
            files: r.manifest.assets.length
          })
        )
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  /**
   * Uno ZIP scelto o trascinato sulla finestra: il progetto intero (con stella.json) si estrae in
   * una cartella nuova e si apre; un pacchetto va nel progetto aperto
   */
  const openZipRef = useRef<(picked: { name: string; data: Uint8Array }) => Promise<void>>(
    async () => undefined
  )
  useEffect(() => {
    openZipRef.current = async (picked) => {
      try {
        const summary = await window.api.inspectProjectZip(picked.data)
        if (summary?.backup && !window.api.isWeb) {
          await showNotice(t, t('projectZip.isBackup.title'), t('projectZip.isBackup'))
          return
        }
        if (summary) {
          setImportingZip({ file: picked.name, data: picked.data, summary })
          return
        }
        const current = projectRef.current
        if (!current) {
          await showNotice(t, t('projectZip.notProject', { file: picked.name }))
          return
        }
        setImportingPackage(await readPackage(current, picked))
      } catch (err) {
        setError(messageFromError(err))
      }
    }
  })
  const chooseZip = async (): Promise<void> => {
    try {
      const picked = await window.api.openPackage()
      if (picked) await openZipRef.current(picked)
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const chooseImportPackage = (): Promise<void> => chooseZip()

  /** Lo ZIP con tutto il progetto, com'è sul disco: le modifiche si salvano prima */
  const exportProjectZip = async (): Promise<void> => {
    if (!project) return
    if (anyDirty) {
      if (
        !(await askConfirm({
          title: t('projectZip.saveFirst.title'),
          message: t('projectZip.saveFirst'),
          ok: t('projectZip.saveFirst.ok')
        }))
      )
        return
      if (!(await saveAll())) return
    }
    try {
      const path = await window.api.exportProjectZip()
      if (path) await showNotice(t, t('projectZip.exported'), path)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  // la cartella delle immagini nuove: si legge dal progetto e si scrive nel progetto
  const imagesFolder = project?.file.imagesFolder
  useEffect(() => setImagesFolderState(imagesFolder), [imagesFolder])
  useEffect(() => {
    onImagesFolderChange((folder) => {
      setProject((p) => {
        if (!p) return p
        const file: ProjectFile = { ...p.file, imagesFolder: folder }
        if (!folder) delete file.imagesFolder
        return { ...p, file }
      })
      setFileDirty(true)
    })
    return () => onImagesFolderChange(null)
  }, [setProject])

  // le cartelle di immagini condivise (3.4): si leggono dal progetto e si scrivono nel progetto
  const sharedNames = project?.file.sharedFolders
  const sharedMissing = project?.sharedMissing
  useEffect(
    () => setSharedFoldersState(sharedNames ?? [], sharedMissing ?? []),
    [sharedNames, sharedMissing]
  )
  useEffect(() => {
    onSharedFoldersChange((names) => {
      setProject((p) => {
        if (!p) return p
        const file: ProjectFile = { ...p.file, sharedFolders: names }
        if (!names.length) delete file.sharedFolders
        return { ...p, file }
      })
      setFileDirty(true)
    })
    return () => onSharedFoldersChange(null)
  }, [setProject])

  // un pacchetto .zip lasciato cadere in un punto qualsiasi della finestra si apre come con
  // Importa pacchetto…: le zone che accettano immagini lasciano passare gli .zip
  useEffect(() => {
    const onDrop = async (e: DragEvent): Promise<void> => {
      const file = Array.from(e.dataTransfer?.files ?? []).find((f) =>
        f.name.toLowerCase().endsWith('.zip')
      )
      if (!file) return
      e.preventDefault()
      try {
        const data = new Uint8Array(await file.arrayBuffer())
        await openZipRef.current({ name: file.name, data })
      } catch (err) {
        setError(messageFromError(err))
      }
    }
    const listener = (e: DragEvent): void => void onDrop(e)
    window.addEventListener('drop', listener)
    return () => window.removeEventListener('drop', listener)
  }, [t])

  /**
   * Mette nel progetto il contenuto del pacchetto, con le scelte per quello che c'era già: prima
   * un backup; file subito su disco, template, set, variabili e stili come modifiche da salvare
   */
  /** Il template della libreria che si sta importando: finita l'importazione lo si collega */
  const libraryTake = useRef<{
    opened: OpenedPackage
    folder: string
    name: string
    print: string
  } | null>(null)
  /** Un template della libreria: si importa come un pacchetto, con la stessa finestra di scelta */
  const takeLibraryTemplate = async (
    folder: string,
    name: string,
    print: string
  ): Promise<void> => {
    if (!project) return
    try {
      const picked = await window.api.readLibraryTemplate(folder, name)
      if (!picked) {
        setError({ key: 'sharedLibrary.templateMissing', params: { name, folder } })
        return
      }
      const opened = await readPackage(project, picked)
      libraryTake.current = { opened, folder, name, print }
      setLibraryOpen(null)
      setImportingPackage(opened)
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const importPackage = async (
    opened: OpenedPackage,
    choices: Record<string, ConflictChoice>
  ): Promise<void> => {
    if (!project) return
    const plan = planImport(
      opened.manifest,
      {
        templates: project.templates,
        sets: project.sets,
        assets: project.assets,
        variables: project.file.variables ?? {},
        styles: project.file.styles ?? {},
        notes: project.notes ?? []
      },
      opened.conflicts,
      choices
    )
    if (plan.sets.length) {
      if (dataLocked()) return
      if (project.file.dataFile.toLowerCase().endsWith('.csv')) {
        setError({ key: 'save.csvOneSheet' })
        return
      }
    }
    setImportingPackage(null)
    try {
      await window.api.createBackup(t('package.backupLabel', { name: opened.manifest.name }))
      if (plan.files.length)
        publishAssetsUpdate(
          await window.api.writeAssetFiles(
            plan.files.map((f) => ({ path: f.to, data: opened.files.get(f.from)! })),
            plan.files.flatMap((f) => (f.replaces ? [f.replaces] : [])),
            plan.sources
          )
        )
    } catch (e) {
      setError(messageFromError(e))
      return
    }
    const added = plan.templates.map((x) => {
      const tpl = normalizeTemplate(x.raw)
      const old = project.templates.find((o) => o.name === tpl.name)
      return old?.file ? { ...tpl, file: old.file } : tpl
    })
    const names = new Set(added.map((x) => x.name))
    const templatesChanged = added.length > 0
    let sets = project.sets
    let defs = project.file.sets
    for (const { set, replace } of plan.sets) {
      const def = { ...set.definition }
      const data: Sheet = { name: def.name, headers: set.sheet.headers, rows: set.sheet.rows }
      const i = replace ? sets.findIndex((x) => x.name === def.name) : -1
      if (i >= 0) {
        sets = sets.map((x, j) =>
          j === i ? { ...def, data: { ...data, origin: x.data?.origin } } : x
        )
        defs = defs.map((x) => (x.name === def.name ? def : x))
      } else {
        sets = [...sets, { ...def, data }]
        defs = [...defs, def]
      }
    }
    const varsChanged = Object.keys(plan.variables).length > 0
    const stylesChanged = Object.keys(plan.styles).length > 0
    const groupsChanged = Object.keys(plan.groups).length > 0
    const fileChanged = plan.sets.length > 0 || varsChanged || stylesChanged || groupsChanged
    // le note del pacchetto (come è fatto un template pronto) si scrivono subito, come le altre
    try {
      for (const n of plan.notes) await window.api.saveNote(n.name, n.text)
    } catch (e) {
      setError(messageFromError(e))
    }
    if (plan.notes.length)
      setNotes((notes) => [...notes, ...plan.notes].sort((a, b) => a.name.localeCompare(b.name)))
    setHistory((h) => ({
      past: [
        ...h.past.slice(-99),
        {
          sets: project.sets,
          file: project.file,
          templates: templatesChanged ? project.templates : undefined
        }
      ],
      future: [],
      at: 0
    }))
    setProject(
      (p) =>
        p && {
          ...p,
          sets,
          templates: templatesChanged
            ? resolveTemplates([...p.templates.filter((x) => !names.has(x.name)), ...added])
                .templates
            : p.templates,
          file: fileChanged
            ? {
                ...p.file,
                sets: defs,
                variables: { ...(p.file.variables ?? {}), ...plan.variables },
                styles: { ...(p.file.styles ?? {}), ...plan.styles },
                ...(groupsChanged ? { order: withGroups(p.file.order, plan.groups) } : {})
              }
            : p.file
        }
    )
    if (templatesChanged) {
      setDirty((d) => new Set([...d, ...names]))
      setEditorRev((v) => v + 1)
    }
    if (plan.sets.length)
      setDirtySheets((d) => new Set([...d, ...plan.sets.map((x) => x.set.definition.name)]))
    // preso dalla libreria di una cartella condivisa: il progetto ricorda com'era
    const taken = libraryTake.current
    if (taken && taken.opened === opened) {
      libraryTake.current = null
      setProject(
        (p) => p && { ...p, file: linkTemplate(p.file, taken.folder, taken.name, taken.print) }
      )
      setFileDirty(true)
    }
    if (fileChanged) setFileDirty(true)
    if (plan.sets.length) {
      const first = plan.sets[0].set.definition.name
      const i = sets.findIndex((x) => x.name === first)
      if (i >= 0) setSelected({ kind: 'set', index: i })
    } else if (added.length) setSelected({ kind: 'template', name: added[added.length - 1].name })
    if (plan.renamed.length)
      await showNotice(
        t,
        t('package.renamedTitle'),
        plan.renamed.map((r) => `${r.from} → ${r.to}`).join(', ')
      )
    // la nota di un template pronto spiega com'è fatto: si apre subito
    if (plan.notes.length) setOpenNote(plan.notes[0].name)
  }

  /** Apre il punto di un risultato del cerca nel progetto */
  const openFound = (place: FindPlace): void => {
    setFindingAll(false)
    if (place.kind === 'document') setSelected({ kind: 'document', name: place.name })
    else if (place.kind === 'note') setOpenNote(place.name)
    else if (place.kind === 'cell') setSelected({ kind: 'set', index: place.set })
    else if (place.kind === 'layer') setSelected({ kind: 'template', name: place.template })
    else setEditingVariable(place.name)
  }
  useEffect(() => {
    if (!refsNotice) return undefined
    const timer = window.setTimeout(() => setRefsNotice(null), 8000)
    return () => window.clearTimeout(timer)
  }, [refsNotice])
  // lasciando un documento le modifiche in attesa si scrivono subito
  useEffect(() => {
    if (!openDocument) return undefined
    return () => documents.flush(openDocument)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDocument])
  const newDocument = async (): Promise<void> => {
    const name = await documents.create(t('documents.newName'))
    if (name) setSelected({ kind: 'document', name })
  }
  /**
   * Un documento di Word diventa un documento del progetto: il testo in Markdown, le immagini in
   * assets/documents/<nome>/. Alla fine dice che cosa di Word non è passato.
   */
  const importWordDocument = async (): Promise<void> => {
    if (!project) return
    try {
      const picked = await window.api.openWordFile()
      if (!picked) return
      const name = docxName(picked.name)
      const result = await importDocx(picked.data, name, project.assets).catch(() => {
        throw new Error(t('documents.word.unreadable', { file: picked.name }))
      })
      if (result.images.length)
        publishAssetsUpdate(await window.api.writeAssetFiles(result.images, [], {}))
      const created = await documents.restore(name, result.markdown)
      if (created) setSelected({ kind: 'document', name: created })
      if (result.lost.length)
        await showNotice(
          t,
          t('documents.word.lostTitle'),
          t('documents.word.lost', {
            what: result.lost.map((l) => t(`documents.word.lost.${l}` as MessageKey)).join(', ')
          })
        )
    } catch (e) {
      setError(messageFromError(e))
    }
  }
  const deleteDocument = async (name: string): Promise<void> => {
    if (!(await confirmKey(t, 'documents.deleteConfirm', { name }, { danger: true }))) return
    await documents.remove(name)
    if (openDocument === name) setSelected(() => ({ kind: 'set', index: 0 }))
  }
  /** Più documenti in un passo, con una sola conferma (Gestisci il progetto) */
  const deleteDocuments = async (names: string[]): Promise<void> => {
    if (names.length === 1) return deleteDocument(names[0])
    if (
      !(await confirmKey(t, 'manage.documents.deleteMany', { n: names.length }, { danger: true }))
    )
      return
    for (const name of names) await documents.remove(name)
    if (openDocument && names.includes(openDocument)) setSelected(() => ({ kind: 'set', index: 0 }))
  }
  /** Una copia del documento con un nome libero (Regolamento 2), che si apre */
  const duplicateDocument = async (name: string): Promise<void> => {
    const text = project?.documents?.find((d) => d.name === name)?.text ?? ''
    const copy = await documents.restore(name, text).catch((e) => {
      setError(messageFromError(e))
      return null
    })
    if (copy) setSelected({ kind: 'document', name: copy })
  }
  const documentMenu = (name: string): MenuItem[] => [
    {
      label: t('sidebar.duplicate'),
      title: t('documents.duplicateHint'),
      onClick: () => void duplicateDocument(name)
    },
    'sep',
    {
      label: t('documents.deleteShort'),
      title: t('documents.delete'),
      danger: true,
      onClick: () => void deleteDocument(name)
    }
  ]

  /** Crea, modifica, rinomina (con `oldName`) o elimina (v null) una variabile del progetto */
  const saveVariable = (
    name: string,
    v: Variable | null,
    oldName?: string,
    group?: string
  ): void => {
    setProject((p) => {
      if (!p) return p
      const renaming = !!oldName && oldName !== name && v !== null
      let base = renaming ? renameReferences(p, 'variable', oldName, name) : p
      // parametri rinominati: cambiano i richiami con il nome, {scambia:dai=3}
      const params = renamedParameters(p.file.variables?.[oldName ?? name], v ?? undefined)
      for (const [was, now] of params)
        base = renameReferences(base, 'parameter', `${name}:${was}`, `${name}:${now}`)
      const variables = { ...base.file.variables }
      if (renaming) delete variables[oldName]
      if (v === null) delete variables[name]
      else variables[name] = v
      setHistory((h) => ({
        past: [
          ...h.past.slice(-99),
          {
            sets: p.sets,
            file: p.file,
            templates: renaming || params.length ? p.templates : undefined
          }
        ],
        future: [],
        at: 0
      }))
      if (renaming || params.length) markRenamed(p, base)
      let order = renaming
        ? renameInOrder(base.file.order, 'variables', oldName, name)
        : base.file.order
      if (v === null) order = setGroup(order, 'variables', name, '')
      else if (group !== undefined) order = setGroup(order, 'variables', name, group)
      return { ...base, file: { ...base.file, variables, order } }
    })
    setFileDirty(true)
  }

  /** Un colore o un testo salvato dal selettore: per un colore si cercano le altre copie del codice */
  const saveFromPicker = (name: string, v: Variable): void => {
    saveVariable(name, v)
    if (v.type === 'color' && /^#[0-9a-f]{3,8}$/i.test(v.color.trim()))
      setColorOffer({ name, color: v.color.trim() })
  }
  /** Dove lo stesso codice è scritto ancora a mano (i nomi delle variabili non si toccano) */
  const colorUses =
    colorOffer && project
      ? findInProject(findScope(project), colorOffer.color, { wholeWord: true }).filter(isColorHit)
      : []
  // nessun'altra copia: non si propone niente (e la proposta non resta in sospeso)
  if (colorOffer && !colorUses.length) setColorOffer(null)

  // app per tablet e telefono: quando va in secondo piano il sistema può chiuderla senza avviso,
  // quindi si salva subito e, se richiesto, si sincronizza con StellaSync
  const background = useRef({
    dirty: anyDirty,
    save: (): Promise<boolean> => Promise.resolve(true),
    sync: stellaSync
  })
  useEffect(() => {
    if (!window.api.mobileApp) return
    const onHide = async (): Promise<void> => {
      if (document.visibilityState !== 'hidden') return
      const b = background.current
      if (b.dirty && !(await b.save())) return
      await b.sync?.background()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  /** Salva tutto; dice se è riuscito (falso anche se l'utente rinuncia o c'è un errore) */
  const saveAll = async (): Promise<boolean> => {
    if (!project || saving) return false
    // un foglio condiviso da più set si scrive una volta; in sola lettura nessuno
    const sheets = readOnlyData
      ? []
      : [
          ...new Map(
            [...project.sets.map((x) => x.data), ...(project.unusedData ?? [])]
              .filter((d): d is Sheet => !!d && dirtySheets.has(d.name))
              .map((d) => [d.name, d])
          ).values()
        ]
    // fogli sul disco che nessun set usa più (set eliminati): escono dal file dati
    const used = new Set([
      ...project.sets.flatMap((x) => (x.data ? [x.data.name, x.data.origin ?? ''] : [])),
      ...project.unusedSheets
    ])
    const removed = readOnlyData
      ? []
      : (project.diskSheets ?? []).filter((x) => !used.has(x) || trashedSheets.has(x))
    // grafici e simili che il salvataggio toglierebbe dal file dati: Stella li tiene quando cambia
    // solo celle, li perde quando deve riscrivere il file (fogli nuovi, rinominati o tolti)
    const losses = project.dataFileLosses ?? []
    const lossConfirm = (): Promise<boolean> =>
      confirmKey(
        t,
        'save.dataLossConfirm',
        { what: losses.map((x) => t(`dataLoss.${x}`)).join(', ') },
        { danger: true }
      )
    const restructure =
      removed.length > 0 ||
      sheets.some((x) => x.origin || !(project.diskSheets ?? []).includes(x.name))
    if (restructure && losses.length && !(await lossConfirm())) return false
    setError(null)
    setSaving(true)
    try {
      // i template eliminati vanno nel cestino prima di scrivere gli altri: un template nuovo con
      // lo stesso nome si scrive poi da capo. Uno rimesso da un annulla resta dov'è; uno da
      // riscrivere (modificato) ci va comunque, il salvataggio lo riscrive subito dopo
      for (const x of trashedTemplates) {
        const back = project.templates.find((y) => y === x.tpl || diskFile(y) === x.file)
        if (!back || (back !== x.tpl && dirty.has(back.name)))
          await window.api.deleteTemplate(x.file)
      }
      setTrashedTemplates([])
      const savedTemplates: Template[] = []
      for (const name of dirty) {
        const tpl = project.templates.find((x) => x.name === name)
        if (!tpl) continue
        await window.api.saveTemplate(tpl)
        savedTemplates.push(tpl)
      }
      setDirty(new Set())
      // i template rinominati ora hanno sul disco il file nuovo
      if (savedTemplates.some((x) => x.origin))
        setProject(
          (p) =>
            p && {
              ...p,
              templates: p.templates.map((x) => {
                if (!x.origin || !savedTemplates.includes(x)) return x
                const tpl = { ...x }
                delete tpl.origin
                return tpl
              })
            }
        )
      let rewritten = false
      if (sheets.length || fileDirty || removed.length) {
        const changes = { file: fileDirty ? project.file : undefined, sheets, removed }
        try {
          // senza conferma il file non si riscrive tutto, se perderebbe qualcosa
          ;({ rewritten } = await window.api.saveData({ ...changes, keepParts: !restructure }))
        } catch (e) {
          if (messageFromError(e).key !== 'save.needsRewrite') throw e
          // i dati restano da salvare
          if (!(await lossConfirm())) return false
          ;({ rewritten } = await window.api.saveData(changes))
        }
      }
      const onDisk = [
        ...project.sets.flatMap((x) => (x.data ? [x.data.name] : [])),
        ...project.unusedSheets
      ]
      // dopo che il file è stato riscritto tutto non c'è più niente da perdere
      setProject(
        (p) => p && { ...p, diskSheets: onDisk, ...(rewritten ? { dataFileLosses: [] } : {}) }
      )
      // i fogli rinominati ora hanno sul disco il nome nuovo
      if (sheets.some((x) => x.origin))
        setProject(
          (p) =>
            p && {
              ...p,
              sets: p.sets.map((x) => {
                if (!x.data?.origin || !sheets.includes(x.data)) return x
                const data = { ...x.data }
                delete data.origin
                return { ...x, data }
              })
            }
        )
      // i ripristinati ora sono nel progetto; quelli tolti di nuovo (annulla) restano nel cestino
      const kept = restored.filter((r) =>
        r.kind === 'template'
          ? project.templates.some((x) => x.name === r.name)
          : project.sets.some((x) => x.data?.name === r.name)
      )
      if (kept.length) await window.api.dropDeleted(kept.map((r) => r.file))
      setRestored([])
      setDirtySheets(new Set())
      setTrashedSheets(new Set())
      setFileDirty(false)
      updateThumbnail(project, false).catch((e) => console.error(e))
      return true
    } catch (e) {
      setError(messageFromError(e))
      return false
    } finally {
      setSaving(false)
    }
  }
  useLayoutEffect(() => {
    background.current = { dirty: anyDirty, save: saveAll, sync: stellaSync }
  })
  // chiudendo la finestra (o uscendo dall'app) con modifiche non salvate: salva, scarta o resta
  const closeRequest = useRef<() => Promise<void>>(async () => undefined)
  const askingClose = useRef(false)
  useEffect(() => {
    closeRequest.current = async () => {
      if (askingClose.current) return
      if (!anyDirty) {
        window.api.closeWindow()
        return
      }
      askingClose.current = true
      try {
        const choice = await askChoice({
          title: t('app.closeUnsaved.title'),
          message: t('app.closeUnsaved', {
            name: project?.file.name || project?.folder.split(/[\\/]/).pop() || ''
          }),
          ok: t('app.closeUnsaved.ok'),
          alt: t('app.closeUnsaved.alt'),
          altDanger: true
        })
        if (choice === 'cancel') return
        if (choice === 'ok' && !(await saveAll())) return
        if (choice === 'alt' && project) await window.api.clearRecovery(project.folder)
        window.api.closeWindow()
      } finally {
        askingClose.current = false
      }
    }
  })
  useEffect(() => window.api.onCloseRequest(() => void closeRequest.current()), [])

  // un file .stella aperto con un doppio clic: all'avvio si apre il suo progetto; ad app già
  // avviata (macOS) prima si chiede delle modifiche non salvate
  const openRequest = useRef<(folder: string) => Promise<void>>(async () => undefined)
  useEffect(() => {
    openRequest.current = async (folder) => {
      if (project?.folder === folder) return
      if (await discardOk()) await load(folder)
    }
  })
  useEffect(() => {
    window.api.launchProject().then(
      (folder) => folder && void openRequest.current(folder),
      (e) => console.error(e)
    )
    return window.api.onOpenProjectRequest((folder) => void openRequest.current(folder))
  }, [])

  // con modifiche non salvate se ne scrive una copia, qualche secondo dopo l'ultima modifica
  useEffect(() => {
    if (!project || window.api.isWeb) return undefined
    const folder = project.folder
    if (!anyDirty) {
      if (recoveryFolder.current === folder) {
        recoveryFolder.current = null
        void window.api.clearRecovery(folder)
      }
      return undefined
    }
    const timer = setTimeout(() => {
      const snapshot: RecoverySnapshot = {
        version: 1,
        file: project.file,
        sets: project.sets,
        templates: project.templates,
        dirty: [...dirty],
        dirtySheets: [...dirtySheets],
        trashedSheets: [...trashedSheets],
        trashedTemplates: trashedTemplates.map((x) => x.file),
        fileDirty
      }
      recoveryFolder.current = folder
      window.api.writeRecovery(folder, JSON.stringify(snapshot)).catch((e) => console.error(e))
    }, RECOVERY_DELAY)
    return () => clearTimeout(timer)
  }, [project, anyDirty, dirty, dirtySheets, trashedSheets, trashedTemplates, fileDirty])

  /**
   * Crea un componente: il set e, con `fresh`, il template nuovo che usa. Con un template nuovo
   * si apre la scheda Template, da disegnare; con uno che c'è già le carte
   */
  const createSet = (
    name: string,
    template: string,
    sheetName: string | null,
    fresh?: Template,
    copies?: string
  ): void => {
    if (!project || (!sheetName && dataLocked())) return
    // un CSV ha un foglio solo: si può collegare quello, non crearne un altro
    if (!sheetName && project.file.dataFile.toLowerCase().endsWith('.csv')) {
      setError({ key: 'save.csvOneSheet' })
      setCreatingSet(false)
      return
    }
    const tpl = fresh ?? project.templates.find((x) => x.name === template) ?? null
    // un foglio non collegato si riprende dal file con le sue righe; si rilegge al salvataggio
    // un foglio già usato da un altro set si condivide: stessi dati, template diverso
    const found = sheetName
      ? (project.sets.find((x) => x.data?.name === sheetName)?.data ??
        project.unusedData?.find((x) => x.name === sheetName))
      : undefined
    // un foglio nuovo ha la colonna delle copie dei set nuovi (`copies`), scritta nel set
    const data: Sheet = found ?? dieSheet(newSheet(sheetName ?? name, tpl), tpl)
    const column = found ? copies : NEW_COPIES
    const def = {
      name,
      template,
      ...(data.name !== name ? { sheet: data.name } : {}),
      ...(column ? { copies: column } : {})
    }
    setHistory((h) => ({
      past: [...h.past, { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      file: { ...project.file, sets: [...project.file.sets, def] },
      sets: [...project.sets, { ...def, data }],
      ...(fresh ? { templates: [...project.templates, fresh] } : {}),
      unusedSheets: project.unusedSheets.filter((x) => x !== data.name)
    })
    if (!sheetName) setDirtySheets((d) => new Set(d).add(data.name))
    if (fresh) setDirty((d) => new Set(d).add(fresh.name))
    setFileDirty(true)
    setSelected({ kind: 'set', index: project.sets.length })
    // dal set alla sua scheda Template: il componente resta quello nuovo
    if (fresh) setSelected({ kind: 'template', name: fresh.name })
    setCreatingSet(false)
  }

  /** Crea un componente da immagini già pronte: il template che le mostra e il foglio già riempito */
  const createPrototype = (name: string, tpl: Template, data: Sheet): void => {
    if (!project || dataLocked()) return
    const def = { name, template: tpl.name, copies: NEW_COPIES }
    setHistory((h) => ({
      past: [...h.past, { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      file: { ...project.file, sets: [...project.file.sets, def] },
      sets: [...project.sets, { ...def, data }],
      templates: [...project.templates, tpl]
    })
    setDirtySheets((d) => new Set(d).add(data.name))
    setDirty((d) => new Set(d).add(tpl.name))
    setFileDirty(true)
    setSelected({ kind: 'set', index: project.sets.length })
    setProtoOpen(false)
  }

  /**
   * Crea un documento avanzato: il template di pagina, la sua variante copertina e il set con
   * due pagine di esempio. Si apre il set, nell'area Documenti
   */
  const createPageDocument = (name: string, width: number, height: number): void => {
    if (!project || dataLocked()) return
    setCreatingPages(false)
    if (project.file.dataFile.toLowerCase().endsWith('.csv')) {
      setError({ key: 'save.csvOneSheet' })
      return
    }
    const taken = templateNames()
    const page = freeTemplateName(t('documents.pageTemplate', { name }), taken)
    const cover = freeTemplateName(t('documents.coverTemplate', { name }), [...taken, page])
    const side = freeTemplateName(t('documents.sideTemplate', { name }), [...taken, page, cover])
    const picture = freeTemplateName(t('documents.pictureTemplate', { name }), [
      ...taken,
      page,
      cover,
      side
    ])
    const back = freeTemplateName(t('documents.backTemplate', { name }), [
      ...taken,
      page,
      cover,
      side,
      picture
    ])
    const doc = pageDocument({ page, cover, side, picture, back, sheet: name }, width, height, {
      title: name,
      subtitle: t('documents.sample.subtitle'),
      heading: t('documents.sample.heading'),
      text: t('documents.sample.text')
    })
    const def = { name, template: page }
    setHistory((h) => ({
      past: [...h.past, { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    setProject({
      ...project,
      file: { ...project.file, sets: [...project.file.sets, def] },
      sets: [...project.sets, { ...def, data: doc.sheet }],
      templates: [...project.templates, ...doc.templates]
    })
    setDirtySheets((d) => new Set(d).add(name))
    setDirty((d) => new Set([...d, ...doc.templates.map((x) => x.name)]))
    setFileDirty(true)
    setSelected({ kind: 'set', index: project.sets.length })
  }

  /** Nome libero per una copia: "Nome copia", "Nome copia 2", ... */
  const copyName = (base: string, taken: string[]): string => {
    const stem = `${base} ${t('duplicate.suffix')}`
    let name = stem
    for (let n = 2; taken.includes(name); n++) name = `${stem} ${n}`
    return name
  }
  const setNames = (): string[] =>
    project
      ? [
          ...project.sets.map((x) => x.name),
          ...project.sets.flatMap((x) => (x.data ? [x.data.name] : [])),
          // il foglio di un set rinominato ha ancora il nome vecchio finché non si salva
          ...project.sets.flatMap((x) => (x.data?.origin ? [x.data.origin] : [])),
          ...project.unusedSheets
        ]
      : []
  const templateNames = (): string[] =>
    project
      ? project.templates.flatMap((x) => [
          x.name,
          x.file ?? x.name,
          ...(x.origin ? [x.origin] : [])
        ])
      : []

  const duplicateSet = (index: number, name: string): void => {
    if (!project || dataLocked()) return
    const src = project.sets[index]
    if (project.file.dataFile.toLowerCase().endsWith('.csv')) {
      setError({ key: 'save.csvOneSheet' })
      return
    }
    const data: Sheet = src.data
      ? { ...src.data, name, rows: src.data.rows.map((r) => [...r]) }
      : { name, headers: [copiesColumn(src)], rows: [] }
    const def = { name, template: src.template, ...(src.copies ? { copies: src.copies } : {}) }
    setHistory((h) => ({
      past: [...h.past, { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    const at = index + 1
    const sets = [...project.sets]
    sets.splice(at, 0, { ...def, data })
    const defs = [...project.file.sets]
    defs.splice(at, 0, def)
    setProject({ ...project, sets, file: { ...project.file, sets: defs } })
    setDirtySheets((d) => new Set(d).add(name))
    setFileDirty(true)
    setSelected({ kind: 'set', index: at })
  }

  /** Nuovo nome di un set; il foglio dei dati prende lo stesso nome al salvataggio */
  const renameSetAt = async (index: number, name: string): Promise<void> => {
    if (!project) return
    const set = project.sets[index]
    const before = set.data
    const csv = project.file.dataFile.toLowerCase().endsWith('.csv')
    // un foglio già nel file può essere citato da formule di altri fogli: si chiede se rinominarlo
    const onDisk = !!before && !set.sheet && (project.diskSheets ?? []).includes(before.name)
    // un foglio condiviso con altri set tiene il suo nome
    const keepSheet =
      sharingSets(project.sets, index).length > 0 ||
      !!project.file.dataReadOnly ||
      (!csv &&
        onDisk &&
        !(await confirmKey(
          t,
          'sidebar.renameSheetConfirm',
          { sheet: before.name, name },
          { cancel: true }
        )))
    const { file, sets } = renameSet(project.file, project.sets, index, name, csv, keepSheet)
    // come per i template: la cronologia riparte, perché i passi precedenti hanno il nome
    // vecchio e, dopo un salvataggio, annullare ricreerebbe il foglio da capo
    setHistoryRaw({ past: [], future: [], at: 0 })
    setProject({ ...project, file, sets })
    const after = sets[index].data
    if (before && after && before.name !== after.name)
      setDirtySheets((d) => {
        const next = new Set(d)
        next.delete(before.name)
        return next.add(after.name)
      })
    setFileDirty(true)
  }

  /**
   * Collega il set a un altro foglio del file dati. Il foglio di prima resta nel file, tra quelli
   * non collegati, se nessun altro set lo usa; le sue modifiche non salvate si salvano comunque
   */
  const changeSheetAt = (index: number, sheet: string): void => {
    if (!project) return
    const before = project.sets[index].data
    const r = changeSheet(project, index, sheet)
    if (!r) return
    // come per la rinomina: i passi precedenti hanno l'altro foglio, annullarli lo perderebbe
    setHistoryRaw({ past: [], future: [], at: 0 })
    setProject({
      ...project,
      file: r.file,
      sets: r.sets,
      unusedSheets: r.unusedSheets,
      unusedData: r.unusedData ?? []
    })
    const left = r.left
    if (left && before && dirtySheets.has(before.name))
      setDirtySheets((d) => {
        const next = new Set(d)
        next.delete(before.name)
        return next.add(left.name)
      })
    setFileDirty(true)
  }

  /**
   * Toglie un set dal progetto. Al salvataggio il suo foglio esce dal file dati e va in deleted/,
   * così il nome torna libero; fino ad allora ⌘Z annulla.
   */
  const deleteSet = async (index: number): Promise<void> => {
    if (!project) return
    const set = project.sets[index]
    if (!(await confirmKey(t, 'sidebar.deleteSetConfirm', { name: set.name }, { danger: true })))
      return
    removeSets([index])
  }
  /** Più set in un passo, con una sola conferma (Gestisci il progetto) */
  const deleteSets = async (names: string[]): Promise<void> => {
    if (!project) return
    if (names.length === 1) {
      const i = project.sets.findIndex((s) => s.name === names[0])
      if (i >= 0) await deleteSet(i)
      return
    }
    if (!(await confirmKey(t, 'manage.sets.deleteMany', { n: names.length }, { danger: true })))
      return
    removeSets(project.sets.flatMap((s, i) => (names.includes(s.name) ? [i] : [])))
  }
  const removeSets = (indexes: number[]): void => {
    if (!project || !indexes.length) return
    setHistory((h) => ({
      past: [...h.past, { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    const gone = new Set(indexes)
    const kept: Sheet[] = []
    const trashed: Sheet[] = []
    const seen = new Set<string>()
    for (const index of indexes) {
      const data = project.sets[index].data
      if (!data || seen.has(data.name)) continue
      seen.add(data.name)
      // un foglio che altri set (non eliminati) usano ancora resta nel file
      const shared = project.sets.some((s, i) => !gone.has(i) && s.data?.name === data.name)
      if (shared) continue
      // in sola lettura il foglio resta nel file, tra quelli non collegati
      if (project.file.dataReadOnly) kept.push(data)
      else trashed.push(data)
    }
    setProject({
      ...project,
      sets: project.sets.filter((_, i) => !gone.has(i)),
      file: { ...project.file, sets: project.file.sets.filter((_, i) => !gone.has(i)) },
      ...(kept.length
        ? {
            unusedSheets: [...project.unusedSheets, ...kept.map((k) => k.name)],
            unusedData: [...(project.unusedData ?? []), ...kept]
          }
        : {})
    })
    if (trashed.length) {
      setDirtySheets((d) => {
        const next = new Set(d)
        trashed.forEach((sheet) => next.delete(sheet.name))
        return next
      })
      // il foglio sul disco ha ancora il nome di prima se il set era stato rinominato
      setTrashedSheets((t) => {
        const next = new Set(t)
        trashed.forEach((sheet) => next.add(sheet.origin ?? sheet.name))
        return next
      })
    }
    setFileDirty(true)
    if (selected.kind === 'set') {
      const before = indexes.filter((i) => i < selected.index).length
      const index = gone.has(selected.index)
        ? Math.max(0, selected.index - before - 1)
        : selected.index - before
      if (index !== selected.index) setSelected({ kind: 'set', index: Math.max(0, index) })
    }
  }

  /**
   * Nuovo nome di un template, anche nei derivati, nei set e nella colonna `template` delle carte.
   * Il file cambia nome al salvataggio. Non si annulla con ⌘Z (come l'eliminazione): la cronologia
   * dei dati riparte, perché i passi precedenti richiamano il nome vecchio.
   */
  const renameTemplateTo = (from: string, to: string): void => {
    if (!project) return
    const after = { ...project, ...renameTemplate(project, from, to) }
    setProject(after)
    setHistoryRaw({ past: [], future: [], at: 0 })
    setDirty((d) => {
      const next = new Set(d)
      next.delete(from)
      return next
    })
    markRenamed(project, after)
    setFileDirty(true)
    if (selected.kind === 'template' && selected.name === from)
      setSelected({ kind: 'template', name: to })
  }

  /**
   * Elimina i template indicati: i file vanno in deleted/ nel progetto. Quelli usati da un set
   * restano (si dice quali); derivati e varianti fuori dalla scelta si eliminano con loro o si
   * rendono indipendenti, con una sola domanda per tutti.
   */
  const deleteTemplates = async (names: string[]): Promise<void> => {
    if (!project) return
    const setsOf = (n: string): string[] =>
      project.sets.filter((s) => s.template === n).map((s) => s.name)
    const skipped = names.filter((n) => setsOf(n).length)
    const chosen = project.templates.filter(
      (x) => names.includes(x.name) && !skipped.includes(x.name)
    )
    if (!chosen.length) {
      if (names.length === 1)
        await showNotice(
          t,
          t('sidebar.templateInUse', { name: names[0], sets: setsOf(names[0]).join(', ') })
        )
      else await showNotice(t, t('manage.templates.allInUse', { list: skipped.join(', ') }))
      return
    }
    const many = chosen.length > 1
    const name = chosen[0].name
    const inChoice = (x: Template): boolean => chosen.includes(x)
    // derivati e varianti, anche di secondo grado, che non sono nella scelta: si eliminano con i
    // template o si rendono indipendenti (i diretti; quelli più in giù restano derivati di questi)
    const derived = [
      ...new Set(chosen.flatMap((x) => descendantsOf(project.templates, x.name)))
    ].filter((x) => !inChoice(x))
    const direct = derived.filter((x) => chosen.some((c) => c.name === x.extends))
    const skippedNote = skipped.length
      ? '\n\n' + t('manage.templates.inUseSkipped', { list: skipped.join(', ') })
      : ''
    let remove: Template[] = [...chosen]
    let detached: Template[] = []
    if (derived.length) {
      const list = derived.map((x) => x.name).join(', ')
      const inUse = project.sets.filter((s) => derived.some((x) => x.name === s.template))
      const onlyVariants = !many && derived.every((x) => x.variant && x.extends === name)
      const params = { name, list, n: many ? chosen.length : derived.length }
      const titleKey = many
        ? 'inherit.deleteManyWithDerived.title'
        : onlyVariants
          ? 'inherit.deleteWithVariants.title'
          : 'inherit.deleteWithDerived.title'
      if (inUse.length) {
        // un derivato è il template di un set: si può solo renderli indipendenti
        if (
          !(await askConfirm({
            title: t(titleKey, params),
            message:
              t(many ? 'inherit.deleteManyWithDerived.inUse' : 'inherit.deleteWithDerived.inUse', {
                ...params,
                sets: inUse.map((s) => s.name).join(', ')
              }) + skippedNote,
            ok: t('inherit.deleteWithDerived.detach', params),
            danger: true
          }))
        )
          return
        detached = direct
      } else {
        const choice = await askChoice({
          title: t(titleKey, params),
          message:
            t(
              many
                ? 'inherit.deleteManyWithDerived'
                : onlyVariants
                  ? 'inherit.deleteWithVariants'
                  : 'inherit.deleteWithDerived',
              params
            ) + skippedNote,
          ok: t(
            onlyVariants ? 'inherit.deleteWithVariants.all' : 'inherit.deleteWithDerived.all',
            params
          ),
          alt: t(
            onlyVariants ? 'inherit.deleteWithVariants.detach' : 'inherit.deleteWithDerived.detach',
            params
          ),
          danger: true
        })
        if (choice === 'cancel') return
        if (choice === 'ok') remove = [...chosen, ...derived]
        else detached = direct
      }
    } else if (many) {
      if (
        !(await askConfirm({
          title: t('manage.templates.deleteMany.title', { n: chosen.length }),
          message:
            t('manage.templates.deleteMany', { list: chosen.map((x) => x.name).join(', ') }) +
            skippedNote,
          ok: t('manage.templates.deleteMany.ok', { n: chosen.length }),
          danger: true
        }))
      )
        return
    } else if (skipped.length) {
      if (
        !(await askConfirm({
          title: t(
            chosen[0].variant && chosen[0].extends
              ? 'variants.deleteConfirm.title'
              : 'sidebar.deleteTemplateConfirm.title',
            { name }
          ),
          message: t('sidebar.deleteTemplateConfirm') + skippedNote,
          ok: t('sidebar.deleteTemplateConfirm.ok'),
          danger: true
        }))
      )
        return
    } else if (
      !(await confirmKey(
        t,
        chosen[0].variant && chosen[0].extends
          ? 'variants.deleteConfirm'
          : 'sidebar.deleteTemplateConfirm',
        { name },
        { danger: true }
      ))
    )
      return
    // Niente si scrive sul disco finché non si salva, come per i set: i template eliminati vanno
    // nel cestino e quelli resi indipendenti si riscrivono al salvataggio. Chiudendo senza
    // salvare il progetto resta com'era; ⌘Z rimette tutto.
    const free = new Map(detached.map((x) => [x.name, detach(x)]))
    const gone = remove.map((x) => x.name)
    setHistory((h) => ({
      past: [
        ...h.past.slice(-99),
        { sets: project.sets, file: project.file, templates: project.templates, tplOnly: true }
      ],
      future: [],
      at: 0
    }))
    setTrashedTemplates((list) => [...list, ...remove.map((x) => ({ file: diskFile(x), tpl: x }))])
    setProject(
      (p) =>
        p && {
          ...p,
          templates: p.templates
            .filter((x) => !gone.includes(x.name))
            .map((x) => free.get(x.name) ?? x)
        }
    )
    setDirty((d) => {
      const next = new Set(d)
      for (const n of gone) next.delete(n)
      for (const n of free.keys()) next.add(n)
      return next
    })
    if (selected.kind === 'template' && gone.includes(selected.name))
      setSelected({ kind: 'set', index: 0 })
    if (free.size) setEditorRev((r) => r + 1)
  }
  const deleteTemplate = (name: string): Promise<void> => deleteTemplates([name])

  /** Carte nuove o cambiate rispetto alla versione del confronto, per set; si aggiornano a ogni modifica */
  const changed = useMemo(
    () =>
      compareBase && project
        ? changedCards(cardFingerprints(project, project.assets), compareBase.before)
        : null,
    [compareBase, project]
  )

  /** Rimette nel progetto un elemento del cestino; un foglio diventa un set con il template scelto */
  const restoreDeleted = async (item: DeletedItem, template: string): Promise<void> => {
    if (!project) return
    const free = (base: string, taken: string[]): string => {
      let name = base
      for (let i = 2; taken.includes(name); i++) name = `${base} ${i}`
      return name
    }
    try {
      const c = await window.api.readDeleted(item.file)
      if (c.kind === 'note') {
        const name = free(
          c.name,
          (project.notes ?? []).map((n) => n.name)
        )
        await window.api.saveNote(name, c.text)
        await window.api.dropDeleted([item.file])
        setNotes((notes) =>
          [...notes, { name, text: c.text }].sort((a, b) => a.name.localeCompare(b.name))
        )
        setOpenNote(name)
      } else if (c.kind === 'document') {
        const name = await documents.restore(c.name, c.text)
        await window.api.dropDeleted([item.file])
        setSelected({ kind: 'document', name })
      } else if (c.kind === 'template') {
        const name = free(c.template.name, templateNames())
        const tpl: Template = { ...c.template, name }
        delete tpl.file
        // un derivato si completa dal suo base, come al caricamento
        setProject(
          (p) => p && { ...p, templates: resolveTemplates([...p.templates, tpl]).templates }
        )
        setDirty((d) => new Set(d).add(name))
        setRestored((r) => [...r, { file: item.file, kind: 'template', name }])
        setSelected({ kind: 'template', name })
      } else {
        if (dataLocked()) return
        if (project.file.dataFile.toLowerCase().endsWith('.csv')) {
          setError({ key: 'save.csvOneSheet' })
          return
        }
        const name = free(c.sheet.name, setNames())
        const data: Sheet = { ...c.sheet, name }
        // il cestino non ricorda la colonna delle copie del set: senza amount la si ripropone
        // come in Nuovo componente, e lo si dice; senza una colonna adatta si avvisa
        const guessed = data.headers.includes(AMOUNT) ? null : guessCopiesColumn(data.headers)
        const def = { name, template, ...(guessed ? { copies: guessed } : {}) }
        setHistory((h) => ({
          past: [...h.past, { sets: project.sets, file: project.file }],
          future: [],
          at: 0
        }))
        setProject({
          ...project,
          file: { ...project.file, sets: [...project.file.sets, def] },
          sets: [...project.sets, { ...def, data }]
        })
        setDirtySheets((d) => new Set(d).add(name))
        setFileDirty(true)
        setRestored((r) => [...r, { file: item.file, kind: 'set', name }])
        setSelected({ kind: 'set', index: project.sets.length })
        if (!data.headers.includes(AMOUNT) && data.rows.length)
          void showNotice(
            t,
            guessed
              ? t('copies.restoredGuess', { set: name, column: guessed })
              : t('copies.restoredNone', { set: name })
          )
      }
      setTrashOpen(false)
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  /**
   * Un foglio di un altro file al posto dei dati di un set: prima un backup del progetto com'è
   * salvato, poi la modifica, che si annulla con ⌘Z e va salvata come le altre
   */
  const importSheetFromFile = async (setName: string, sheet: Sheet): Promise<void> => {
    if (!project || dataLocked()) return
    try {
      await window.api.createBackup()
    } catch (e) {
      setError(messageFromError(e))
      return
    }
    const index = project.sets.findIndex((s) => s.name === setName)
    if (index < 0) return
    updateSheet(index, sheet)
    setSelected({ kind: 'set', index })
    setImportingSheet(false)
  }

  /** Dati dal foglio Google: ogni scheda sostituisce i dati del suo set; ⌘Z annulla */
  const importGoogleSheet = (link: string, imports: SheetImport[]): void => {
    if (!project || dataLocked()) return
    setHistory((h) => ({
      past: [...h.past.slice(-99), { sets: project.sets, file: project.file }],
      future: [],
      at: 0
    }))
    const names: string[] = []
    const sets = project.sets.map((s) => {
      const found = imports.find((i) => i.set === s.name)
      if (!found) return s
      const data: Sheet = {
        ...s.data,
        name: s.data?.name ?? s.sheet ?? s.name,
        headers: found.sheet.headers,
        rows: found.sheet.rows
      }
      names.push(data.name)
      return { ...s, data }
    })
    setProject({ ...project, sets, file: { ...project.file, googleSheet: link } })
    setDirtySheets((d) => new Set([...d, ...names]))
    if (project.file.googleSheet !== link) setFileDirty(true)
    setSheetsOpen(false)
  }

  const duplicateTemplate = (from: string, name: string): void => {
    const src = project?.templates.find((x) => x.name === from)
    if (!src) return
    // i livelli ricevono id nuovi rileggendo il template come da file
    const copy = normalizeTemplate({ ...denormalizeTemplate(src), name })
    // la copia di un derivato deriva dallo stesso base: si risolve come al caricamento
    setProject((p) => p && { ...p, templates: resolveTemplates([...p.templates, copy]).templates })
    setDirty((d) => new Set(d).add(name))
    setSelected({ kind: 'template', name })
  }

  // ⌘S salva tutto ovunque; ⌘Z nei set annulla le modifiche ai dati (nell'editor vale l'editor)
  const onKey = (e: KeyboardEvent): void => {
    const mod = e.metaKey || e.ctrlKey
    if (!mod) return
    const k = e.key.toLowerCase()
    if (k === 's') {
      e.preventDefault()
      // un paragrafo del documento in scrittura passa il testo solo quando si esce dal campo: senza
      // uscire, ⌘S salvava il documento di prima e il testo nuovo restava fuori dal file
      const editing = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
        '.page-edit'
      )
      if (editing && e.isTrusted) {
        editing.blur()
        // il salvataggio riparte quando il testo è entrato nel documento
        setTimeout(() => window.dispatchEvent(new KeyboardEvent('keydown', e)), 60)
        return
      }
      saveAll()
      return
    }
    if (e.code === 'KeyE' && !e.altKey && project) {
      e.preventDefault()
      if (e.shiftKey) void repeatExport()
      else openExport()
      return
    }
    if (e.code === 'KeyF' && e.shiftKey && !e.altKey && project) {
      e.preventDefault()
      setFindingAll(true)
      return
    }
    // annulla vale in ogni schermata: dentro un campo di testo annulla la scrittura
    const target = e.target as HTMLElement
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
    if (k === 'z') undoData(e.shiftKey)
    else if (k === 'y') undoData(true)
    else return
    e.preventDefault()
  }
  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /** Il template nuovo scelto in una finestra, con sfondo, forma e disposizione di partenza */
  const buildTemplate = ({
    name,
    width,
    height,
    kind,
    shape,
    die,
    starter,
    columns
  }: NewTemplate): Template => {
    // la pedina è una figura su fondo trasparente, con il retro specchiato dal fronte: niente
    // sfondi e niente abbondanza, il bordo è la figura stessa
    const standee = kind === 'standee'
    const plain = normalizeTemplate({
      name,
      kind,
      width,
      height,
      cornerRadius: KIND_CORNER[kind],
      ...(standee ? { bleed: 0, safeMargin: 0 } : {}),
      // il segnalino nasce con il retro uguale al fronte, bloccato: si sblocca nelle proprietà
      ...(kind === 'token' ? { backFromFront: true } : {}),
      ...(shape ? { shape } : {}),
      front: standee
        ? []
        : [
            {
              type: 'shape',
              name: 'background',
              x: -3,
              y: -3,
              w: width + 6,
              h: height + 6,
              fill: '#FFFFFF',
              locked: true
            }
          ],
      back:
        standee || kind === 'die'
          ? []
          : [
              {
                type: 'shape',
                name: 'back_background',
                x: -3,
                y: -3,
                w: width + 6,
                h: height + 6,
                fill: '#5E4421',
                locked: true
              }
            ]
    })
    // una faccia di dado nasce con la sua forma e il numero (i tre ai vertici per il d4)
    const tpl =
      kind === 'die'
        ? {
            ...applyDie(plain, die ?? 'd6'),
            labelField: 'value',
            // il primo livello è quello in cima: i numeri sopra lo sfondo
            front: [
              ...dieStarterLayers(die ?? 'd6', width, height).map((l, i) => normalizeLayer(l, i)),
              ...plain.front
            ]
          }
        : columns
          ? {
              ...plain,
              // un livello per ogni colonna del foglio scelto, sopra lo sfondo
              front: [
                ...columnLayers(columns, width, height, plain.safeMargin, shape).map((l, i) =>
                  normalizeLayer(l, i)
                ),
                ...plain.front
              ]
            }
          : starter
            ? {
                ...plain,
                // la disposizione scelta nella finestra, sopra lo sfondo
                front: [
                  ...starterLayers(
                    starter,
                    width,
                    height,
                    plain.safeMargin,
                    plain.bleed,
                    {
                      title: t('starter.sample.title'),
                      text: t('starter.sample.text')
                    },
                    shape
                  ).map((l, i) => normalizeLayer(l, i)),
                  ...plain.front
                ]
              }
            : plain
    return tpl
  }
  /**
   * Un template pronto (shared/readyTemplates.ts) entra come un pacchetto: con quello che c'è già
   * nel progetto si chiede cosa fare, altrimenti si aggiunge subito; poi si apre la sua nota
   */
  const addReadyTemplate = async (id: string): Promise<void> => {
    const current = projectRef.current
    if (!current) return
    setCreating(false)
    try {
      const opened = await readPackage(current, await window.api.readyTemplate(id, lang))
      if (opened.conflicts.length) setImportingPackage(opened)
      else await importPackage(opened, {})
    } catch (e) {
      setError(messageFromError(e))
    }
  }

  const createTemplate = (choice: NewTemplate): void => {
    const tpl = buildTemplate(choice)
    setProject((p) => p && { ...p, templates: [...p.templates, tpl] })
    setDirty((d) => new Set(d).add(tpl.name))
    setSelected({ kind: 'template', name: tpl.name })
    setCreating(false)
  }

  const current = selected.kind === 'set' ? project?.sets[selected.index] : undefined
  const editing =
    selected.kind === 'template'
      ? project?.templates.find((x) => x.name === selected.name)
      : undefined
  // un documento avanzato (un set di pagine o il suo template) si vede nell'area Documenti
  const pagesOpen =
    !areaHome &&
    area === 'components' &&
    (current
      ? isPageSet(current, project?.templates ?? [])
      : !!editing && kindOf(editing) === 'page')
  const shownArea = pagesOpen ? 'documents' : area
  /** Le voci del menu sul nome di un documento: i documenti semplici e quelli avanzati */
  const documentSwitch = (open: string | undefined): MenuItem[] =>
    project
      ? [
          ...orderNames(
            (project.documents ?? []).map((d) => d.name),
            project.file.order?.documents ?? (project.documents ?? []).map((d) => d.name)
          ).map((n) => ({
            label: n,
            checked: n === open && !pagesOpen,
            onClick: () => go({ kind: 'document', name: n })
          })),
          ...project.sets.flatMap((s, i) =>
            isPageSet(s, project.templates)
              ? [
                  {
                    label: s.name,
                    checked: pagesOpen && s.name === open,
                    onClick: () => go({ kind: 'set', index: i })
                  }
                ]
              : []
          )
        ]
      : []
  // il componente aperto: un set, oppure il set da cui si è passati alla scheda Template. Un
  // template aperto da solo (Gestisci, ricerca, barra laterale) non ha componente
  /** Il set usa il template aperto: è il suo, o il template ne deriva (una variante) */
  const usesEditing = (set: LoadedSet | undefined): boolean => {
    if (!set || !editing || !project) return false
    for (let t: Template | undefined = editing, n = 0; t && n < 20; n++) {
      if (t.name === set.template) return true
      t = t.extends ? project.templates.find((x) => x.name === t!.extends) : undefined
    }
    return false
  }
  // il set da cui si è passati al template; se non lo usa (aperto dalla casa, o passando a una
  // variante), il primo set che lo usa
  const componentSet =
    current ??
    (editing && project
      ? owner !== null && usesEditing(project.sets[owner])
        ? project.sets[owner]
        : (project.sets.find((s) => usesEditing(s)) ?? null)
      : null)
  const componentTemplate = current
    ? project?.templates.find((x) => x.name === current.template)
    : editing
  /** Apre la scheda Template del componente: la carta in anteprima è del suo set */
  const openComponentTemplate = (set: LoadedSet, name: string): void => {
    const sel: Selected = { kind: 'template', name }
    const remembered = editorDataFor(project?.folder, name)
    setEditPreview(
      remembered?.set === set.name || !set.data?.rows.length
        ? null
        : { for: sel, set: set.name, row: 0 }
    )
    setSelected(sel)
  }

  // i set del template, più quello da cui si è aperto se la carta usa un template suo
  const fromSet = editPreview?.for === selected ? editPreview : null
  const editorSets = editing
    ? (project?.sets ?? []).filter(
        (s) => s.template === editing.name || (fromSet && s.name === fromSet.set)
      )
    : []
  // senza un set da cui si è aperto, l'editor riparte dall'ultima scelta di Dati del template
  const editorData = fromSet ?? (editing ? editorDataFor(project?.folder, editing.name) : null)
  const editorPreviewIndex = editorData
    ? editorSets.findIndex((s) => s.name === editorData.set)
    : -1
  const editorPreviewRows = editorSets[editorPreviewIndex]?.data?.rows.length ?? 0
  const editorPreview =
    editorPreviewIndex >= 0 && editorData
      ? {
          set: editorPreviewIndex,
          row: editorData.row < editorPreviewRows ? editorData.row : 0
        }
      : null

  // la barra laterale sta a sinistra o a destra, a scelta
  const allStyles = { ...BUILTIN_STYLES, ...project?.file.styles }
  const order = project?.file.order
  const styleList = orderNames(Object.keys(allStyles), order?.styles)
  /** Gli stili predefiniti che il progetto non ha cambiato: raccolti in una riga che si apre */
  const builtinStyles = styleList.filter((n) => !(n in (project?.file.styles ?? {}))).length
  const [builtinStylesOpen, setBuiltinStylesOpen] = useState(false)
  const variables = project?.file.variables ?? NO_VARIABLES
  const liveVariables = useMemo(
    () =>
      editingVariable && variableDraft
        ? { ...variables, [editingVariable]: variableDraft }
        : variables,
    [variables, editingVariable, variableDraft]
  )
  const projectColors = useMemo(
    () =>
      project
        ? usedColors([
            project.templates,
            project.file.styles,
            project.file.variables,
            ...project.sets.map((s) => s.data?.rows)
          ])
        : [],
    [project]
  )
  const allVariables = orderNames(Object.keys(variables), order?.variables).map(
    (n): [string, Variable] => [n, variables[n]]
  )
  // la sezione mostra un tipo alla volta: icone, testi, colori o valori
  const variableList =
    variableTab === 'all'
      ? allVariables
      : // un testo con sfondo ([{n}]{bg=oro}) sta tra le icone
        allVariables.filter(([, v]) => variableKind(v) === variableTab)
  const templateList = orderNames(project?.templates.map((x) => x.name) ?? [], order?.templates)
    .flatMap((n) => project?.templates.find((x) => x.name === n) ?? [])
    // le varianti stanno dentro il loro template
    .filter((x) => !isVariant(project?.templates ?? [], x))
  // trascinando una voce si salva l'ordine dell'elenco come appare
  const dragSets = useDragReorder(moveSet)
  const dragTemplates = useDragReorder((a, b) =>
    setListOrder(
      'templates',
      moveItem(
        templateList.map((x) => x.name),
        a,
        b
      )
    )
  )
  const dragStyles = useDragReorder((a, b, item) =>
    dropInGroups('styles', styleList, a, b, { item })
  )
  const dragVariables = useDragReorder((a, b, item) => {
    // con un tipo scelto si trascina nell'elenco filtrato, ma l'ordine è quello di tutte
    const all = allVariables.map(([n]) => n)
    const shown = variableList.map(([n]) => n)
    dropInGroups('variables', all, all.indexOf(shown[a]), all.indexOf(shown[b]), {
      item: all.indexOf(shown[item])
    })
  })
  /**
   * Stili o variabili nella barra laterale: con molte voci un campo per filtrarle per nome, e le
   * voci con un gruppo sotto il titolo del gruppo, che si chiude con un clic
   */
  const groupedItems = (
    kind: GroupKind,
    names: string[],
    dragging: number | null,
    item: (name: string, index: number) => React.ReactNode
  ): React.ReactNode => {
    const query = listFilter[kind]?.trim().toLowerCase() ?? ''
    const groups = groupList(names, order, kind)
    const shown = (name: string): boolean => !query || name.toLowerCase().includes(query)
    return (
      <>
        {names.length > FILTER_FROM && (
          <input
            className="sidebar-filter"
            type="search"
            placeholder={t('sidebar.filter')}
            value={listFilter[kind] ?? ''}
            onChange={(e) => setListFilter((f) => ({ ...f, [kind]: e.target.value }))}
          />
        )}
        {groups.map(({ group, items }) => {
          const visible = items.filter((x) => shown(x.name))
          if (group && !visible.length) return null
          const id = `${kind}:${group}`
          // con un filtro i gruppi si aprono, per vedere ciò che si cerca
          const open = !group || !!query || !closedSections.has(id)
          return (
            <div key={id} className={group ? 'sidebar-group' : undefined}>
              {group && (
                <button
                  className={`sidebar-group-title${groupDrop === id ? ' drop-into' : ''}`}
                  aria-expanded={open}
                  onClick={() => setSectionClosed(id, open)}
                  // una voce lasciata sul titolo entra nel gruppo
                  onDragOver={(e) => {
                    if (dragging === null) return
                    e.preventDefault()
                    setGroupDrop(id)
                  }}
                  onDragLeave={() => setGroupDrop(null)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setGroupDrop(null)
                    if (dragging !== null) dropInGroups(kind, names, dragging, dragging, { group })
                  }}
                >
                  <span className="caret">{open ? '▾' : '▸'}</span>
                  {group}
                  <span className="muted small">{items.length}</span>
                </button>
              )}
              {open && <ul>{visible.map((x) => item(x.name, x.index))}</ul>}
            </div>
          )
        })}
      </>
    )
  }

  /** Dove sono usati uno stile o una variabile; un clic apre il template o il set e chiude la finestra */
  const usagesNav = (kind: RefKind, name: string): UsagesNav | undefined =>
    project
      ? {
          usages: findUsages(
            {
              templates: project.templates,
              sets: project.sets,
              variables: project.file.variables ?? {},
              styles: project.file.styles ?? {},
              documents: project.documents,
              notes: project.notes
            },
            kind,
            name
          ),
          openTemplate: (n) => {
            setManaging(null)
            setEditingStyle(null)
            setEditingVariable(null)
            setSelected({ kind: 'template', name: n })
          },
          openSet: (index) => {
            setManaging(null)
            setEditingStyle(null)
            setEditingVariable(null)
            setSelected({ kind: 'set', index })
          }
        }
      : undefined

  /** Pulsante "A–Z" accanto al +, solo quando l'elenco non è già alfabetico */
  const sortButton = (names: string[], onSort: () => void): React.ReactNode =>
    !isAlphabetical(names) && (
      <button className="icon-btn sort-alpha" title={t('sidebar.sortAlpha')} onClick={onSort}>
        A–Z
      </button>
    )
  /** Sezione della barra laterale aperta? Stili e variabili si ricordano per progetto */
  const sectionOpen = (id: string): boolean =>
    id === 'styles'
      ? projectSectionOpen('styles', styleList.length <= LONG_LIST)
      : id === 'variables'
        ? projectSectionOpen('variables', allVariables.length <= LONG_LIST)
        : !closedSections.has(id)
  const setSection = (id: string, open: boolean): void => {
    if (id === 'styles' || id === 'variables') setProjectSectionOpen(id, open)
    else setSectionClosed(id, !open)
  }
  /** Apre o chiude una sezione; con "un gruppo alla volta" aprendola chiude le altre */
  const toggleSection = (id: string, open: boolean): void => {
    if (open && oneSection)
      for (const [other] of sidebarSections)
        if (other !== id && sectionOpen(other)) setSection(other, false)
    setSection(id, open)
  }
  // sezioni della barra laterale, per la versione ridotta a icone
  const sidebarSections: [string, React.ReactNode, string][] = [
    ['sets', <SetsIcon key="sets" />, t('sidebar.sets')],
    ['templates', <TemplateIcon key="templates" />, t('sidebar.templates')],
    ['styles', <StylesIcon key="styles" />, t('sidebar.styles')],
    ['variables', <VariablesIcon key="variables" />, t('manage.tab.variables')],
    ['documents', <DocumentsIcon key="documents" />, t('sidebar.documents')],
    ['notes', <NotesIcon key="notes" />, t('sidebar.notes')],
    ['tables', <TablesIcon key="tables" />, t('sidebar.tables')],
    // compare dopo la prima registrazione
    ...(project?.playtests?.length
      ? ([['playtest', <PlaytestIcon key="playtest" />, t('sidebar.playtest')]] as [
          string,
          React.ReactNode,
          string
        ][])
      : [])
  ]

  /**
   * Azioni su un set o un template: le stesse nel ⋯ della barra laterale, col tasto destro
   * e nel ⋯ accanto al nome aperto
   */
  const setMenu = (index: number): MenuItem[] => [
    { label: t('rename.ok'), title: t('tip.renameSet'), onClick: () => setRenamingSet(index) },
    {
      label: t('changeSheet.menu'),
      title: t('tip.changeSheet'),
      onClick: () => {
        if (project?.file.dataFile.toLowerCase().endsWith('.csv'))
          setError({ key: 'save.csvOneSheet' })
        else setChangingSheet(index)
      }
    },
    {
      label: t('copies.menu'),
      title: t('copies.hint'),
      onClick: () => setChoosingCopies(index)
    },
    {
      label: t('sidebar.duplicate'),
      title: t('tip.duplicateSet'),
      onClick: () => setDuplicating({ kind: 'set', index })
    },
    {
      label: t('package.exportMenu'),
      title: t('package.exportSetHint'),
      onClick: () => project && void savePackage('set', project.sets[index].name)
    },
    'sep',
    {
      label: t('sidebar.delete'),
      title: t('tip.deleteSet'),
      danger: true,
      onClick: () => deleteSet(index)
    }
  ]
  const templateMenu = (name: string): MenuItem[] => [
    {
      label: t('rename.ok'),
      title: t('tip.renameTemplate'),
      onClick: () => setRenamingTemplate(name)
    },
    {
      label: t('sidebar.duplicate'),
      title: t('tip.duplicateTemplate'),
      onClick: () => setDuplicating({ kind: 'template', name })
    },
    {
      label: t('inherit.deriveShort'),
      title: t('inherit.derive'),
      onClick: () => setDeriving(name)
    },
    {
      label: t('variants.menu'),
      title: t('variants.menuHint'),
      // le varianti di una variante sono quelle del suo base
      onClick: () => {
        const tpl = project?.templates.find((x) => x.name === name)
        setVariantsFor(tpl && project && isVariant(project.templates, tpl) ? tpl.extends! : name)
      }
    },
    {
      label: t('package.exportMenu'),
      title: t('package.exportTemplateHint'),
      onClick: () => void savePackage('template', name)
    },
    // derivati e varianti tornano template normali, con l'aspetto di adesso
    ...(project?.templates.find((x) => x.name === name)?.extends
      ? [
          {
            label: t('inherit.detach'),
            title: t('inherit.detachHint'),
            onClick: () => void detachTemplate(name)
          }
        ]
      : []),
    'sep',
    {
      label: t('sidebar.delete'),
      title: t('tip.deleteTemplate'),
      danger: true,
      onClick: () => deleteTemplate(name)
    }
  ]

  /** Stili e variabili presi dalla libreria (o collegati dopo averli mandati): un passo che ⌘Z annulla */
  const applyLibrary = (file: ProjectFile): void => {
    setProject((p) => {
      if (!p || p.file === file) return p
      setHistory((h) => ({
        past: [...h.past.slice(-99), { sets: p.sets, file: p.file }],
        future: [],
        at: 0
      }))
      return { ...p, file }
    })
    setFileDirty(true)
  }
  /** Elimina più variabili o stili in un passo solo, che ⌘Z annulla */
  const deleteDefinitions = (kind: RefKind, names: string[]): void => {
    const key = kind === 'variable' ? 'variables' : 'styles'
    setProject((p) => {
      if (!p) return p
      const defs: Record<string, unknown> = { ...(p.file[key] ?? {}) }
      let order = p.file.order
      for (const n of names) {
        delete defs[n]
        order = setGroup(order, key, n, '')
      }
      setHistory((h) => ({
        past: [...h.past.slice(-99), { sets: p.sets, file: p.file }],
        future: [],
        at: 0
      }))
      return { ...p, file: { ...p.file, [key]: defs, order } }
    })
    setFileDirty(true)
  }
  /** Una copia della variabile o dello stile con un nome libero, nello stesso gruppo */
  const duplicateDefinition = (kind: RefKind, name: string): string | null => {
    if (!project) return null
    if (kind === 'variable') {
      const v = variables[name]
      if (!v) return null
      const copy = freeCopyName(name, Object.keys(variables), '-')
      saveVariable(copy, v, undefined, groupOf(order, 'variables', name))
      return copy
    }
    const def = allStyles[name]
    if (def === undefined) return null
    const copy = freeCopyName(name, Object.keys(allStyles), '-')
    saveStyle(copy, def, undefined, groupOf(order, 'styles', name))
    return copy
  }
  /** La finestra «Gestisci il progetto» usa le stesse funzioni della barra laterale */
  /** Apre la finestra di una variabile (dalla barra laterale o da un gettone del pannello) */
  const openVariable = (name: string): void => {
    setEditingVariable(name)
    focusTopDialog()
  }
  const manageActions: ManageActions = {
    openSet: (index) => {
      go({ kind: 'set', index })
    },
    openTemplate: (name) => {
      go({ kind: 'template', name })
    },
    openDocument: (name) => {
      go({ kind: 'document', name })
    },
    openNote: (name) => {
      setManaging(null)
      if (openNote && openNote !== name) flushNote(openNote)
      setOpenNote(name)
    },
    openTable: (name) => {
      setManaging(null)
      openTable(name)
    },
    // «Apri» chiude prima questa finestra; le altre voci (rinomina, duplica, elimina) restano sopra
    tableMenu: (name) =>
      tableMenu(name).map((m, k) =>
        k === 0 && m !== 'sep'
          ? {
              ...m,
              onClick: () => {
                setManaging(null)
                m.onClick()
              }
            }
          : m
      ),
    newTable: () => {
      setManaging(null)
      void newTable()
    },
    openPlaytest: (name) => {
      go({ kind: 'playtest', name })
    },
    playtestMenu,
    openBot: (name) => {
      setManaging(null)
      openBot(name)
    },
    botMenu: (name) =>
      botMenu(name).map((m, k) =>
        k === 0 && m !== 'sep'
          ? {
              ...m,
              onClick: () => {
                setManaging(null)
                m.onClick()
              }
            }
          : m
      ),
    newBot: () => {
      setManaging(null)
      void newBot()
    },
    setMenu,
    templateMenu,
    documentMenu,
    newSet: () => setCreatingSet(true),
    newTemplate: () => setCreating(true),
    newDocument: () => {
      setManaging(null)
      void newDocument()
    },
    newNote: () => {
      setManaging(null)
      void newNote()
    },
    deleteNote: (name) => void deleteNote(name),
    deleteTemplates: (names) => deleteTemplates(names),
    deleteSets: (names) => deleteSets(names),
    deleteDocuments: (names) => deleteDocuments(names),
    editVariable: (name) => openVariable(name),
    editStyle: (name) => {
      setEditingStyle(name)
      focusTopDialog()
    },
    duplicateDefinition,
    deleteDefinitions,
    openLibrary: () => setLibraryOpen({}),
    imagesMoved: retargetImages
  }

  /** Comandi del progetto usati di rado: nel menu Progetto e nel menu dell'app */
  /** Il menu ▾ del pulsante Esporta: ripetere l'ultima esportazione o partire da un profilo */
  const lastExport = project?.file.export?.last
  const keyLabel = (k: string): string => platformKeys(k, isMacPlatform(), lang)
  const exportMenu: MenuItem[] = [
    { label: t('export.menu.components'), shortcut: keyLabel('⌘E'), onClick: () => openExport() },
    {
      label: t('export.menu.repeat'),
      shortcut: keyLabel('⇧⌘E'),
      title: lastExport
        ? `${t(
            lastExport.kind === 'pdf'
              ? project?.file.export?.pdf?.bleed
                ? 'export.goal.shop'
                : 'export.goal.home'
              : `export.goal.${lastExport.kind}`
          )} · ${t('export.menu.repeatHint')}`
        : t('export.menu.repeatHint'),
      disabled: !lastExport || !!exportRun?.progress,
      disabledWhy: lastExport ? t('search.why.exporting') : t('search.why.noExport'),
      onClick: () => void repeatExport()
    },
    ...((project?.file.export?.named ?? []).length
      ? [
          'sep' as const,
          { label: t('export.menu.profiles'), disabled: true, onClick: () => undefined },
          ...(project?.file.export?.named ?? []).map((p) => ({
            label: `${p.name} · ${t(`export.${p.kind}`)}`,
            onClick: () => openExport(p.name)
          }))
        ]
      : []),
    // gli altri oggetti che si esportano, ognuno con il suo nome
    'sep',
    { label: t('promo.menu'), title: t('promo.menuHint'), onClick: () => setPromoOpen(true) },
    { label: t('tuck.menu'), title: t('tuck.menuHint'), onClick: () => setTuckOpen(true) },
    ...(openDocument
      ? [
          {
            label: t('export.menu.document'),
            title: t('documents.exportHint'),
            onClick: () => setDocExportRequest((n) => n + 1)
          }
        ]
      : []),
    ...(selected.kind === 'set' || selected.kind === 'template'
      ? [
          {
            label: t('export.menu.package', {
              name:
                selected.kind === 'set'
                  ? (project?.sets[selected.index]?.name ?? '')
                  : selected.name
            }),
            title: t(
              selected.kind === 'set' ? 'package.exportSetHint' : 'package.exportTemplateHint'
            ),
            onClick: () =>
              project &&
              void savePackage(
                selected.kind,
                selected.kind === 'set' ? project.sets[selected.index].name : selected.name
              )
          }
        ]
      : []),
    {
      label: t('export.menu.projectZip'),
      title: t('projectZip.exportHint'),
      onClick: () => void exportProjectZip()
    }
  ]
  // cinque gruppi con il titolo, nello stesso ordine del menu File dell'app desktop
  /** Porta alla schermata da cui parte un passo del percorso guidato */
  const pathGo = (where: PathGo): void => {
    if (where === 'firstSet') {
      if (selected.kind === 'set' && !areaHome) return
      if (project?.sets.length)
        go({ kind: 'set', index: selected.kind === 'set' ? selected.index : 0 })
      else setArea('components')
    } else setArea(where)
  }
  const homeActions: HomeActions = {
    openSet: (index) => go({ kind: 'set', index }),
    openTemplate: (name) => go({ kind: 'template', name }),
    openDocument: (name) => go({ kind: 'document', name }),
    openNote: (name) => {
      if (openNote && openNote !== name) flushNote(openNote)
      setOpenNote(name)
    },
    openTable,
    openGame: (name) => go({ kind: 'playtest', name }),
    newSet: () => setCreatingSet(true),
    newTemplate: () => setCreating(true),
    newDocument: () => void newDocument(),
    newAdvancedDocument: () => setCreatingPages(true),
    importWord: () => void importWordDocument(),
    newNote: () => void newNote(),
    newTable: () => void newTable(),
    compareGames: () => setGamesCompare(true),
    recordTts: window.api.isWeb ? null : () => setPlaytestDialog(true),
    pasteReplies: () => setPasteReplies(true),
    notePhysical: () => setPhysicalOpen(true),
    points: () => setPointsOpen({}),
    openPoints: openCount(project?.points ?? []),
    manage: () => openManage(),
    images: () => openManage('images'),
    goArea: setArea,
    startPath: (id) => setGuiding(id),
    styles: () => setStylesOpen(true),
    menu: contextMenu.open,
    setMenu,
    templateMenu,
    documentMenu,
    tableMenu,
    gameMenu: playtestMenu,
    moveSet,
    setOrder: setListOrder
  }
  // della vecchia barra laterale: le stesse letture e azioni per il pannello a scomparsa e per
  // il pannello laterale classico
  const renderSidebar = (
    project: LoadedProject,
    view: Pick<
      SidebarProps,
      'sidebarCompact' | 'setSidebarCompact' | 'sectionOpen' | 'sidebarSections'
    >
  ): React.JSX.Element => (
    <Sidebar
      lengthUnit={lengthUnit}
      selected={selected}
      activeComponent={componentSet ? project.sets.indexOf(componentSet) : null}
      setSelected={setSelected}
      viewingPlaytest={viewingPlaytest}
      setViewingPlaytest={setViewingPlaytest}
      openNote={openNote}
      setOpenNote={setOpenNote}
      openTable={openTable}
      dirty={dirty}
      setCreating={setCreating}
      setEditingStyle={setEditingStyle}
      setEditingVariable={setEditingVariable}
      variableTab={variableTab}
      setVariableTab={setVariableTab}
      setCreatingSet={setCreatingSet}
      contextMenu={contextMenu}
      setVariantsFor={setVariantsFor}
      dirtySheets={dirtySheets}
      sidebarWidth={sidebarWidth}
      sidebarSide={sidebarSide}
      toggleSidebarSide={toggleSidebarSide}
      oneSection={oneSection}
      setOneSection={setOneSection}
      sidebarPreview={sidebarPreview}
      sortSetsAlpha={sortSetsAlpha}
      setListOrder={setListOrder}
      flushNote={flushNote}
      newNote={newNote}
      newTable={newTable}
      tableMenu={tableMenu}
      playtestMenu={playtestMenu}
      openDocument={openDocument}
      newDocument={newDocument}
      documentMenu={documentMenu}
      styleList={styleList}
      builtinStyles={builtinStyles}
      builtinStylesOpen={builtinStylesOpen}
      setBuiltinStylesOpen={setBuiltinStylesOpen}
      variables={variables}
      allVariables={allVariables}
      variableList={variableList}
      templateList={templateList}
      dragSets={dragSets}
      dragTemplates={dragTemplates}
      dragStyles={dragStyles}
      dragVariables={dragVariables}
      groupedItems={groupedItems}
      sortButton={sortButton}
      setSection={setSection}
      toggleSection={toggleSection}
      setMenu={setMenu}
      templateMenu={templateMenu}
      project={project}
      sidebarCompact={view.sidebarCompact}
      setSidebarCompact={view.setSidebarCompact}
      sectionOpen={view.sectionOpen}
      sidebarSections={view.sidebarSections}
    />
  )

  // della vecchia barra laterale restano stili e variabili, nel pannello a scomparsa
  const sidebar = project && stylesOpen && (
    <div className="styles-drawer" role="dialog" aria-label={t('styles.drawer')}>
      <div className="styles-drawer-head">
        <strong>{t('styles.drawer')}</strong>
        <button
          className="icon-btn"
          title={t('dialog.close')}
          aria-label={t('dialog.close')}
          onClick={() => setStylesOpen(false)}
        >
          ×
        </button>
      </div>
      <div className="styles-drawer-tabs" role="tablist">
        {(['styles', 'variables'] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={stylesTab === tab}
            className={stylesTab === tab ? 'on' : ''}
            onClick={() => setStylesTab(tab)}
          >
            {t(tab === 'styles' ? 'sidebar.styles' : 'sidebar.variables')}
          </button>
        ))}
      </div>
      <VisibleSections.Provider value={[stylesTab]}>
        {renderSidebar(project, {
          sidebarCompact: false,
          setSidebarCompact: () => {},
          sectionOpen: (id) => id === stylesTab || sectionOpen(id),
          sidebarSections: sidebarSections.filter(([id]) => id === stylesTab)
        })}
      </VisibleSections.Provider>
    </div>
  )
  // il pannello laterale classico: tutte le sezioni, ridotto a icone, largo a piacere, a destra
  // o a sinistra, come prima del riordino
  const classicPanel =
    project &&
    showClassic &&
    renderSidebar(project, { sidebarCompact, setSidebarCompact, sectionOpen, sidebarSections })
  const classicResizer = showClassic && !sidebarCompact && (
    <Resizer
      width={sidebarWidth}
      onChange={setSidebarWidth}
      edge={sidebarSide === 'left' ? 'left' : 'right'}
      max={400}
    />
  )
  const projectMenu: MenuEntry[] = [
    { heading: t('projectMenu.project') },
    {
      label: t('projectInfo.menu'),
      title: t('projectInfo.menuHint'),
      onClick: () => setInfoOpen(true)
    },
    { label: t('manage.menu'), title: t('manage.menuHint'), onClick: () => openManage() },
    { label: t('proto.menu'), title: t('proto.menuHint'), onClick: () => setProtoOpen(true) },
    { label: t('points.menu'), title: t('points.menuHint'), onClick: () => setPointsOpen({}) },
    {
      label: t('lexicon.menu'),
      title: t('lexicon.menuHint'),
      onClick: () => setLexiconOpen(true)
    },
    {
      label: t('findAll.menu'),
      title: t('findAll.menuHint'),
      shortcut: keyLabel('⇧⌘F'),
      onClick: () => setFindingAll(true)
    },
    {
      label: t('app.languages'),
      title: t('tip.languages'),
      onClick: () => setLanguagesOpen(true),
      full: !project?.file.languages?.length
    },
    {
      label: t('app.aiTools'),
      title: t('tip.aiTools'),
      onClick: () => setAiTools(true),
      full: true
    },
    { heading: t('projectMenu.file') },
    // nel browser le cartelle si gestiscono dal sistema
    ...(window.api.isWeb
      ? []
      : ([
          {
            label: t('relocate.copyMenu'),
            title: t('relocate.copyHint'),
            onClick: () => void relocate('copy')
          },
          {
            label: t('relocate.moveMenu'),
            title: t('relocate.moveHint'),
            onClick: () => void relocate('move')
          }
        ] as MenuItem[])),
    {
      label: t('app.closeProjectLong'),
      title: t('tip.closeProject'),
      // ⌘W c'è solo nell'app: nel browser chiude la scheda
      shortcut: window.api.isWeb ? undefined : keyLabel('⌘W'),
      onClick: closeProject
    },
    { heading: t('projectMenu.data') },
    {
      label: t('app.googleSheets'),
      title: t('tip.googleSheets'),
      onClick: () => setSheetsOpen(true),
      full: true
    },
    {
      label: t('app.reloadFromDisk'),
      title: t('tip.reload'),
      onClick: async () => project && (await discardOk()) && load(project.folder),
      full: true
    },
    { label: t('sidebar.checkData'), onClick: () => setCheckingData(true) },
    {
      label: t('app.openFolder'),
      title: t('app.openFolderHint'),
      onClick: () => project && void window.api.showFolder(project.folder)
    },
    {
      label: t('data.readOnlyLabel', {
        file: project?.file.dataFile.split('/').pop() ?? ''
      }),
      title: t('data.readOnlyHint'),
      checked: readOnlyData,
      onClick: () => setDataReadOnly(!readOnlyData),
      full: !readOnlyData
    },
    { heading: t('projectMenu.safety') },
    { label: t('app.backup'), title: t('tip.backup'), onClick: () => setBackingUp(true) },
    { label: t('app.trash'), title: t('tip.trash'), onClick: () => setTrashOpen(true) },
    { heading: t('projectMenu.exchange') },
    {
      label: t('package.importMenu'),
      title: t('package.importHint'),
      onClick: () => void chooseImportPackage(),
      full: true
    },
    {
      label: t('projectZip.exportMenu'),
      title: t('projectZip.exportHint'),
      onClick: () => void exportProjectZip(),
      full: true
    },
    {
      label: t('projectZip.importMenu'),
      title: t('projectZip.importHint'),
      onClick: () => void chooseZip(),
      full: true
    }
  ]

  // menu dell'app desktop: le stesse voci della barra, con le scorciatoie accanto
  const menuCommands: Record<string, () => void> = {
    search: () => project && setSearching(true),
    areaProject: () => project && setArea('project'),
    areaComponents: () => project && setArea('components'),
    areaDocuments: () => project && setArea('documents'),
    areaPlaytest: () => project && setArea('playtest'),
    open: () => void open(),
    save: () => void saveAll(),
    export: () => openExport(),
    repeatExport: () => void repeatExport(),
    backup: () => setBackingUp(true),
    findAll: () => project && setFindingAll(true),
    trash: () => setTrashOpen(true),
    manage: () => project && openManage(),
    importPackage: () => void chooseImportPackage(),
    exportProjectZip: () => void exportProjectZip(),
    importProjectZip: () => void chooseZip(),
    sheets: () => setSheetsOpen(true),
    languages: () => setLanguagesOpen(true),
    projectInfo: () => project && setInfoOpen(true),
    reload: async () => project && (await discardOk()) && load(project.folder),
    close: closeProject,
    copyProject: () => void relocate('copy'),
    moveProject: () => void relocate('move'),
    uiBigger: () =>
      changeUiZoom(UI_ZOOMS[Math.min(UI_ZOOMS.indexOf(uiZoom) + 1, UI_ZOOMS.length - 1)]),
    uiSmaller: () => changeUiZoom(UI_ZOOMS[Math.max(UI_ZOOMS.indexOf(uiZoom) - 1, 0)]),
    uiReset: () => changeUiZoom(1),
    help: () => setHelp(true),
    aiTools: () => setAiTools(true),
    checkData: () => project && setCheckingData(true),
    openFolder: () => project && void window.api.showFolder(project.folder),
    updates: checkForUpdateNow,
    website: () => window.open(WEBSITE)
  }
  // le funzioni che la ricerca trova: creare qualcosa, salvare, e le voci dei menu della barra
  const searchCommands = (): CommandEntry[] => {
    const fn = (
      id: string,
      title: string,
      where: string,
      run: () => void,
      syn?: string,
      shortcut?: string
    ): CommandEntry => ({
      id,
      kind: 'function',
      title: title.replace(/…$/, ''),
      where,
      keywords: syn,
      shortcut,
      run
    })
    const synonyms = new Map<string, string>([
      [t('export.menu.components'), t('search.syn.export')],
      [t('app.backup'), t('search.syn.backup')]
    ])
    return [
      fn(
        'newSet',
        t('sidebar.newSet'),
        t('sidebar.sets'),
        () => setCreatingSet(true),
        t('search.syn.newSet')
      ),
      fn(
        'newTemplate',
        t('sidebar.newTemplate'),
        t('sidebar.templates'),
        () => setCreating(true),
        t('search.syn.newTemplate')
      ),
      fn(
        'newDocument',
        t('sidebar.newDocument'),
        t('sidebar.documents'),
        () => void newDocument(),
        t('search.syn.newDocument')
      ),
      fn(
        'importWord',
        t('documents.word.import'),
        t('sidebar.documents'),
        () => void importWordDocument(),
        t('search.syn.importWord')
      ),
      fn(
        'newNote',
        t('sidebar.newNote'),
        t('sidebar.notes'),
        () => void newNote(),
        t('search.syn.newNote')
      ),
      fn(
        'newTable',
        t('tables.new'),
        t('sidebar.tables'),
        () => void newTable(),
        t('search.syn.newTable')
      ),
      fn(
        'newStyle',
        t('sidebar.newStyle'),
        t('sidebar.styles'),
        () => setEditingStyle(''),
        t('search.syn.newStyle')
      ),
      fn(
        'newVariable',
        t('sidebar.newVariable'),
        t('sidebar.variables'),
        () => setEditingVariable(''),
        t('search.syn.newVariable')
      ),
      fn(
        'images',
        t('search.images'),
        t('manage.menu'),
        () => openManage('images'),
        t('search.syn.images')
      ),
      {
        ...fn(
          'save',
          t('app.save'),
          t('projectMenu.project'),
          () => void saveAll(),
          t('search.syn.save'),
          keyLabel('⌘S')
        ),
        disabled: !anyDirty || saving,
        why: saving ? t('search.why.saving') : t('search.why.saved')
      },
      ...menuEntries(
        'export',
        t('app.export').replace(/…$/, ''),
        exportMenu,
        (l) => synonyms.get(l),
        true
      ).map((e) =>
        // senza un'esportazione da ripetere, la voce porta alla finestra che ne fa una
        e.disabled && !lastExport
          ? { ...e, instead: { label: t('app.export').replace(/…$/, ''), run: () => openExport() } }
          : e
      ),
      fn(
        'table',
        t('playtest.menu.table'),
        t('playtest.button'),
        () => openTable(null),
        t('search.syn.newTable')
      ),
      fn(
        'compareGames',
        t('games.compare.menu'),
        t('playtest.button'),
        () => setGamesCompare(true),
        t('games.compare.menuHint')
      ),
      fn(
        'openPoints',
        t('points.menu'),
        t('app.projectMenu'),
        () => setPointsOpen({}),
        t('points.menuHint')
      ),
      fn(
        'promoImage',
        t('promo.menu'),
        t('app.projectMenu'),
        () => setPromoOpen(true),
        t('promo.menuHint')
      ),
      fn(
        'notePhysical',
        t('physical.menu'),
        t('playtest.button'),
        () => setPhysicalOpen(true),
        t('physical.menuHint')
      ),
      ...menuEntries('project', t('app.projectMenu'), projectMenu, (l) => synonyms.get(l)),
      fn(
        'help',
        t('app.help'),
        t('app.help'),
        () => setHelp(true),
        `${t('tip.help')} ${t('search.syn.help')}`,
        'F1'
      ),
      { ...fn('tour', t('search.tour'), t('app.help'), () => setTouring('project')), kind: 'path' },
      ...GUIDED_PATHS.map((p) => ({
        ...fn(
          `path.${p.id}`,
          t(`path.${p.id}.title` as MessageKey),
          t('path.where'),
          () => setGuiding(p.id),
          t(`path.${p.id}.hint` as MessageKey)
        ),
        kind: 'path' as const
      }))
    ]
  }
  const commandsRef = useRef(menuCommands)
  useEffect(() => {
    commandsRef.current = menuCommands
  })
  useEffect(() => window.api.onMenuCommand((id) => commandsRef.current[id]?.()), [])
  const hasProject = !!project
  const canSave = hasProject && anyDirty && !saving
  useEffect(() => {
    if (window.api.isWeb) return
    const sep = { type: 'separator' as const }
    const isMac = navigator.userAgent.includes('Mac')
    window.api.setAppMenu([
      {
        label: t('menu.file'),
        items: [
          { id: 'open', label: t('menu.openProject'), accelerator: 'CmdOrCtrl+O' },
          sep,
          {
            id: 'save',
            label: t('app.save'),
            accelerator: 'CmdOrCtrl+S',
            showOnly: true,
            enabled: canSave
          },
          {
            id: 'export',
            label: t('app.export'),
            accelerator: 'CmdOrCtrl+E',
            showOnly: true,
            enabled: hasProject
          },
          {
            id: 'repeatExport',
            label: t('export.menu.repeat'),
            accelerator: 'CmdOrCtrl+Shift+E',
            showOnly: true,
            enabled: hasProject
          },
          sep,
          { id: 'projectInfo', label: t('projectInfo.menu'), enabled: hasProject },
          { id: 'manage', label: t('manage.menu'), enabled: hasProject },
          { id: 'languages', label: t('app.languages'), enabled: hasProject },
          { id: 'aiTools', label: t('app.aiTools') },
          sep,
          { id: 'sheets', label: t('app.googleSheets'), enabled: hasProject },
          { id: 'reload', label: t('app.reloadFromDisk'), enabled: hasProject },
          { id: 'checkData', label: t('sidebar.checkData'), enabled: hasProject },
          { id: 'openFolder', label: t('app.openFolder'), enabled: hasProject },
          sep,
          { id: 'backup', label: t('app.backup'), enabled: hasProject },
          { id: 'trash', label: t('app.trash'), enabled: hasProject },
          sep,
          { id: 'importPackage', label: t('package.importMenu'), enabled: hasProject },
          { id: 'exportProjectZip', label: t('projectZip.exportMenu'), enabled: hasProject },
          { id: 'importProjectZip', label: t('projectZip.importMenu') },
          sep,
          { id: 'copyProject', label: t('relocate.copyMenu'), enabled: hasProject },
          { id: 'moveProject', label: t('relocate.moveMenu'), enabled: hasProject },
          {
            id: 'close',
            label: t('app.closeProjectLong'),
            accelerator: 'CmdOrCtrl+W',
            enabled: hasProject
          },
          ...(isMac ? [] : [sep, { role: 'quit', label: t('menu.quit') }])
        ]
      },
      {
        label: t('menu.edit'),
        items: [
          { role: 'undo', label: t('menu.undo') },
          { role: 'redo', label: t('menu.redo') },
          sep,
          { role: 'cut', label: t('menu.cut') },
          { role: 'copy', label: t('menu.copy') },
          { role: 'paste', label: t('menu.paste') },
          { role: 'selectAll', label: t('menu.selectAll') },
          sep,
          {
            id: 'findAll',
            label: t('findAll.menu'),
            accelerator: 'CmdOrCtrl+Shift+F',
            showOnly: true,
            enabled: hasProject
          }
        ]
      },
      {
        label: t('menu.view'),
        items: [
          { id: 'areaProject', label: t('area.project'), enabled: hasProject },
          { id: 'areaComponents', label: t('area.components'), enabled: hasProject },
          { id: 'areaDocuments', label: t('area.documents'), enabled: hasProject },
          { id: 'areaPlaytest', label: t('area.playtest'), enabled: hasProject },
          sep,
          { id: 'uiBigger', label: t('menu.uiBigger'), accelerator: 'CmdOrCtrl+Plus' },
          // ⌘= per le tastiere in cui + vuole il Maiuscolo
          { id: 'uiBigger', label: t('menu.uiBigger'), accelerator: 'CmdOrCtrl+=', visible: false },
          { id: 'uiSmaller', label: t('menu.uiSmaller'), accelerator: 'CmdOrCtrl+-' },
          { id: 'uiReset', label: t('menu.uiReset'), accelerator: 'CmdOrCtrl+0' },
          sep,
          { role: 'togglefullscreen', label: t('menu.fullScreen') },
          { role: 'toggleDevTools', label: t('menu.devTools') }
        ]
      },
      {
        label: t('menu.help'),
        items: [
          { id: 'help', label: t('app.help'), accelerator: 'F1', showOnly: true },
          {
            id: 'search',
            label: t('search.button').replace(/…$/, ''),
            accelerator: 'CmdOrCtrl+K',
            showOnly: true,
            enabled: hasProject
          },
          { id: 'aiTools', label: t('app.aiTools') },
          sep,
          { id: 'updates', label: t('update.check') },
          { id: 'website', label: t('menu.website') }
        ]
      }
    ])
  }, [t, hasProject, canSave])

  /** Menu ⚙: dimensione dell'interfaccia, tema e lingua dell'interfaccia, in ogni schermata */
  const settings = (
    <Menu className="settings-button" label="⚙" title={t('app.settings')} alignRight>
      {() => (
        <>
          <div className="settings-menu">
            {/* nel browser l'ingrandimento è quello del browser stesso */}
            {!window.api.isWeb && (
              <>
                <label className="muted" htmlFor="ui-size" title={t('app.uiSizeHint')}>
                  {t('app.uiSize')}
                </label>
                <select
                  id="ui-size"
                  value={uiZoom}
                  onChange={(e) => changeUiZoom(Number(e.target.value))}
                >
                  {UI_ZOOMS.map((z) => (
                    <option key={z} value={z}>
                      {Math.round(z * 100)}%
                    </option>
                  ))}
                </select>
              </>
            )}
            <label className="muted" htmlFor="ui-unit" title={t('app.lengthUnitHint')}>
              {t('app.lengthUnit')}
            </label>
            <select
              id="ui-unit"
              value={lengthUnit}
              title={t('app.lengthUnitHint')}
              onChange={(e) => setLengthUnit(e.target.value as LengthUnit)}
            >
              {LENGTH_UNITS.map((u) => (
                <option key={u} value={u}>
                  {t(`app.lengthUnit.${u}`)}
                </option>
              ))}
            </select>
            <label className="muted" htmlFor="ui-theme">
              {t('app.theme')}
            </label>
            <select
              id="ui-theme"
              value={theme}
              onChange={(e) => changeTheme(e.target.value as Theme)}
            >
              {THEMES.map((th) => (
                <option key={th} value={th}>
                  {t(`app.theme.${th}`)}
                </option>
              ))}
            </select>
            {channel && (
              <>
                <label className="muted" htmlFor="ui-channel" title={t('app.channelHint')}>
                  {t(window.api.isWeb ? 'app.webChannel' : 'app.channel')}
                </label>
                <select
                  id="ui-channel"
                  value={channel}
                  title={t('app.channelHint')}
                  onChange={(e) => changeChannel(e.target.value as UpdateChannel)}
                >
                  <option value="stable">{t('app.channel.stable')}</option>
                  <option value="beta">{t('app.channel.beta')}</option>
                </select>
              </>
            )}
            {usage && (
              <>
                <label className="muted" htmlFor="ui-usage" title={t('app.usageHint')}>
                  {t('app.usage')}
                </label>
                <select
                  id="ui-usage"
                  value={usage.enabled ? 'on' : 'off'}
                  title={t('app.usageHint')}
                  onChange={(e) => changeUsage(e.target.value === 'on')}
                >
                  <option value="on">{t('app.usage.on')}</option>
                  <option value="off">{t('app.usage.off')}</option>
                </select>
              </>
            )}
            <label className="muted" htmlFor="ui-tour" title={t('app.tourHint')}>
              {t('app.tour')}
            </label>
            <select
              id="ui-tour"
              value={tourState === 'ask' || tourState === 'project' ? 'on' : 'off'}
              title={t('app.tourHint')}
              onChange={(e) => turnTourOn(e.target.value === 'on')}
            >
              <option value="on">{t('app.tour.on')}</option>
              <option value="off">{t('app.tour.off')}</option>
            </select>
            <label className="muted" htmlFor="ui-classic" title={t('app.classicSidebarHint')}>
              {t('app.classicSidebar')}
            </label>
            <select
              id="ui-classic"
              value={classicSidebar ? 'on' : 'off'}
              title={t('app.classicSidebarHint')}
              onChange={(e) => setClassicSidebar(e.target.value === 'on')}
            >
              <option value="off">{t('app.classicSidebar.off')}</option>
              <option value="on">{t('app.classicSidebar.on')}</option>
            </select>
            <label className="muted" htmlFor="ui-markdown" title={t('app.markdownTypingHint')}>
              {t('app.markdownTyping')}
            </label>
            <select
              id="ui-markdown"
              value={markdownTyping ? 'on' : 'off'}
              title={t('app.markdownTypingHint')}
              onChange={(e) => setMarkdownTyping(e.target.value === 'on')}
            >
              <option value="off">{t('app.markdownTyping.off')}</option>
              <option value="on">{t('app.markdownTyping.on')}</option>
            </select>
            <label className="muted" htmlFor="ui-language">
              {t('app.language')}
            </label>
            <select
              id="ui-language"
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
            >
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            {stellaSync && (
              <button
                className="settings-sync"
                title={t('sync.menuHint')}
                onClick={() => setSyncOpen(true)}
              >
                <SyncIcon /> {t('sync.menu')}
              </button>
            )}
          </div>
        </>
      )}
    </Menu>
  )

  const app = (
    <AssetsContext.Provider value={project?.assets ?? NO_ASSETS}>
      <SourcesContext.Provider value={project?.sources ?? NO_SOURCES}>
        <StylesContext.Provider value={project?.file.styles ?? NO_STYLES}>
          <VariablesContext.Provider value={liveVariables}>
            <ProjectColorsContext.Provider value={projectColors}>
              <LocalizationContext.Provider value={localization}>
                <NumberSettingsContext.Provider value={numberSettings}>
                  <ProjectLanguagesContext.Provider value={languages}>
                    <SaveStyleContext.Provider value={project ? saveStyle : null}>
                      <EditVariableContext.Provider value={project ? openVariable : null}>
                        <SaveVariableContext.Provider value={project ? saveFromPicker : null}>
                          <div
                            className="app"
                            data-width={widthNow}
                            data-drawer={drawer && widthNow !== 'wide' ? 'open' : undefined}
                          >
                            <Tooltip />
                            {contextMenu.node}
                            {playtest.recording && (
                              <PlaytestBar
                                status={playtest}
                                stopping={playtestStopping}
                                onStop={() => void stopPlaytest()}
                              />
                            )}
                            {playtestDialog && project && (
                              <PlaytestDialog
                                project={project}
                                onClose={() => setPlaytestDialog(false)}
                              />
                            )}
                            {tableOpen && project && (
                              <TableView
                                project={project}
                                onClose={() => setTableOpen(false)}
                                initialTable={tableStart}
                                initialBot={botStart}
                                onCreateTable={(text) => tables.restore(t('tables.newName'), text)}
                                onSaveTable={(name, text) => {
                                  tables.change(name, text)
                                  tables.flush(name)
                                }}
                                onRenameTable={(from, to) => tables.rename(from, to)}
                                onHelp={() => setHelp(true)}
                                onPlaytest={(name, text) =>
                                  setProject(
                                    (p) =>
                                      p && {
                                        ...p,
                                        playtests: [
                                          { name, text },
                                          ...(p.playtests ?? []).filter((x) => x.name !== name)
                                        ]
                                      }
                                  )
                                }
                              />
                            )}
                            {gamesCompare && project && (
                              <GamesCompareDialog
                                onOpen={(name) => {
                                  setGamesCompare(false)
                                  setViewingPlaytest(name)
                                }}
                                onClose={() => setGamesCompare(false)}
                              />
                            )}
                            {viewingPlaytest && project && (
                              <PlaytestView
                                name={viewingPlaytest}
                                text={
                                  project.playtests?.find((p) => p.name === viewingPlaytest)
                                    ?.text ?? ''
                                }
                                onRegenerate={() => regeneratePlaytest(viewingPlaytest)}
                                onAnswer={() => void openLaterAnswers(viewingPlaytest)}
                                onSend={() => void openSendQuestions(viewingPlaytest)}
                                onPaste={() => setPasteReplies(true)}
                                onCollectNotes={(lines) =>
                                  void collectPlaytestNotes(viewingPlaytest, lines)
                                }
                                onClose={() => setViewingPlaytest(null)}
                              />
                            )}
                            {sendQuestions && (
                              <SendQuestionsDialog
                                link={sendQuestions}
                                onClose={() => setSendQuestions(null)}
                              />
                            )}
                            {pointsOpen && project && (
                              <OpenPointsDialog
                                project={project}
                                target={pointsOpen.target}
                                onSave={async (points: OpenPoint[]) => {
                                  const saved = await window.api.savePoints(points)
                                  setProject((p) => p && { ...p, points: saved })
                                }}
                                onGo={(name, row) => {
                                  const index = project.sets.findIndex((s) => s.name === name)
                                  if (index < 0) return
                                  const sel: Selected = { kind: 'set', index }
                                  setOpenRow(row === undefined ? null : { for: sel, row: row - 1 })
                                  setSelected(sel)
                                  setPointsOpen(null)
                                }}
                                onClose={() => setPointsOpen(null)}
                              />
                            )}
                            {lexiconOpen && project && (
                              <LexiconDialog
                                project={project}
                                onSave={(lexicon) => {
                                  setHistory((h) => ({
                                    past: [
                                      ...h.past.slice(-99),
                                      { sets: project.sets, file: project.file }
                                    ],
                                    future: [],
                                    at: 0
                                  }))
                                  setProject({
                                    ...project,
                                    file: {
                                      ...project.file,
                                      lexicon: lexicon.length ? lexicon : undefined
                                    }
                                  })
                                  setFileDirty(true)
                                }}
                                onGo={(place) => {
                                  if (place.kind === 'document') {
                                    if (!project.documents?.some((d) => d.name === place.name))
                                      return
                                    setSelected({ kind: 'document', name: place.name })
                                  } else {
                                    const index = project.sets.findIndex(
                                      (s) => s.name === place.set
                                    )
                                    if (index < 0) return
                                    const sel: Selected = { kind: 'set', index }
                                    setOpenRow({ for: sel, row: place.row - 1 })
                                    setSelected(sel)
                                  }
                                  setLexiconOpen(false)
                                }}
                                onClose={() => setLexiconOpen(false)}
                              />
                            )}
                            {protoOpen && project && (
                              <ImagePrototypeDialog
                                project={project}
                                onAssets={publishAssetsUpdate}
                                onCreate={createPrototype}
                                onClose={() => setProtoOpen(false)}
                              />
                            )}
                            {tuckOpen && project && (
                              <TuckBoxDialog
                                project={project}
                                initialSet={
                                  selected?.kind === 'set'
                                    ? project.sets[selected.index]?.name
                                    : undefined
                                }
                                onClose={() => setTuckOpen(false)}
                              />
                            )}
                            {promoOpen && project && (
                              <PromoDialog project={project} onClose={() => setPromoOpen(false)} />
                            )}
                            {physicalOpen && project && (
                              <PhysicalPlaytestDialog
                                project={project}
                                onSaved={(name, text) => {
                                  setProject(
                                    (p) =>
                                      p && {
                                        ...p,
                                        playtests: [
                                          { name, text },
                                          ...(p.playtests ?? []).filter((x) => x.name !== name)
                                        ]
                                      }
                                  )
                                  setPhysicalOpen(false)
                                  setViewingPlaytest(name)
                                }}
                                onClose={() => setPhysicalOpen(false)}
                              />
                            )}
                            {pasteReplies && (
                              <PasteRepliesDialog
                                onAdd={addPastedReplies}
                                onClose={() => setPasteReplies(false)}
                              />
                            )}
                            {laterAnswers && (
                              <FeedbackDialog
                                questions={laterAnswers.questions}
                                seats={laterAnswers.seats}
                                answered={laterAnswers.answered}
                                later
                                onAnswer={(seat, values) => void saveLaterAnswer(seat, values)}
                                onClose={() => setLaterAnswers(null)}
                              />
                            )}
                            {!window.api.isWeb && <UpdateNotice dirty={anyDirty} />}
                            {searching && project && (
                              <CommandSearch
                                getCommands={searchCommands}
                                onClose={() => setSearching(false)}
                                onGuide={(anchor) => {
                                  setHelpPart(anchor)
                                  setHelp(true)
                                }}
                              />
                            )}
                            {help && (
                              <HelpDialog
                                part={helpPart}
                                onClose={() => {
                                  setHelp(false)
                                  setHelpPart(undefined)
                                }}
                                onTour={
                                  // il giro guidato mostra la schermata del progetto, che il tavolo copre
                                  tableOpen
                                    ? undefined
                                    : () => {
                                        setHelp(false)
                                        setTouring(project ? 'project' : 'welcome')
                                      }
                                }
                                onAiTools={() => {
                                  setHelp(false)
                                  setAiTools(true)
                                }}
                                start={
                                  !project ||
                                  !project.sets.some((s) => (s.data?.rows.length ?? 0) > 0)
                                }
                              />
                            )}
                            {project && (stylesOpen || (showClassic && !sidebarCompact)) && (
                              <SidebarPreview
                                hover={sidebarPreview.hover}
                                project={project}
                                styles={allStyles}
                                side={sidebarSide}
                              />
                            )}
                            {project && (
                              <TopBar
                                project={project}
                                area={shownArea}
                                onArea={setArea}
                                width={widthNow}
                                history={history}
                                onUndo={undoData}
                                onSearch={() => setSearching(true)}
                                searchKey={keyLabel('⌘K')}
                                languages={languages}
                                cardLanguage={localization?.language}
                                onCardLanguage={setCardLanguage}
                                loading={loading}
                                dirty={anyDirty}
                                saving={saving}
                                onSave={() => void saveAll()}
                                onExport={() => openExport()}
                                exportMenu={exportMenu}
                                projectMenu={projectMenu}
                                onClose={closeProject}
                                syncButton={
                                  stellaSync && (
                                    <SyncButton
                                      sync={stellaSync}
                                      dirty={anyDirty}
                                      save={saveAll}
                                      onOpen={() => setSyncOpen(true)}
                                    />
                                  )
                                }
                                closeKey={window.api.isWeb ? '' : keyLabel('⌘W')}
                                onHelp={() => setHelp(true)}
                                video={<ScreenVideoButton />}
                                settings={settings}
                              />
                            )}

                            {project && error && <div className="banner error">{t(error)}</div>}
                            {project && refsNotice && (
                              <div className="banner info refs-notice">
                                {refsNotice}
                                <button onClick={() => setRefsNotice(null)}>
                                  {t('dialog.close')}
                                </button>
                              </div>
                            )}
                            {project && dataChanged && !canReloadData && (
                              <div className="banner warning data-changed">
                                {t('data.changedOutside')}
                                <button
                                  onClick={async () => (await discardOk()) && load(project.folder)}
                                >
                                  {t('app.reload')}
                                </button>
                                <button onClick={() => setDataChanged(false)}>
                                  {t('data.ignore')}
                                </button>
                              </div>
                            )}
                            {project && filesChanged.length > 0 && (
                              <div className="banner warning data-changed">
                                <span>
                                  {t('files.changedOutside', {
                                    n: filesChanged.length,
                                    files:
                                      filesChanged.slice(0, 4).join(', ') +
                                      (filesChanged.length > 4 ? '…' : '')
                                  })}{' '}
                                  {t(anyDirty ? 'files.changedDirty' : 'files.changedClean')}
                                </span>
                                <button
                                  onClick={async () => {
                                    if (!(await discardOk())) return
                                    setFilesChanged([])
                                    void load(project.folder)
                                  }}
                                >
                                  {t('app.reload')}
                                </button>
                                <button onClick={() => setFilesChanged([])}>
                                  {t('data.ignore')}
                                </button>
                              </div>
                            )}
                            {project && elsewhere && !elsewhereClosed && (
                              <div className="banner warning closable open-elsewhere">
                                <span>
                                  {t(
                                    elsewhere.host
                                      ? elsewhere.dirty
                                        ? 'elsewhere.hostDirty'
                                        : 'elsewhere.host'
                                      : 'elsewhere.window',
                                    {
                                      host: elsewhere.host,
                                      user: elsewhere.user ? ` (${elsewhere.user})` : ''
                                    }
                                  )}
                                </span>
                                <button
                                  className="banner-close"
                                  title={t('dialog.close')}
                                  aria-label={t('dialog.close')}
                                  onClick={() => setElsewhereClosed(true)}
                                >
                                  ✕
                                </button>
                              </div>
                            )}
                            {project && <SharedMissingBanner />}
                            {project && (
                              <LibraryUpdatesBanner
                                file={project.file}
                                templates={project.templates.map((x) => x.name)}
                                onReview={(folder) => setLibraryOpen({ folder })}
                              />
                            )}
                            {project?.warnings.map((w, i) =>
                              (closedWarnings.of === project.warnings &&
                                closedWarnings.idx.includes(i)) ||
                              warningSolved(w, project) ? null : (
                                <div key={i} className="banner warning closable">
                                  <span>{t(w)}</span>
                                  <button
                                    className="banner-close"
                                    title={t('dialog.close')}
                                    aria-label={t('dialog.close')}
                                    onClick={() =>
                                      setClosedWarnings((c) => ({
                                        of: project.warnings,
                                        idx: c.of === project.warnings ? [...c.idx, i] : [i]
                                      }))
                                    }
                                  >
                                    ×
                                  </button>
                                </div>
                              )
                            )}

                            {project && (
                              <FirstSteps
                                key={project.folder}
                                project={project}
                                exported={exportedIn === project.folder}
                                onNewSet={() => setCreatingSet(true)}
                                onOpenSet={() => setSelected({ kind: 'set', index: 0 })}
                                onExport={openExport}
                              />
                            )}

                            {project ? (
                              <main className="workspace">
                                {sidebarSide === 'left' && classicPanel}
                                {sidebarSide === 'left' && classicResizer}
                                {sidebar}
                                <ErrorBoundary key={`${area}:${screenKey(selected, openDocument)}`}>
                                  {area === 'project' ? (
                                    <ProjectHome
                                      project={project}
                                      unit={lengthUnit}
                                      actions={homeActions}
                                      sync={
                                        stellaSync && (
                                          <SyncLine
                                            sync={stellaSync}
                                            dirty={anyDirty}
                                            save={saveAll}
                                            onOpen={() => setSyncOpen(true)}
                                          />
                                        )
                                      }
                                    />
                                  ) : area === 'playtest' ? (
                                    <PlaytestHome
                                      project={project}
                                      actions={homeActions}
                                      recording={playtest.recording}
                                    />
                                  ) : area === 'documents' &&
                                    (areaHome ||
                                      !project.documents?.some((d) => d.name === openDocument)) ? (
                                    <DocumentsHome project={project} actions={homeActions} />
                                  ) : area === 'components' && areaHome ? (
                                    <ComponentsHome
                                      project={project}
                                      unit={lengthUnit}
                                      actions={homeActions}
                                    />
                                  ) : openDocument &&
                                    project.documents?.some((d) => d.name === openDocument) ? (
                                    <DocumentView
                                      key={openDocument}
                                      name={openDocument}
                                      exportRequest={docExportRequest}
                                      text={
                                        project.documents.find((d) => d.name === openDocument)
                                          ?.text ?? ''
                                      }
                                      others={project.documents
                                        .map((d) => d.name)
                                        .filter((n) => n !== openDocument)}
                                      onStyles={() => setStylesOpen(true)}
                                      switcher={[
                                        ...documentSwitch(openDocument),
                                        ...(project.notes?.length
                                          ? [
                                              { heading: t('sidebar.notes') },
                                              ...project.notes.map((n) => ({
                                                label: n.name,
                                                onClick: () => homeActions.openNote(n.name)
                                              }))
                                            ]
                                          : []),
                                        'sep' as const,
                                        {
                                          label: t('documents.all'),
                                          onClick: () => setArea('documents')
                                        },
                                        {
                                          label: `+ ${t('sidebar.newDocument')}`,
                                          onClick: () => void newDocument()
                                        },
                                        {
                                          label: t('documents.word.import'),
                                          title: t('documents.word.hint'),
                                          onClick: () => void importWordDocument()
                                        }
                                      ]}
                                      project={project.file.name}
                                      file={project.file}
                                      sets={project.sets}
                                      templates={project.templates}
                                      fonts={project.fonts}
                                      onChange={(text) => documents.change(openDocument, text)}
                                      onRename={(to) =>
                                        void documents
                                          .rename(openDocument, to)
                                          .then(
                                            (ok) =>
                                              ok && setSelected({ kind: 'document', name: to })
                                          )
                                      }
                                      onDelete={() => void deleteDocument(openDocument)}
                                      onDuplicate={() => void duplicateDocument(openDocument)}
                                    />
                                  ) : editing || current ? (
                                    <div className="component-view">
                                      <ComponentHeader
                                        onStyles={() => setStylesOpen(true)}
                                        onExportDocument={() =>
                                          componentSet && setExportingPages(componentSet.name)
                                        }
                                        switcher={
                                          pagesOpen
                                            ? [
                                                ...documentSwitch(componentSet?.name),
                                                'sep' as const,
                                                {
                                                  label: t('documents.all'),
                                                  onClick: () => setArea('documents')
                                                },
                                                {
                                                  label: `+ ${t('documents.newAdvanced')}`,
                                                  onClick: () => setCreatingPages(true)
                                                }
                                              ]
                                            : [
                                                ...project.sets.flatMap((s, i) =>
                                                  isPageSet(s, project.templates)
                                                    ? []
                                                    : [
                                                        {
                                                          label: s.name,
                                                          checked: s === componentSet,
                                                          onClick: () =>
                                                            setSelected({ kind: 'set', index: i })
                                                        }
                                                      ]
                                                ),
                                                'sep' as const,
                                                {
                                                  label: t('component.all'),
                                                  onClick: () => setArea('components')
                                                },
                                                {
                                                  label: `+ ${t('home.newComponent')}`,
                                                  onClick: () => setCreatingSet(true)
                                                }
                                              ]
                                        }
                                        set={componentSet}
                                        template={componentTemplate}
                                        sets={project.sets}
                                        tab={editing ? 'template' : 'items'}
                                        unit={lengthUnit}
                                        onTab={(tab) => {
                                          if (!componentSet) return
                                          if (tab === 'items')
                                            setSelected({
                                              kind: 'set',
                                              index: project.sets.indexOf(componentSet)
                                            })
                                          else if (componentTemplate)
                                            openComponentTemplate(
                                              componentSet,
                                              componentTemplate.name
                                            )
                                        }}
                                        onOpenSet={(index) => setSelected({ kind: 'set', index })}
                                        // nella scheda Template il ⋯ agisce sul template aperto
                                        menu={
                                          editing
                                            ? templateMenu(editing.name)
                                            : componentSet
                                              ? setMenu(project.sets.indexOf(componentSet))
                                              : undefined
                                        }
                                      />
                                      <div className="component-body">
                                        {editing && widthNow === 'narrow' ? (
                                          <div className="phone-only-notice">
                                            <p>{t('phone.templateEditor')}</p>
                                            <button
                                              onClick={() =>
                                                componentSet
                                                  ? setSelected({
                                                      kind: 'set',
                                                      index: project.sets.indexOf(componentSet)
                                                    })
                                                  : setArea('components')
                                              }
                                            >
                                              {t('phone.back')}
                                            </button>
                                          </div>
                                        ) : editing ? (
                                          <TemplateEditor
                                            key={`${editing.name}:${editorRev}`}
                                            template={editing}
                                            sets={editorSets}
                                            initialPreview={editorPreview}
                                            onPreviewChange={(p) =>
                                              rememberEditorData(
                                                project.folder,
                                                editing.name,
                                                p && editorSets[p.set]
                                                  ? { set: editorSets[p.set].name, row: p.row }
                                                  : null
                                              )
                                            }
                                            projectName={project.file}
                                            sharedFolders={project.file.sharedFolders ?? []}
                                            onChange={updateTemplate}
                                            base={baseOf(project.templates, editing)}
                                            onOpen={(name) =>
                                              setSelected({ kind: 'template', name })
                                            }
                                            onDetach={() => detachTemplate(editing.name)}
                                            variants={variantFamily(project.templates, editing).map(
                                              (x) => x.name
                                            )}
                                            onVariants={() => {
                                              const fam = variantFamily(project.templates, editing)
                                              if (fam.length) setVariantsFor(fam[0].name)
                                            }}
                                            // con un set l'intestazione ha già il ⋯ del template
                                            menu={
                                              componentSet ? undefined : templateMenu(editing.name)
                                            }
                                            restore={editorRestore}
                                            onRestored={clearEditorRestore}
                                            onOpenSet={(i, row) => {
                                              const index = project.sets.indexOf(editorSets[i])
                                              if (index < 0) return
                                              const sel: Selected = { kind: 'set', index }
                                              setOpenRow(
                                                row === undefined ? null : { for: sel, row }
                                              )
                                              setSelected(sel)
                                            }}
                                          />
                                        ) : current ? (
                                          <SetView
                                            key={project.sets.indexOf(current)}
                                            set={current}
                                            points={openByRow(
                                              project.points ?? [],
                                              current,
                                              project.sets,
                                              project.templates
                                            )}
                                            onPoints={(row) =>
                                              setPointsOpen({ target: { set: current.name, row } })
                                            }
                                            sets={project.sets}
                                            initialRow={
                                              openRow?.for === selected ? openRow.row : undefined
                                            }
                                            projectName={project.file}
                                            readOnly={readOnlyData}
                                            templates={project.templates}
                                            onChange={(sheet, key) =>
                                              updateSheet(
                                                selected.kind === 'set' ? selected.index : 0,
                                                sheet,
                                                key
                                              )
                                            }
                                            onEditTemplate={(name, row) => {
                                              const sel: Selected = { kind: 'template', name }
                                              setEditPreview(
                                                row === undefined || row < 0
                                                  ? null
                                                  : { for: sel, set: current.name, row }
                                              )
                                              setSelected(sel)
                                            }}
                                            onChangeTemplate={(name) =>
                                              setTemplate(
                                                selected.kind === 'set' ? selected.index : 0,
                                                name
                                              )
                                            }
                                            onChangeRandom={(seed, generated) =>
                                              changeRandom(
                                                selected.kind === 'set' ? selected.index : 0,
                                                seed,
                                                generated
                                              )
                                            }
                                            onChangeColumns={(view) =>
                                              setColumnsView(
                                                selected.kind === 'set' ? selected.index : 0,
                                                view
                                              )
                                            }
                                            compare={
                                              compareBase && changed
                                                ? {
                                                    label: compareBase.label,
                                                    rows: changed[current.name] ?? []
                                                  }
                                                : null
                                            }
                                            onCompare={() => setComparing(true)}
                                            onEndCompare={() => setCompareBase(null)}
                                          />
                                        ) : null}
                                      </div>
                                    </div>
                                  ) : (
                                    <section className="content">
                                      {!project.sets.length && (
                                        <div className="empty">
                                          <div>
                                            {project.templates.length ? (
                                              <>
                                                <p>{t('app.noSets')}</p>
                                                <button
                                                  className="primary"
                                                  onClick={() => setCreatingSet(true)}
                                                >
                                                  {t('sidebar.newSet')}
                                                </button>
                                              </>
                                            ) : (
                                              <>
                                                <p>{t('app.emptyProject')}</p>
                                                <button
                                                  className="primary"
                                                  onClick={() => setCreating(true)}
                                                >
                                                  {t('sidebar.newTemplate')}
                                                </button>
                                              </>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </section>
                                  )}
                                </ErrorBoundary>
                                {openNote && project.notes?.some((n) => n.name === openNote) && (
                                  <NotePanel
                                    key={openNote}
                                    name={openNote}
                                    text={
                                      project.notes.find((n) => n.name === openNote)?.text ?? ''
                                    }
                                    others={project.notes
                                      .map((n) => n.name)
                                      .filter((n) => n !== openNote)}
                                    onChange={(text) => changeNote(openNote, text)}
                                    onRename={(to) => void renameNote(openNote, to)}
                                    onDelete={() => void deleteNote(openNote)}
                                    onClose={closeNote}
                                  />
                                )}
                                {sidebarSide === 'right' && classicResizer}
                                {sidebarSide === 'right' && classicPanel}
                              </main>
                            ) : (
                              <StartScreen
                                onHelp={() => setHelp(true)}
                                error={error}
                                rescueFolder={rescueFolder}
                                loading={loading}
                                settings={settings}
                                onOpen={load}
                                onChoose={open}
                                onImport={(source) =>
                                  setImporting(source ? { ttc: source } : 'ttc')
                                }
                                onImportNandeck={() => setImporting('nandeck')}
                                onImportDextrous={() => setImporting('dextrous')}
                                onImportZip={() => void chooseZip()}
                                onDriveProjects={stellaSync ? () => setDriveOpen(true) : undefined}
                              />
                            )}
                            {!project && tourState === 'ask' && !touring && (
                              <TourOffer
                                onStart={() => setTouring('welcome')}
                                onDecline={() => changeTourState('off')}
                              />
                            )}
                            {guiding && project && (
                              <GuidedPathView
                                key={guiding}
                                path={GUIDED_PATHS.find((p) => p.id === guiding)!}
                                onGo={pathGo}
                                onEnd={() => setGuiding(null)}
                              />
                            )}
                            {touring && (
                              <Tour
                                key={touring}
                                steps={
                                  touring === 'welcome'
                                    ? WELCOME_TOUR
                                    : touring === 'project'
                                      ? PROJECT_TOUR
                                      : (SECTION_TOURS.find((x) => x.id === touring)?.steps ?? [])
                                }
                                onEnd={endTour}
                              />
                            )}
                            {managing && project && (
                              <ManageDialog
                                project={project}
                                tab={managing.tab}
                                focus={managing.focus}
                                styles={allStyles}
                                styleNames={styleList}
                                variableNames={allVariables.map(([n]) => n)}
                                templateNames={templateList.map((x) => x.name)}
                                actions={manageActions}
                                onClose={() => setManaging(null)}
                              />
                            )}
                            {libraryOpen && project && (
                              <SharedLibraryDialog
                                project={project}
                                folder={libraryOpen.folder}
                                onApply={applyLibrary}
                                onTakeTemplate={(folder, name, print) =>
                                  void takeLibraryTemplate(folder, name, print)
                                }
                                onClose={() => setLibraryOpen(null)}
                              />
                            )}
                            {renamingItem && project && (
                              <DuplicateDialog
                                title={t(
                                  renamingItem.kind === 'table'
                                    ? 'rename.tableTitle'
                                    : 'rename.playtestTitle'
                                )}
                                okLabel={t('rename.ok')}
                                initial={renamingItem.name}
                                validate={(name) => {
                                  const list =
                                    renamingItem.kind === 'table'
                                      ? project.tables
                                      : project.playtests
                                  return !isValidNoteName(name)
                                    ? t('rename.invalidName')
                                    : name !== renamingItem.name &&
                                        (list ?? []).some((x) => x.name === name)
                                      ? t('rename.exists')
                                      : null
                                }}
                                onDuplicate={(name) => {
                                  const { kind, name: from } = renamingItem
                                  setRenamingItem(null)
                                  if (name === from) return
                                  if (kind === 'playtest') void renamePlaytest(from, name)
                                  else
                                    void tables.rename(from, name).then((ok) => {
                                      if (ok && tableStart === from) setTableStart(name)
                                    })
                                }}
                                onClose={() => setRenamingItem(null)}
                              />
                            )}
                            {renamingTemplate !== null && project && (
                              <DuplicateDialog
                                title={t('rename.templateTitle')}
                                okLabel={t('rename.ok')}
                                initial={renamingTemplate}
                                validate={(name) => {
                                  const tpl = project.templates.find(
                                    (x) => x.name === renamingTemplate
                                  )
                                  const own = [renamingTemplate, tpl?.file, tpl?.origin]
                                  return !isValidTemplateName(name)
                                    ? t('newTemplate.invalidName')
                                    : !own.includes(name) && templateNames().includes(name)
                                      ? t('newTemplate.exists')
                                      : null
                                }}
                                onDuplicate={(name) => {
                                  if (name !== renamingTemplate)
                                    renameTemplateTo(renamingTemplate, name)
                                  setRenamingTemplate(null)
                                }}
                                onClose={() => setRenamingTemplate(null)}
                              />
                            )}
                            {renamingSet !== null && project?.sets[renamingSet] && (
                              <DuplicateDialog
                                title={t('rename.setTitle')}
                                okLabel={t('rename.ok')}
                                initial={project.sets[renamingSet].name}
                                validate={(name) => {
                                  const set = project.sets[renamingSet]
                                  const own = [set.name, set.data?.name, set.data?.origin]
                                  return !isValidSheetName(name)
                                    ? t('newSet.invalidName')
                                    : !own.includes(name) && setNames().includes(name)
                                      ? t('newSet.exists')
                                      : null
                                }}
                                onDuplicate={(name) => {
                                  if (name !== project.sets[renamingSet].name)
                                    renameSetAt(renamingSet, name)
                                  setRenamingSet(null)
                                }}
                                onClose={() => setRenamingSet(null)}
                              />
                            )}
                            {changingSheet !== null && project?.sets[changingSheet] && (
                              <ChangeSheetDialog
                                set={project.sets[changingSheet].name}
                                current={project.sets[changingSheet].data?.name ?? null}
                                template={
                                  project.templates.find(
                                    (x) => x.name === project.sets[changingSheet].template
                                  ) ?? null
                                }
                                {...sheetChoices(project, changingSheet)}
                                sheets={[
                                  ...project.sets.flatMap((x) => (x.data ? [x.data] : [])),
                                  ...(project.unusedData ?? [])
                                ]}
                                onChange={(sheet) => {
                                  changeSheetAt(changingSheet, sheet)
                                  setChangingSheet(null)
                                }}
                                onClose={() => setChangingSheet(null)}
                              />
                            )}
                            {choosingCopies !== null && project?.sets[choosingCopies] && (
                              <CopiesDialog
                                set={project.sets[choosingCopies].name}
                                headers={project.sets[choosingCopies].data?.headers ?? []}
                                current={copiesColumn(project.sets[choosingCopies])}
                                onChange={(copies) => {
                                  setColumnsView(choosingCopies, { copies })
                                  setChoosingCopies(null)
                                }}
                                onClose={() => setChoosingCopies(null)}
                              />
                            )}
                            {duplicating && project && (
                              <DuplicateDialog
                                title={
                                  duplicating.kind === 'set'
                                    ? t('duplicate.setTitle')
                                    : t('duplicate.templateTitle')
                                }
                                initial={copyName(
                                  duplicating.kind === 'set'
                                    ? project.sets[duplicating.index].name
                                    : duplicating.name,
                                  duplicating.kind === 'set' ? setNames() : templateNames()
                                )}
                                validate={(name) =>
                                  duplicating.kind === 'set'
                                    ? !isValidSheetName(name)
                                      ? t('newSet.invalidName')
                                      : setNames().includes(name)
                                        ? t('newSet.exists')
                                        : null
                                    : !isValidTemplateName(name)
                                      ? t('newTemplate.invalidName')
                                      : templateNames().includes(name)
                                        ? t('newTemplate.exists')
                                        : null
                                }
                                onDuplicate={(name) => {
                                  if (duplicating.kind === 'set')
                                    duplicateSet(duplicating.index, name)
                                  else duplicateTemplate(duplicating.name, name)
                                  setDuplicating(null)
                                }}
                                onClose={() => setDuplicating(null)}
                              />
                            )}
                            {deriving && project && (
                              <DuplicateDialog
                                title={t('inherit.deriveTitle')}
                                okLabel={t('inherit.deriveOk')}
                                initial={copyName(deriving, templateNames())}
                                validate={(name) =>
                                  !isValidTemplateName(name)
                                    ? t('newTemplate.invalidName')
                                    : templateNames().includes(name)
                                      ? t('newTemplate.exists')
                                      : null
                                }
                                onDuplicate={(name) => {
                                  deriveTemplate(deriving, name)
                                  setDeriving(null)
                                }}
                                onClose={() => setDeriving(null)}
                              />
                            )}
                            {variantsFor &&
                              project &&
                              (() => {
                                const base = project.templates.find((x) => x.name === variantsFor)
                                if (!base) return null
                                const sampleSet = setFor(project, base.name)
                                return (
                                  <VariantsDialog
                                    base={base}
                                    sample={
                                      sampleSet?.data
                                        ? {
                                            headers: sampleSet.data.headers,
                                            row: sampleSet.data.rows[0],
                                            system: {
                                              ...systemOfSet(project.file, sampleSet),
                                              number: 1
                                            }
                                          }
                                        : undefined
                                    }
                                    variants={variantsOf(project.templates, base.name)}
                                    names={templateNames()}
                                    onAdd={(name) => addVariant(base.name, name)}
                                    onChange={changeVariant}
                                    onOpen={(name) => {
                                      setVariantsFor(null)
                                      setEditorRev((r) => r + 1)
                                      setSelected({ kind: 'template', name })
                                    }}
                                    onDelete={(name) => void deleteTemplate(name)}
                                    onDetach={(name) => void detachTemplate(name)}
                                    onReorder={(names) => orderVariants(base.name, names)}
                                    onRename={renameTemplateTo}
                                    onClose={() => {
                                      setVariantsFor(null)
                                      setEditorRev((r) => r + 1)
                                    }}
                                  />
                                )
                              })()}
                            {checkingData && project && (
                              <DataCheckDialog
                                project={project}
                                onImport={() => {
                                  setCheckingData(false)
                                  setImportingSheet(true)
                                }}
                                onClose={() => setCheckingData(false)}
                              />
                            )}
                            {importingSheet && project && (
                              <ImportSheetDialog
                                project={project}
                                initialSet={
                                  selected.kind === 'set'
                                    ? project.sets[selected.index]?.name
                                    : undefined
                                }
                                onImport={(set, sheet) => void importSheetFromFile(set, sheet)}
                                onClose={() => setImportingSheet(false)}
                              />
                            )}
                            {exportingPages && project && (
                              <Suspense fallback={null}>
                                <PageDocumentExport
                                  project={project}
                                  set={exportingPages}
                                  language={localization?.language}
                                  onClose={() => setExportingPages(null)}
                                />
                              </Suspense>
                            )}
                            {creatingPages && project && (
                              <AdvancedDocumentDialog
                                taken={setNames()}
                                onCreate={createPageDocument}
                                onClose={() => setCreatingPages(false)}
                              />
                            )}
                            {creatingSet && project && (
                              <NewComponentDialog
                                templates={project.templates}
                                existing={[
                                  ...project.sets.map((x) => x.name),
                                  ...project.sets.flatMap((x) => (x.data ? [x.data.name] : [])),
                                  ...project.unusedSheets
                                ]}
                                unusedSheets={project.unusedSheets}
                                sheets={[
                                  ...project.sets.flatMap((x) => (x.data ? [x.data] : [])),
                                  ...(project.unusedData ?? [])
                                ]}
                                assets={project.assets}
                                usedSheets={[
                                  ...new Map(
                                    project.sets.flatMap((x) =>
                                      x.data
                                        ? [
                                            [
                                              x.data.name,
                                              { sheet: x.data.name, set: x.name }
                                            ] as const
                                          ]
                                        : []
                                    )
                                  ).values()
                                ]}
                                onReady={(id) => {
                                  setCreatingSet(false)
                                  void addReadyTemplate(id)
                                }}
                                onCreate={(name, choice, sheet, copies) =>
                                  'fresh' in choice
                                    ? createSet(
                                        name,
                                        choice.fresh.name,
                                        sheet,
                                        buildTemplate(choice.fresh),
                                        copies
                                      )
                                    : createSet(name, choice.existing, sheet, undefined, copies)
                                }
                                onClose={() => setCreatingSet(false)}
                              />
                            )}
                            {creating && project && (
                              <NewTemplateDialog
                                existing={templateNames()}
                                onCreate={createTemplate}
                                onReady={(id) => void addReadyTemplate(id)}
                                onClose={() => setCreating(false)}
                              />
                            )}
                          </div>
                          {importing === 'dextrous' && (
                            <ImportDextrousDialog
                              onOpen={async (folder) => {
                                if (!(await discardOk())) return
                                setImporting(false)
                                load(folder)
                              }}
                              onClose={() => setImporting(false)}
                            />
                          )}
                          {importing === 'nandeck' && (
                            <ImportNandeckDialog
                              onOpen={async (folder, note) => {
                                if (!(await discardOk())) return
                                setImporting(false)
                                await load(folder)
                                // la nota con ciò che non è stato convertito
                                setOpenNote(note)
                              }}
                              onClose={() => setImporting(false)}
                            />
                          )}
                          {(importing === 'ttc' ||
                            (typeof importing === 'object' && importing)) && (
                            <ImportTtcDialog
                              source={
                                typeof importing === 'object' && importing
                                  ? importing.ttc
                                  : undefined
                              }
                              onOpen={async (folder) => {
                                if (!(await discardOk())) return
                                setImporting(false)
                                load(folder)
                              }}
                              onClose={() => setImporting(false)}
                            />
                          )}
                          {aiTools && <AiToolsDialog onClose={() => setAiTools(false)} />}
                          {colorOffer && project && colorUses.length > 0 && !findingAll && (
                            <ProjectFindDialog
                              scope={findScope(project)}
                              start={{
                                query: colorOffer.color,
                                replacement: colorOffer.name,
                                options: { wholeWord: true },
                                only: isColorHit,
                                intro: t('findAll.colorOffer', {
                                  color: colorOffer.color,
                                  name: colorOffer.name,
                                  n: colorUses.length
                                })
                              }}
                              onReplace={replaceAcrossProject}
                              onOpen={openFound}
                              onClose={() => setColorOffer(null)}
                            />
                          )}
                          {findingAll && project && (
                            <ProjectFindDialog
                              scope={findScope(project)}
                              onReplace={replaceAcrossProject}
                              onOpen={openFound}
                              onClose={() => setFindingAll(false)}
                            />
                          )}
                          {agentLock && agentLock.folder === folder && (
                            <AgentLockOverlay
                              lock={agentLock.lock}
                              onUnlock={() =>
                                window.api.unlockAgent().catch((e) => setError(messageFromError(e)))
                              }
                            />
                          )}
                          {comparing && project && (
                            <CompareDialog
                              project={project}
                              onCompare={(base) => {
                                setCompareBase(base)
                                setComparing(false)
                              }}
                              onClose={() => setComparing(false)}
                            />
                          )}
                          {infoOpen && project && (
                            <ProjectInfoDialog
                              project={project}
                              onSave={saveProjectInfo}
                              onRenameFolder={(name) => void renameFolder(name)}
                              onLanguages={() => {
                                setInfoOpen(false)
                                setLanguagesOpen(true)
                              }}
                              onClose={() => setInfoOpen(false)}
                            />
                          )}
                          {languagesOpen && project && (
                            <LanguagesDialog
                              project={project}
                              onSave={saveLanguages}
                              onClose={() => setLanguagesOpen(false)}
                            />
                          )}
                          {sheetsOpen && project && (
                            <GoogleSheetsDialog
                              project={project}
                              onImport={importGoogleSheet}
                              onClose={() => setSheetsOpen(false)}
                            />
                          )}
                          {importingZip && (
                            <ImportProjectZipDialog
                              zip={importingZip}
                              onOpen={async (folder) => {
                                setImportingZip(null)
                                if (await discardOk()) await load(folder)
                                else await showNotice(t, t('projectZip.extracted'), folder)
                              }}
                              onClose={() => setImportingZip(null)}
                            />
                          )}
                          {importingPackage && project && (
                            <ImportPackageDialog
                              opened={importingPackage}
                              onImport={(choices) => void importPackage(importingPackage, choices)}
                              onClose={() => setImportingPackage(null)}
                            />
                          )}
                          {trashOpen && project && (
                            <TrashDialog
                              templates={project.templates}
                              onRestore={restoreDeleted}
                              onClose={() => setTrashOpen(false)}
                            />
                          )}
                          {backingUp && project && (
                            <BackupDialog
                              dirty={anyDirty}
                              onSave={async () => void (await saveAll())}
                              onRestored={async (folder) => {
                                setBackingUp(false)
                                if (await discardOk()) load(folder)
                              }}
                              onClose={() => setBackingUp(false)}
                            />
                          )}
                          {syncOpen && stellaSync && (
                            <SyncDialog
                              sync={stellaSync}
                              projectName={project?.file.name}
                              dirty={anyDirty}
                              save={saveAll}
                              onOpenProject={async (folder) => {
                                if (await discardOk()) load(folder)
                              }}
                              onDriveProjects={() => {
                                setSyncOpen(false)
                                setDriveOpen(true)
                              }}
                              onClose={() => setSyncOpen(false)}
                            />
                          )}
                          {driveOpen && stellaSync && (
                            <DriveProjectsDialog
                              sync={stellaSync}
                              onOpenProject={async (folder) => {
                                if (await discardOk()) load(folder)
                              }}
                              onClose={() => setDriveOpen(false)}
                            />
                          )}
                          {exportRun && (
                            <ExportToast run={exportRun} onClose={() => setExportRun(null)} />
                          )}
                          {exporting !== null && project && (
                            <Suspense fallback={null}>
                              <ExportDialog
                                project={project}
                                profile={exporting}
                                changed={changed}
                                language={localization?.language ?? null}
                                // le opzioni sono già scritte su disco: il progetto non risulta modificato
                                onProfiles={(profiles) =>
                                  setProject(
                                    (p) => p && { ...p, file: { ...p.file, export: profiles } }
                                  )
                                }
                                onClose={() => setExporting(false)}
                              />
                            </Suspense>
                          )}
                          {editingStyle !== null && project && (
                            <FormatDialog
                              mode="style"
                              styleName={editingStyle || undefined}
                              group={groupOf(order, 'styles', editingStyle)}
                              usages={editingStyle ? usagesNav('style', editingStyle) : undefined}
                              groups={groupNames(order, 'styles', styleList)}
                              initial={parseAttrs(allStyles[editingStyle] ?? '').attrs}
                              sample={editingStyle || 'Aa'}
                              onApply={(attrs, name, group) => {
                                if (name)
                                  saveStyle(
                                    name,
                                    serializeAttrs(attrs),
                                    editingStyle || undefined,
                                    group
                                  )
                                setEditingStyle(null)
                              }}
                              onDelete={() => {
                                saveStyle(editingStyle, null)
                                setEditingStyle(null)
                              }}
                              onClose={() => setEditingStyle(null)}
                            />
                          )}
                          {editingVariable !== null && project && (
                            <VariableDialog
                              name={editingVariable}
                              group={groupOf(order, 'variables', editingVariable)}
                              usages={
                                editingVariable ? usagesNav('variable', editingVariable) : undefined
                              }
                              fieldNames={
                                new Set([
                                  ...project.templates.flatMap((x) =>
                                    walkLayers([...x.front, ...x.back]).map((l) => l.name)
                                  ),
                                  ...project.sets.flatMap((x) => x.data?.headers ?? [])
                                ])
                              }
                              groups={groupNames(
                                order,
                                'variables',
                                allVariables.map(([n]) => n)
                              )}
                              type={variableTab === 'all' ? undefined : variableTab}
                              onSave={(name, v, group) => {
                                saveVariable(name, v, editingVariable || undefined, group)
                                setEditingVariable(null)
                              }}
                              onDelete={() => {
                                saveVariable(editingVariable, null)
                                setEditingVariable(null)
                              }}
                              onClose={() => setEditingVariable(null)}
                              onDraft={setVariableDraft}
                            />
                          )}
                        </SaveVariableContext.Provider>
                      </EditVariableContext.Provider>
                    </SaveStyleContext.Provider>
                  </ProjectLanguagesContext.Provider>
                </NumberSettingsContext.Provider>
              </LocalizationContext.Provider>
            </ProjectColorsContext.Provider>
          </VariablesContext.Provider>
        </StylesContext.Provider>
      </SourcesContext.Provider>
    </AssetsContext.Provider>
  )
  // le carte del progetto, per i livelli immagine che mostrano un componente
  return (
    <ProjectCardsContext.Provider value={projectCards}>
      <AllCardsContext.Provider value={allCards}>{app}</AllCardsContext.Provider>
    </ProjectCardsContext.Provider>
  )
}

/** Il progetto con i riferimenti a una variabile o a uno stile rinominati ovunque */
/** Dove cerca il cerca e sostituisci nel progetto */
function findScope(p: LoadedProject): FindScope {
  return {
    documents: p.documents ?? [],
    notes: p.notes ?? [],
    sets: p.sets,
    templates: p.templates,
    variables: p.file.variables ?? {}
  }
}

function renameReferences(
  p: LoadedProject,
  kind: RenameKind,
  from: string,
  to: string
): LoadedProject {
  const renamed = p.templates.map((t) => renameInTemplate(t, kind, from, to))
  // i derivati ricalcolano le differenze; quelli che la rinomina non tocca restano come sono
  const templates = rediffDerived(renamed).map((t, i) =>
    renamed[i] === p.templates[i] ? p.templates[i] : t
  )
  const sets = p.sets.map((x) => {
    if (!x.data) return x
    const tpl = p.templates.find((t) => t.name === x.template) ?? null
    const data = renameInSheet(x.data, tpl, kind, from, to)
    return data === x.data ? x : { ...x, data }
  })
  const defs = renameInDefinitions(p.file.variables ?? {}, p.file.styles ?? {}, kind, from, to)
  return { ...p, templates, sets, file: { ...p.file, ...defs } }
}

/** La schermata aperta: cambiandola, una schermata che aveva avuto un errore riparte */
function screenKey(s: Selected, doc: string | null): string {
  if (doc) return `doc:${doc}`
  return s.kind === 'set' ? `set:${s.index}` : `${s.kind}:${s.name}`
}

export default App

/** Dopo aver aperto una finestra sopra un'altra: il fuoco va a quella nuova, così Esc la chiude */
function focusTopDialog(): void {
  requestAnimationFrame(() => {
    const all = document.querySelectorAll<HTMLElement>('.dialog-backdrop')
    all[all.length - 1]
      ?.querySelector<HTMLElement>('input, select, textarea, button:not(.dialog-close)')
      ?.focus()
  })
}

/**
 * Un avviso del caricamento che nel frattempo non vale più: il template che mancava è stato
 * creato, il set senza foglio ora ha i dati. Senza questo l'avviso restava fino alla ×.
 */
function warningSolved(w: Message, project: LoadedProject): boolean {
  const p = w.params ?? {}
  if (w.key === 'load.missingTemplate') return project.templates.some((t) => t.name === p.template)
  if (w.key === 'load.missingSheet')
    return project.sets.some((s) => s.name === p.set && s.data !== null)
  return false
}

/** L'icona play della barra in alto: i video della schermata aperta */
function ScreenVideoButton(): React.JSX.Element | null {
  const spots = useCurrentVideos()
  return spots.length ? <VideoButton spots={spots} className="header-video" /> : null
}
