import { addFlowPages } from '../../../shared/model/textFlow'
import { CopiesColumnContext } from './copiesContext'
import { copiesColumn } from '../../../shared/model/copies'
import { splitLanguage } from '../../../shared/model/language'
import Menu, { type MenuItem } from '../components/Menu'
import { useScreenVideos } from '../videoScreen'
import type { StatsFilter } from '../components/StatsPanel'
import ColorsMenu from '../components/ColorsMenu'
import { fieldValues, templateValue } from '../../../shared/model/stats'
import { colorKeys, keyColor, keyOf, type ColorKey } from '../../../shared/model/setColors'
import SplitImageDialog from '../components/SplitImageDialog'
import { type SavedGeneration, type SetGenerator } from '../../../shared/model/generate'
import { randomSeed, setUsesRandom } from '../../../shared/model/random'
import LegibilityDialog from '../components/LegibilityDialog'
import {
  Activity,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { useWidthClass } from '../shell/useWidthClass'
import type { LoadedSet, SetDefinition, Sheet } from '../../../shared/project'
import {
  bindCard,
  bindRow,
  computedValues,
  rowToCard,
  type BoundCard
} from '../../../shared/model/bind'
import { systemOfSet, type ProjectMeta } from '../../../shared/model/system'
import {
  cardTemplate,
  TEMPLATE_COLUMN,
  templateRule,
  variantFamily
} from '../../../shared/model/inherit'
import type { GroupLayer, Layer, Side, Template, TextLayer } from '../../../shared/model/template'
import { hasNoBack, kindOf } from '../../../shared/model/template'
import type { Bounds } from '../../../shared/model/edit'
import {
  addColumn,
  booleanColumns,
  listColumns,
  duplicateRows,
  insertRow,
  moveRows,
  removeRows,
  applyOrder,
  setColumns,
  defaultHiddenColumns,
  viewRows,
  writeCells,
  NO_VIEW,
  type RowView
} from '../../../shared/model/sheet'
import {
  copyRows,
  lostColumns,
  parseCopiedRows,
  pasteRows,
  rowsToTsv,
  ROWS_MIME,
  type CopiedRows
} from '../../../shared/model/rowClipboard'
import { hitTest, toContent, worldBounds } from '../../../shared/model/geometry'
import { arrangeGroup } from '../../../shared/model/arrange'
import { walkLayers } from '../../../shared/model/normalize'
import DataTable from '../components/DataTable'
import Segmented from '../components/Segmented'
import Resizer from '../components/Resizer'
import { usePanelSide, usePanelWidth } from '../components/usePanelWidth'
import PanelSideButton from '../components/PanelSideButton'
import { TemplateIcon, FilterIcon, SortIcon } from '../components/icons'
import { Dialog } from '../editor/dialogs'
import { dieOf } from '../../../shared/model/dice'
import CardGrid from '../components/CardGrid'
import CardForm from '../components/CardForm'
import WritingPanel from '../components/WritingPanel'
import ColumnsMenu from '../components/ColumnsMenu'
import { useContextMenu } from '../components/useContextMenu'
import MorePanel from './MorePanel'
import { confirmKey } from '../components/confirm'
import { kindWords } from '../i18n/kinds'
import HelpTip from '../components/HelpTip'
import InlineEditor, { type InlineEdit } from '../components/InlineEditor'
import ValueInfo from '../components/ValueInfo'
import { AddColumnDialog } from '../components/setDialogs'
import CardSvg from '../render/CardSvg'
import { useBindContext } from '../render/assets'
import { useI18n } from '../i18n/context'
import { addComponentKey, isMacPlatform, platformKeys } from '../../../shared/keys'
import VisionFilters from '../components/VisionFilters'
import { VISIONS, type Vision } from '../../../shared/vision'
import { pageEntries } from '../../../shared/model/pageIndex'

const LayerDocumentDialog = lazy(() => import('../components/LayerDocumentDialog'))

/** La visione dei colori scelta, che resta passando da un set all'altro finché l'app è aperta */
let lastVision: Vision | null = null

/**
 * Ultimi componenti copiati: se gli appunti non tengono il tipo di Stella (alcuni sistemi lo
 * perdono), il testo uguale a quello copiato basta per riconoscerli
 */
let lastCopied: { text: string; rows: CopiedRows } | null = null

/** Copia le carte negli appunti dal menu della carta, come ⌘C nella griglia */
function copyToClipboard(rows: CopiedRows): void {
  const text = rowsToTsv(rows)
  lastCopied = { text, rows }
  void navigator.clipboard?.writeText(text).catch(() => undefined)
}

const GenerateDialog = lazy(() => import('../components/GenerateDialog'))
const StatsPanel = lazy(() => import('../components/StatsPanel'))

export type View = 'table' | 'grid'

/** Azioni sui componenti selezionati nella vista a griglia, per la tastiera e gli appunti */
interface GridCommands {
  /** C'è almeno un componente selezionato */
  selected: boolean
  /** Foglio in sola lettura: si può solo copiare */
  readOnly: boolean
  remove(cut?: boolean): Promise<void>
  duplicate(): void
  copy(): CopiedRows
  paste(rows: CopiedRows): Promise<void>
}

/** Tastiera e appunti della vista a griglia: montato solo in quella vista */
function GridShortcuts(props: GridCommands): null {
  const latest = useRef(props)
  useEffect(() => {
    latest.current = props
  })
  // Canc elimina i componenti selezionati, ⌘D li duplica, ⌘X ⌘C ⌘V li
  // tagliano, copiano e incollano (anche in un altro set)
  useEffect(() => {
    const busy = (e: Event): boolean => {
      const target = e.target instanceof HTMLElement ? e.target : null
      return (
        !!target?.closest('input, textarea, select, [contenteditable], [role="dialog"]') ||
        !!document.querySelector('[role="dialog"]')
      )
    }
    const onKey = (e: KeyboardEvent): void => {
      const g = latest.current
      if (e.defaultPrevented || e.altKey || busy(e)) return
      const mod = e.metaKey || e.ctrlKey
      if (g.readOnly) return
      if (!mod && (e.key === 'Delete' || e.key === 'Backspace') && g.selected) {
        e.preventDefault()
        void g.remove()
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === 'd' && g.selected) {
        e.preventDefault()
        g.duplicate()
      }
    }
    const onClipboard = (e: ClipboardEvent): void => {
      const g = latest.current
      if (busy(e)) return
      if (e.type === 'paste') {
        if (g.readOnly) return
        const data = e.clipboardData
        const rows =
          parseCopiedRows(data?.getData(ROWS_MIME) ?? '') ??
          (lastCopied && data?.getData('text/plain') === lastCopied.text ? lastCopied.rows : null)
        if (!rows) return
        e.preventDefault()
        void g.paste(rows)
        return
      }
      // con del testo selezionato nella pagina vale la copia normale
      if (!g.selected || window.getSelection()?.toString()) return
      const rows = g.copy()
      const text = rowsToTsv(rows)
      lastCopied = { text, rows }
      e.clipboardData?.setData('text/plain', text)
      e.clipboardData?.setData(ROWS_MIME, JSON.stringify(rows))
      e.preventDefault()
      if (e.type === 'cut' && !g.readOnly) void g.remove(true)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('copy', onClipboard)
    document.addEventListener('cut', onClipboard)
    document.addEventListener('paste', onClipboard)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('copy', onClipboard)
      document.removeEventListener('cut', onClipboard)
      document.removeEventListener('paste', onClipboard)
    }
  }, [])
  return null
}

/** ⌘N / Ctrl+N aggiunge un componente, in tutte e due le viste; nel browser ⌥N / Alt+N */
function AddShortcut({ add }: { add: () => void }): null {
  const latest = useRef(add)
  useEffect(() => {
    latest.current = add
  })
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.defaultPrevented || e.code !== 'KeyN' || e.shiftKey) return
      const mod = (e.metaKey || e.ctrlKey) && !e.altKey
      const alt = window.api.isWeb && e.altKey && !e.metaKey && !e.ctrlKey
      if (!mod && !alt) return
      // nei campi di testo e con una finestra aperta il tasto non è del set
      const target = e.target instanceof HTMLElement ? e.target : null
      if (
        target?.closest('input, textarea, select, [contenteditable], [role="dialog"]') ||
        document.querySelector('[role="dialog"]')
      )
        return
      e.preventDefault()
      latest.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return null
}

/** Una riga già legata, con la sua posizione nel foglio */
interface BoundRow {
  index: number
  card: BoundCard
}

/** Quanto testo di un documento si disegna in una miniatura alta pochi millimetri */
const THUMB_TEXT = 700

/**
 * Il template di una miniatura: un testo lungo con i blocchi del documento (un regolamento
 * intero, con schemi e anatomie) si ferma ai primi paragrafi. Nella miniatura non si leggerebbe
 * comunque, e disegnarlo tutto in ogni variante ferma la finestra a ogni clic su una pagina.
 */
function thumbTemplate(template: Template): Template {
  const cut = (text: string): string => {
    if (text.length <= THUMB_TEXT) return text
    const end = text.indexOf('\n\n', THUMB_TEXT)
    let head = end < 0 ? text : text.slice(0, end)
    // non si taglia dentro un blocco di codice (schema, anatomia) né dentro un riquadro
    const fences = head.split('\n```')
    if (fences.length % 2 === 0) head = fences.slice(0, -1).join('\n```')
    const box = head.lastIndexOf('<!-- box')
    if (box >= 0 && head.indexOf('<!-- /box', box) < 0) head = head.slice(0, box)
    return head
  }
  const short = (layers: Layer[]): Layer[] =>
    layers.map((l) =>
      l.type === 'text' && l.blocks && l.text.length > THUMB_TEXT
        ? { ...l, text: cut(l.text) }
        : l.type === 'group'
          ? { ...l, children: short(l.children) }
          : l
    )
  return { ...template, front: short(template.front), back: short(template.back) }
}

/**
 * Nascosta dietro la finestra del testo, la griglia perde il punto a cui era scorsa: questo lo
 * ricorda mentre si vede e lo rimette quando torna.
 */
function KeepScroll({ behind }: { behind: 'hidden' | 'visible' }): null {
  const scrolled = useRef<{ el: Element; top: number } | null>(null)
  const was = useRef(behind)
  useEffect(() => {
    const onScroll = (e: Event): void => {
      if (was.current === 'visible' && e.target instanceof Element)
        scrolled.current = { el: e.target, top: e.target.scrollTop }
    }
    document.addEventListener('scroll', onScroll, true)
    return () => document.removeEventListener('scroll', onScroll, true)
  }, [])
  useLayoutEffect(() => {
    const back = was.current === 'hidden' && behind === 'visible'
    was.current = behind
    const at = scrolled.current
    if (back && at && at.el.isConnected) at.el.scrollTop = at.top
  }, [behind])
  return null
}

export default function SetView({
  set,
  sets,
  projectName,
  readOnly,
  templates,
  onChange,
  onEditTemplate,
  onChangeTemplate,
  onChangeRandom,
  onChangeColumns,
  compare,
  onCompare,
  onEndCompare,
  initialRow,
  points,
  onPoints
}: {
  /** Quanti punti aperti ha ogni riga (da 1) */
  points?: Map<number, number>
  /** Apre i punti aperti su un componente (riga da 1) */
  onPoints?(row: number): void
  set: LoadedSet
  /** Carta da selezionare all'apertura (dall'editor del template), invece della prima */
  initialRow?: number
  /** Tutti i set del progetto: le statistiche possono mescolarne più d'uno in un mazzo */
  sets: LoadedSet[]
  /** Nome, autore e versione del progetto, per {project.name} e simili */
  projectName: ProjectMeta
  /** File dati in sola lettura: le modifiche ai dati non passano */
  readOnly: boolean
  templates: Template[]
  onChange(sheet: Sheet, key?: string): void
  /** Assegna al set un altro template */
  onChangeTemplate(name: string): void
  /** Nuovo seme dei numeri a caso; con `generated` le carte appena scritte da Genera */
  onChangeRandom(
    seed: number | undefined,
    generated?: {
      sheet: Sheet
      generator?: SetGenerator | null
      generations?: SavedGeneration[]
    }
  ): void
  /** Colonne nascoste, livelli calcolati mostrati, colori della tabella */
  onChangeColumns(
    view: Pick<
      SetDefinition,
      'hiddenColumns' | 'showComputed' | 'pinnedProperties' | 'colors' | 'generations'
    >
  ): void
  /** Apre nell'editor un template: quello del set o quello di una carta */
  /** row: la carta da mostrare nell'editor */
  onEditTemplate(name: string, row?: number): void
  /** Confronto attivo: con che cosa e quali righe sono nuove o cambiate */
  compare: { label: string; rows: number[] } | null
  onCompare(): void
  onEndCompare(): void
}): React.JSX.Element {
  const { t, lang } = useI18n()
  const copiesCol = copiesColumn(set)
  const comma = lang !== 'en'
  const [selection, setSelection] = useState<number[]>(() =>
    initialRow !== undefined && initialRow < (set.data?.rows.length ?? 0) ? [initialRow] : [0]
  )
  const [chosenSide, setSide] = useState<Side>('front')
  /** Il set usa numeri a caso: si può rigenerare con un altro seme */
  const random = useMemo(() => setUsesRandom(set, templates), [set, templates])
  const [addingColumn, setAddingColumn] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [showStats, setShowStatsState] = useState(() => {
    try {
      return localStorage.getItem('stats.open') === '1'
    } catch {
      return false
    }
  })
  const setShowStats = (open: boolean): void => {
    setShowStatsState(open)
    try {
      localStorage.setItem('stats.open', open ? '1' : '0')
    } catch {
      // preferenza non essenziale
    }
  }
  /** Filtro scelto con un clic nelle statistiche: solo quelle carte */
  const [statsFilter, setStatsFilter] = useState<StatsFilter | null>(null)
  /** Anteprima per chi vede i colori in modo diverso; null quando la barra è chiusa */
  const [vision, setVisionState] = useState<Vision | null>(lastVision)
  const setVision = (v: Vision | null): void => {
    lastVision = v
    setVisionState(v)
  }
  const [colorsOpen, setColorsOpen] = useState(false)
  const [colorsFocus, setColorsFocus] = useState<string | null>(null)
  const [splitting, setSplitting] = useState(false)
  const [checkingText, setCheckingText] = useState(false)
  const [focus, setFocus] = useState<{ column: string; seq: number } | null>(null)
  const cardContext = useContextMenu()
  /** Campi del modulo con i dettagli del livello aperti: restano aperti passando di carta in carta */
  const [details, setDetails] = useState<Set<string>>(new Set())
  /** Livello in modifica direttamente sulla carta in anteprima */
  const [inline, setInline] = useState<InlineEdit | null>(null)
  /** Livello fisso o con formula su cui si è fatto doppio clic */
  const [info, setInfo] = useState<{ layer: Layer; box: Bounds; row: number } | null>(null)
  /** Anteprima grande in una finestra */
  const [big, setBig] = useState(false)
  /** Il campo di testo aperto nel pannello di scrittura, al posto della griglia */
  const [writing, setWriting] = useState<string | null>(null)
  const closeWriting = useCallback(() => setWriting(null), [])
  /** Ultimo clic sull'anteprima, per passare al livello sotto con un altro clic */
  const lastPick = useRef<{ x: number; y: number; row: number; column: string } | null>(null)
  const [rowView, setRowView] = useState<RowView>(NO_VIEW)
  const [previewWidth, setPreviewWidth] = usePanelWidth('preview.v2', 380)
  const windowHeight = useWindowHeight()
  const [previewSide, togglePreviewSide] = usePanelSide('preview', 'right')
  // sul telefono la carta scelta si apre a tutto schermo, sopra la griglia
  const narrow = useWidthClass() === 'narrow'
  const [cardSheet, setCardSheet] = useState(false)
  const select = (rows: number[]): void => {
    setSelection(rows)
    if (narrow) setCardSheet(true)
  }
  // dimensione delle miniature: pixel per millimetro
  const [thumb, setThumb] = usePanelWidth('thumbScale', 2.6)
  const contentRef = useRef<HTMLElement>(null)
  const thumbRef = useRef(thumb)
  useEffect(() => {
    thumbRef.current = thumb
  }, [thumb])
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    // Cmd/Ctrl + rotella o pizzico sul trackpad ingrandiscono le miniature
    const onWheel = (e: WheelEvent): void => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const d = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 50)
      setThumb(clampThumb(thumbRef.current * Math.exp(-d * 0.004)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })
  // ogni set si apre nella griglia; la tabella si sceglie quando serve
  const [view, setView] = useState<View>('grid')
  // sul tablet il pizzico con due dita sulla griglia fa da barretta della dimensione
  const setThumbRef = useRef(setThumb)
  useEffect(() => {
    setThumbRef.current = setThumb
  })
  useEffect(() => {
    if (view !== 'grid') return
    let start: { d: number; s: number } | null = null
    let frame = 0
    const dist = (e: TouchEvent): number =>
      Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      ) || 1
    const onStart = (e: TouchEvent): void => {
      if (e.touches.length !== 2 || !(e.target as Element).closest?.('.card-grid')) return
      start = { d: dist(e), s: thumbRef.current }
    }
    const onMove = (e: TouchEvent): void => {
      if (!start || e.touches.length !== 2) return
      e.preventDefault()
      const next = Math.min(THUMB_MAX, Math.max(THUMB_MIN, (start.s * dist(e)) / start.d))
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setThumbRef.current(Math.round(next * 10) / 10))
    }
    const onEnd = (e: TouchEvent): void => {
      if (e.touches.length < 2) start = null
    }
    document.addEventListener('touchstart', onStart, { passive: true })
    document.addEventListener('touchmove', onMove, { passive: false })
    document.addEventListener('touchend', onEnd)
    document.addEventListener('touchcancel', onEnd)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('touchstart', onStart)
      document.removeEventListener('touchmove', onMove)
      document.removeEventListener('touchend', onEnd)
      document.removeEventListener('touchcancel', onEnd)
    }
  }, [view])
  useScreenVideos('set')

  const template = templates.find((tpl) => tpl.name === set.template) ?? null
  // i filtri valgono per le carte di questo set: griglia, anteprima e carta grande
  useEffect(() => {
    if (!vision || vision === 'normal' || !template) return
    document.body.dataset.vision = vision
    return () => {
      delete document.body.dataset.vision
    }
  }, [vision, template])
  // le facce di dado hanno solo il fronte
  const frontOnly = hasNoBack(template)
  const side: Side = frontOnly ? 'front' : chosenSide
  const bindCtx = useBindContext()
  const sheetSystem = useMemo(() => systemOfSet(projectName, set), [projectName, set])
  const headers = set.data?.headers
  /**
   * Carte già legate, per riga: scrivendo in un campo cambia una riga sola, e le altre tengono
   * la stessa carta (e la griglia non le ridisegna). Si riparte da zero quando cambia ciò che
   * vale per tutte le righe, compresi il numero di righe e di copie del set.
   */
  const boundCache = useMemo(
    () => new WeakMap<string[], BoundRow>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      template,
      templates,
      headers,
      bindCtx,
      projectName,
      set.name,
      sheetSystem.rows,
      sheetSystem.cards
    ]
  )
  const cards = useMemo<BoundCard[]>(() => {
    if (!template || !set.data) return []
    const { headers, rows } = set.data
    // il d4 legge anche le righe vicine: lì ogni riga si rilega sempre
    const cache = dieOf(template) === 'd4' ? new WeakMap<string[], BoundRow>() : boundCache
    return rows.map((row, i) => {
      const hit = cache.get(row)
      if (hit && hit.index === i) return hit.card
      const card = bindRow(headers, row, template, templates, {
        ...bindCtx,
        system: { ...sheetSystem, number: i + 1 }
      })
      cache.set(row, { index: i, card })
      return card
    })
  }, [template, templates, set.data, sheetSystem, bindCtx, boundCache])
  /** Template di ogni carta: quello del set o quello della colonna template */
  const rowTemplates = useMemo(
    () =>
      template && set.data
        ? set.data.rows.map(
            (r, i) =>
              cardTemplate(set.data!.headers, r, template, templates, {
                variables: bindCtx.variables,
                system: { ...sheetSystem, number: i + 1 }
              }).template
          )
        : [],
    [template, templates, set.data, bindCtx.variables, sheetSystem]
  )

  const [onlyChanged, setOnlyChanged] = useState(false)
  /** Righe della ricerca e del confronto: quelle che contano le statistiche */
  const searchedRows = useMemo(() => {
    const rows = set.data ? viewRows(set.data, rowView) : []
    if (!compare || !onlyChanged) return rows
    const marked = new Set(compare.rows)
    return rows.filter((r) => marked.has(r))
  }, [set.data, rowView, compare, onlyChanged])
  // il filtro delle statistiche si toglie quando si cambiano i dati sotto
  const order = useMemo(() => {
    if (!statsFilter) return searchedRows
    const keep = new Set(statsFilter.rows)
    return searchedRows.filter((r) => keep.has(r))
  }, [searchedRows, statsFilter])

  // colonne mostrate: tutte quelle modificabili, tranne le nascoste; i livelli fissi e con
  // formula solo a richiesta
  const allColumns = useMemo(
    () => (set.data ? setColumns(set.data, template, [...new Set(rowTemplates)], copiesCol) : []),
    [set.data, template, rowTemplates, copiesCol]
  )
  const hidden = new Set(set.hiddenColumns ?? [])
  const pinned = new Set(set.pinnedProperties ?? [])
  const columns = allColumns.filter(
    (c) => !hidden.has(c.header) && (!c.computed || set.showComputed)
  )
  const booleans = useMemo(
    () =>
      set.data ? booleanColumns(set.data, template, copiesCol) : new Map<string, boolean | null>(),
    [set.data, template, copiesCol]
  )
  // colonne con l'elenco del livello: in tabella si scelgono da una tendina
  // le varianti del template del set: si scelgono nella colonna template
  const family = useMemo(
    () => (template ? variantFamily(templates, template) : []),
    [template, templates]
  )
  const lists = useMemo(() => {
    if (!template) return undefined
    const out = listColumns(template)
    if (family.length && !templateRule(template))
      out.set(TEMPLATE_COLUMN, {
        type: 'text',
        options: family.map((x) => x.name),
        fallback: template.name
      })
    return out
  }, [template, family])
  // nel generatore: le voci degli elenchi e, per la colonna template, le varianti del template
  // del set e poi gli altri template con le stesse misure
  const generatorChoices = useMemo(() => {
    if (!template) return undefined
    const out = listColumns(template)
    const names = [
      ...new Set([
        ...(family.length ? family.map((x) => x.name) : [template.name]),
        ...templates
          .filter((x) => x.width === template.width && x.height === template.height)
          .map((x) => x.name)
      ])
    ]
    if (names.length > 1)
      out.set(TEMPLATE_COLUMN, { type: 'text', options: names, fallback: template.name })
    return out
  }, [template, family, templates])
  // le miniature delle varianti con i dati della carta scelta
  const variantRow = set.data?.rows[selection[0] ?? -1]
  const variantThumbs = useMemo(
    () =>
      variantRow && set.data
        ? family.map((x) => ({
            name: x.name,
            template: thumbTemplate(
              bindCard(x, rowToCard(set.data!.headers, variantRow), bindCtx).template
            )
          }))
        : [],
    [family, variantRow, set.data, bindCtx]
  )
  // valori dei livelli fissi e con formula, solo quando si mostrano
  const showsComputed = columns.some((c) => c.computed)
  const computedRows = useMemo(
    () =>
      template && set.data && showsComputed
        ? set.data.rows.map((r, i) =>
            computedValues(
              rowTemplates[i] ?? template,
              rowToCard(set.data!.headers, r),
              bindCtx.variables,
              bindCtx.numbers
            )
          )
        : [],
    [template, rowTemplates, set.data, bindCtx, showsComputed]
  )
  const computed = useCallback(
    (row: number): Record<string, string> => computedRows[row] ?? {},
    [computedRows]
  )
  /** Il valore del template che la carta mostra quando la cella è vuota */
  const fallback = useCallback(
    (row: number, column: string): string => {
      const tpl = rowTemplates[row] ?? template
      return tpl ? templateValue(tpl, column) : ''
    },
    [rowTemplates, template]
  )
  // colori della tabella: i valori di ogni campo colorato, su tutte le righe del set
  const colorData = useMemo(() => {
    const out = new Map<string, { keys: ColorKey[]; values: string[] }>()
    if (!set.data || !set.colors) return out
    const rows = set.data.rows.map((_, i) => i)
    for (const c of set.colors.columns) {
      const values = fieldValues(
        set.data,
        c.column,
        rows,
        template,
        templates,
        bindCtx.variables,
        bindCtx.numbers,
        sheetSystem
      ).values
      out.set(c.column, { keys: colorKeys(values, comma), values })
    }
    return out
  }, [set.data, set.colors, template, templates, bindCtx, comma, sheetSystem])
  const colorOf = useCallback(
    (row: number, column: string): string | undefined => {
      const c = set.colors?.columns.find((x) => x.column === column)
      const d = c && colorData.get(column)
      if (!c || !d) return undefined
      const key = keyOf(d.keys, d.values[row] ?? '')
      return key === null ? undefined : keyColor(c, d.keys, key)
    },
    [set.colors, colorData]
  )
  const wholeRow = !!set.colors?.wholeRow && set.colors.columns.length === 1
  /** Valori o fasce di un campo, anche di uno non ancora colorato */
  const keysOf = useCallback(
    (column: string): ColorKey[] => {
      const known = colorData.get(column)
      if (known) return known.keys
      if (!set.data) return []
      const rows = set.data.rows.map((_, i) => i)
      return colorKeys(
        fieldValues(
          set.data,
          column,
          rows,
          template,
          templates,
          bindCtx.variables,
          bindCtx.numbers,
          sheetSystem
        ).values,
        comma
      )
    },
    [colorData, set.data, template, templates, bindCtx, comma, sheetSystem]
  )
  // le parole per i componenti del set: carte, segnalini, facce...
  const words = kindWords(t, template)

  // PagSu e PagGiù passano alla carta precedente o successiva, nell'ordine della vista, anche
  // mentre si scrive nei campi della carta (il campo resta lo stesso)
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'PageDown' && e.key !== 'PageUp') return
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !order.length) return
      const target = e.target instanceof HTMLElement ? e.target : null
      if (target?.closest('[role="dialog"], select, .table-wrap textarea, .table-wrap input'))
        return
      e.preventDefault()
      const at = order.indexOf(selection[0] ?? -1)
      const next =
        at < 0
          ? order[e.key === 'PageDown' ? 0 : order.length - 1]
          : order[Math.max(0, Math.min(order.length - 1, at + (e.key === 'PageDown' ? 1 : -1)))]
      if (next === selection[0] && selection.length === 1) return
      const column = target?.closest('.card-form') ? target.dataset.column : undefined
      if (column) setFocus({ column, seq: Date.now() })
      setSelection([next])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // ⌘A seleziona tutte le carte della vista, Esc torna a una sola; non mentre si scrive
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.defaultPrevented || !order.length) return
      const target = e.target instanceof HTMLElement ? e.target : null
      if (target?.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return
      const all = (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'a'
      if (all) {
        e.preventDefault()
        const first = order.includes(selection[0]) ? selection[0] : order[0]
        setSelection([first, ...order.filter((r) => r !== first)])
      } else if (e.key === 'Escape' && selection.length > 1) {
        e.preventDefault()
        setSelection([selection[0]])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /** I punti aperti per riga della griglia (da 0) */
  const gridPoints = useMemo(
    () => (points?.size ? new Map([...points].map(([row, n]) => [row - 1, n])) : undefined),
    [points]
  )

  if (!set.data) {
    return (
      <section className="content">
        <p className="muted">{t('set.noData')}</p>
      </section>
    )
  }
  const sheet = set.data
  const localization = bindCtx.localization
  const viewActive = rowView.sort !== null || rowView.filter.trim() !== ''
  /** Clic su un'intestazione: crescente, decrescente, poi l'ordine del foglio */
  const sortBy = (column: string): void =>
    setRowView((v) =>
      v.sort !== column
        ? { ...v, sort: column, desc: false }
        : v.desc
          ? { ...v, sort: null, desc: false }
          : { ...v, desc: true }
    )
  const current = selection[0] ?? -1
  const card = cards[current]
  // "Modifica template" apre quello della carta, che può essere diverso da quello del set
  const cardTemplateName = rowTemplates[current]?.name ?? set.template
  const none = current < 0 || current >= sheet.rows.length

  /** Tutte le carte della vista, con quella mostrata per prima */
  const selectAll = (): void =>
    setSelection(none ? order : [current, ...order.filter((r) => r !== current)])

  const addCard = (): void => {
    const at = none ? sheet.rows.length : Math.max(...selection) + 1
    onChange(insertRow(sheet, at))
    setSelection([at])
  }
  const duplicate = (rows = selection): void => {
    onChange(duplicateRows(sheet, rows))
    // ogni copia sta subito sotto la sua riga: le righe prima di lei sono slittate di quante copie
    const sorted = [...new Set(rows)].sort((a, b) => a - b)
    setSelection(sorted.map((row, k) => row + k + 1))
  }
  /** `cut`: tagliando non si chiede conferma, i componenti sono negli appunti */
  const remove = async (cut = false, rows = selection): Promise<void> => {
    if (
      !cut &&
      rows.length > 1 &&
      !(await confirmKey(
        t,
        'set.deleteConfirm',
        { what: words.count(rows.length) },
        { danger: true }
      ))
    )
      return
    onChange(removeRows(sheet, rows))
    setSelection([Math.min(Math.min(...rows), sheet.rows.length - rows.length - 1)])
  }
  const paste = async (rows: CopiedRows, after = selection): Promise<void> => {
    const lost = lostColumns(sheet, rows)
    if (
      lost.length &&
      !(await confirmKey(t, 'set.pasteLost', { columns: lost.join(', ') }, { cancel: false }))
    )
      return
    const at = after.length ? Math.max(...after) + 1 : sheet.rows.length
    const { sheet: next, added } = pasteRows(sheet, rows, at)
    onChange(next)
    setSelection(added)
  }
  const copy = (rows: number[]): void => copyToClipboard(copyRows(sheet, rows))
  const sameSize = template
    ? templates.filter((x) => x.width === template.width && x.height === template.height)
    : []
  /**
   * Menu ⋯ di una carta (anche col tasto destro): agisce sulle carte selezionate se la carta ne fa
   * parte, altrimenti solo su di lei. Il testo dice sempre su quante carte
   */
  const cardMenu = (rows: number[]): MenuItem[] => {
    const many = rows.length > 1
    const what = many ? words.count(rows.length) : t(`kind.${kindOf(template)}.thisOnly`)
    const field = (column: string) => () => setFocus({ column, seq: Date.now() })
    return [
      {
        label: t('cardMenu.duplicate', { what }),
        title: t('tip.duplicateCards'),
        disabled: !!readOnly,
        onClick: () => duplicate(rows)
      },
      { label: t('cardMenu.copy', { what }), onClick: () => copy(rows) },
      {
        label: t('cardMenu.pasteAfter'),
        disabled: !!readOnly || !lastCopied,
        onClick: () => lastCopied && void paste(lastCopied.rows, rows)
      },
      'sep',
      {
        label: t('cardMenu.copies'),
        title: t('cardForm.amountHint'),
        disabled: !!readOnly || many,
        onClick: field(copiesCol)
      },
      {
        label: t('cardMenu.otherTemplate'),
        title: t('cardMenu.otherTemplateHint'),
        disabled: !!readOnly || many || sameSize.length < 2,
        onClick: field(TEMPLATE_COLUMN)
      },
      ...(onPoints && !many
        ? [
            'sep' as const,
            {
              label: t('points.cardMenu'),
              title: t('points.menuHint'),
              onClick: () => onPoints(rows[0] + 1)
            }
          ]
        : []),
      'sep',
      {
        label: t('cardMenu.delete', { what }),
        danger: true,
        disabled: !!readOnly,
        onClick: () => void remove(false, rows)
      }
    ]
  }

  /** Livelli con un campo sotto il puntatore, dal più in alto, con dove stanno sulla carta */
  const fieldsAt = (
    e: React.MouseEvent<HTMLDivElement>,
    allowed: Set<string>
  ): { column: string; layer: Layer; box: Bounds; p: { x: number; y: number } }[] => {
    const hits = layersAt(e)
    const out: { column: string; layer: Layer; box: Bounds; p: { x: number; y: number } }[] = []
    for (const { layer: l, chain, p } of hits) {
      const column = l.source.kind === 'column' ? (l.source.column ?? l.name) : null
      if (column && allowed.has(column) && !out.some((f) => f.column === column))
        out.push({ column, layer: l, box: worldBounds(l, chain), p })
    }
    return out
  }

  /** Livelli della carta sotto il puntatore, dal più in alto; la scala è quella della carta cliccata */
  const layersAt = (
    e: React.MouseEvent<HTMLDivElement>
  ): { layer: Layer; chain: GroupLayer[]; p: { x: number; y: number } }[] => {
    if (!card) return []
    const svg = e.currentTarget.querySelector('svg')
    if (!svg) return []
    const scale = Number(e.currentTarget.dataset.scale) || PREVIEW_SCALE
    const r = svg.getBoundingClientRect()
    const p = { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
    const layers = side === 'front' ? card.template.front : card.template.back
    return hitsAt(layers, p).map((h) => ({ ...h, p }))
  }

  /** Colonna di ciò che si vede: in un'altra lingua quella tradotta, se il foglio la ha */
  const shownColumn = (column: string): string => {
    const translated = localization && `${column}@${localization.language}`
    return translated && sheet.headers.includes(translated) ? translated : column
  }

  /**
   * Clic su un livello della carta in anteprima: si va al campo della sua colonna. Alt+clic
   * nello stesso punto passa al livello sotto, se anche quello ha un campo.
   */
  const pickField = (e: React.MouseEvent<HTMLDivElement>): void => {
    // il secondo clic di un doppio clic apre la modifica sulla carta
    if (e.detail > 1) return
    const found = fieldsAt(e, new Set(columns.filter((c) => !c.computed).map((c) => c.header)))
    if (!found.length) return
    const p = found[0].p
    const last = lastPick.current
    const again =
      e.altKey && last && last.row === current && Math.hypot(last.x - p.x, last.y - p.y) < 1
        ? (found.findIndex((f) => f.column === last.column) + 1) % found.length
        : 0
    lastPick.current = { ...p, row: current, column: found[again].column }
    setFocus({ column: shownColumn(found[again].column), seq: Date.now() })
  }

  /** Doppio clic sulla carta: si modifica il livello lì, sopra l'anteprima */
  const editOnCard = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (none) return
    // un livello fisso o con formula in cima non si modifica qui: si dice da dove viene il valore
    const top = layersAt(e).find((h) => h.layer.type !== 'group')
    if (top && top.layer.source.kind !== 'column') {
      setInline(null)
      setInfo({ layer: top.layer, box: worldBounds(top.layer, top.chain), row: current })
      return
    }
    setInfo(null)
    const found = fieldsAt(
      e,
      new Set(allColumns.filter((c) => !c.computed).map((c) => c.header))
    ).filter((f) => ['text', 'image', 'shape', 'grid'].includes(f.layer.type))
    if (!found.length) return
    // dopo un Alt+clic si modifica il livello scelto, non quello in cima
    const last = lastPick.current
    const hit = (last && found.find((f) => f.column === last.column)) || found[0]
    const column = shownColumn(hit.column)
    const index = sheet.headers.indexOf(column)
    const original = index < 0 ? '' : (sheet.rows[current]?.[index] ?? '')
    // una griglia si cambia come una forma: il valore è il riempimento
    const type = hit.layer.type === 'grid' ? 'shape' : hit.layer.type
    setInline({ column, type, box: hit.box, original, row: current })
  }

  /** La carta selezionata, con clic, doppio clic e modifica sulla carta, alla scala data */
  const cardStage = (scale: number): React.JSX.Element | null =>
    card ? (
      <div
        className="preview-card"
        data-scale={scale}
        title={inline || info ? undefined : t('preview.clickHint')}
        onClick={pickField}
        onDoubleClick={editOnCard}
      >
        <div className="preview-card-inner">
          <CardSvg template={card.template} side={side} scale={scale} />
          {inline && inline.row === current && (
            <InlineEditor
              key={`${inline.row}:${inline.column}`}
              edit={inline}
              scale={scale}
              value={sheet.rows[current]?.[sheet.headers.indexOf(inline.column)] ?? ''}
              fields={sheet.headers.filter((h) => h !== copiesCol && !h.includes('.'))}
              onChange={(v) =>
                onChange(
                  writeCells(sheet, [inline.row], inline.column, v),
                  `cell:${inline.row}:${inline.column}`
                )
              }
              onClose={() => setInline(null)}
            />
          )}
          {info && info.row === current && (
            <ValueInfo
              layer={info.layer}
              box={info.box}
              scale={scale}
              onEditTemplate={() => onEditTemplate(cardTemplateName, current)}
              onClose={() => setInfo(null)}
            />
          )}
        </div>
      </div>
    ) : null

  // il modulo sta accanto all'anteprima, o nella finestra della carta grande
  const cardForm = !none && (
    <CardForm
      key={selection.join(',')}
      sheet={sheet}
      row={current}
      rows={selection}
      template={rowTemplates[current] ?? template}
      setTemplate={set.template}
      variants={variantThumbs}
      templateChoices={
        // con il livello Valore «template» la variante la sceglie la formula, non la carta
        template && !templateRule(template)
          ? templates
              .filter((x) => x.width === template.width && x.height === template.height)
              .map((x) => x.name)
          : []
      }
      columns={columns}
      booleans={booleans}
      computed={computed}
      focus={focus}
      details={details}
      pinned={pinned}
      onTogglePin={(h) =>
        onChangeColumns({
          pinnedProperties: pinned.has(h) ? [...pinned].filter((x) => x !== h) : [...pinned, h]
        })
      }
      onToggleDetails={(h) =>
        setDetails((d) => {
          const next = new Set(d)
          if (next.has(h)) next.delete(h)
          else next.add(h)
          return next
        })
      }
      onChange={onChange}
      onWrite={big ? undefined : setWriting}
      writing={writing}
      onShowRow={(r) => select([r])}
      onAddFlowPages={(field, start, n) => {
        const added = addFlowPages(sheet, field, start, n)
        onChange(added.sheet)
        setSelection([added.at])
      }}
    />
  )

  // il pannello di scrittura sta sotto la griglia o la tabella, che restano visibili sopra
  const writingIndex = writing ? sheet.headers.indexOf(writing) : -1
  const writingFields = [
    ...new Set([
      ...sheet.headers.filter((h) => h !== copiesCol && !h.includes('.')),
      ...(template
        ? walkLayers([...template.front, ...template.back])
            .filter((l) => l.type !== 'group')
            .map((l) => l.name)
        : [])
    ])
  ]
  const writingValues = selection.map((r) => sheet.rows[r]?.[writingIndex] ?? '')
  // il campo di un testo del documento (TextLayer.blocks) si scrive come un documento semplice
  const writingDoc =
    writing && card
      ? walkLayers([...card.template.front, ...card.template.back]).find(
          (l): l is TextLayer =>
            l.type === 'text' && !!l.blocks && l.name === splitLanguage(writing).base
        )
      : undefined
  const writingPanel =
    writing && !none && !big && writingDoc ? (
      <Suspense fallback={null}>
        <LayerDocumentDialog
          layer={writingDoc}
          pages={
            card?.template.kind === 'page' && set.data
              ? {
                  // scrivendo una colonna tradotta (text@en) l'indice e i rimandi sono in quella lingua
                  entries: pageEntries(
                    set.data,
                    card.template,
                    splitLanguage(writing).language ?? undefined
                  ),
                  page: current + 1
                }
              : undefined
          }
          title={t('write.cardTitle', { card: `${words.title} ${current + 1}`, field: writing })}
          text={writingValues[0] ?? ''}
          onChange={(v) =>
            onChange(
              writeCells(sheet, selection, writing, v),
              `cell:${selection.join(',')}:${writing}`
            )
          }
          onClose={closeWriting}
        />
      </Suspense>
    ) : writing && !none && !big ? (
      <WritingPanel
        title={t('write.cardTitle', { card: `${words.title} ${current + 1}`, field: writing })}
        value={new Set(writingValues).size === 1 ? writingValues[0] : null}
        fields={writingFields}
        language={splitLanguage(writing).language ?? undefined}
        onChange={(v) =>
          onChange(
            writeCells(sheet, selection, writing, v),
            `cell:${selection.join(',')}:${writing}`
          )
        }
        onClose={closeWriting}
      />
    ) : null

  // la scala si adatta al pannello: una plancia larga si riduce invece di uscire dai lati,
  // una striscia alta non supera una parte dell'altezza della finestra
  const previewScale = card
    ? Math.min(
        PREVIEW_SCALE,
        Math.max(0.5, (previewWidth - PREVIEW_SIDE_ROOM) / card.template.width),
        Math.max(PREVIEW_SCALE * 88, windowHeight * 0.6) / card.template.height
      )
    : PREVIEW_SCALE

  const preview = (
    <aside className="preview" data-side={previewSide} style={{ width: previewWidth }}>
      <div className="preview-header">
        <h2>
          {t('preview.title')}
          <PanelSideButton side={previewSide} onToggle={togglePreviewSide} />
        </h2>
        {!frontOnly && (
          <Segmented<Side>
            value={side}
            options={[
              ['front', t('preview.front'), t('tip.front')],
              ['back', t('preview.back'), t('tip.back')]
            ]}
            onChange={setSide}
          />
        )}
      </div>
      {!template ? (
        <p className="muted">{t('preview.noTemplate', { name: set.template })}</p>
      ) : card ? (
        <>
          {big ? (
            <div className="preview-card preview-card-away">
              <button onClick={() => setBig(false)}>{t('preview.closeBig')}</button>
            </div>
          ) : (
            cardStage(previewScale)
          )}
          <div className="preview-buttons">
            <button
              className="preview-edit"
              title={t('tip.editTemplate', { name: cardTemplateName })}
              onClick={() => onEditTemplate(cardTemplateName, current)}
            >
              <TemplateIcon /> {t('preview.editTemplate')}
            </button>
            {!big && (
              <button className="preview-edit" onClick={() => setBig(true)}>
                ⤢ {t('preview.openBig')}
              </button>
            )}
          </div>
          {card.problems.length > 0 && (
            <div className="problems">
              <h3>{t('preview.problems')}</h3>
              <ul>
                {card.problems.map((p, i) => (
                  <li key={i}>{t(p)}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <p className="muted">
          {sheet.rows.length ? t('preview.selectRow') : t('preview.emptySet')}
        </p>
      )}
      {!big && cardForm}
    </aside>
  )

  // La finestra per scrivere il testo di una pagina copre tutto: finché è aperta le pagine e
  // l'anteprima dietro non si vedono, e non si reimpaginano a ogni cambio del testo. Restano
  // montate (selezione, stato e dati sono quelli) e tornano aggiornate quando la finestra si chiude.
  const behind = writingPanel && writingDoc ? 'hidden' : 'visible'
  const behindPreview = <Activity mode={behind}>{preview}</Activity>

  return (
    <CopiesColumnContext.Provider value={copiesCol}>
      <KeepScroll behind={behind} />
      {previewSide === 'left' && !narrow && (
        <>
          {behindPreview}
          <Resizer
            width={previewWidth}
            onChange={setPreviewWidth}
            edge="left"
            min={240}
            max={640}
          />
        </>
      )}
      <section className="content" ref={contentRef}>
        {/* una riga sola: aggiungere, cercare, la vista; il resto del componente sta in «Altro ▾» e le
            azioni sulla singola carta nel suo menu ⋯ (o col tasto destro) */}
        <div className="set-header">
          {/* + Carta e, nel ▾, gli altri modi di creare componenti */}
          <span className="split-button">
            <button
              data-path="add-card"
              onClick={addCard}
              title={t('tip.addCard', {
                keys: platformKeys(addComponentKey(window.api.isWeb), isMacPlatform(), lang)
              })}
            >
              {words.add}
            </button>
            <Menu
              label="▾"
              title={t('tip.createMore')}
              items={[
                {
                  label: t('set.generate'),
                  title: t('tip.generateCards'),
                  onClick: () => setGenerating(true)
                },
                {
                  label: t('set.split'),
                  title: t('tip.split'),
                  disabled: !template,
                  onClick: () => setSplitting(true)
                }
              ]}
            />
          </span>
          <span className="row-search">
            <input
              type="search"
              className="row-filter"
              placeholder={t('set.search', { what: words.many })}
              title={t('tip.filterRows')}
              value={rowView.filter}
              onChange={(e) => setRowView((v) => ({ ...v, filter: e.target.value }))}
            />
            <MorePanel
              className="row-search-tool"
              buttonClassName="row-search-button"
              label={<FilterIcon />}
              title={t('tip.filterColumn')}
              on={rowView.filterColumn !== null}
            >
              <div className="set-more-group">
                <span className="set-more-label">{t('set.searchIn')}</span>
                <select
                  className="row-filter-column"
                  title={t('tip.filterColumn')}
                  value={rowView.filterColumn ?? ''}
                  onChange={(e) =>
                    setRowView((v) => ({ ...v, filterColumn: e.target.value || null }))
                  }
                >
                  <option value="">{t('set.filterAll')}</option>
                  {sheet.headers
                    .filter((h) => h && !h.includes('.'))
                    .map((h) => (
                      <option key={h} value={h}>
                        {h === copiesCol ? t('cardForm.amount') : h}
                      </option>
                    ))}
                </select>
              </div>
            </MorePanel>
            {/* in tabella si ordina dai titoli delle colonne */}
            {(view === 'grid' || rowView.sort !== null) && (
              <MorePanel
                className="row-search-tool"
                buttonClassName="row-search-button"
                label={<SortIcon />}
                title={t('tip.sortColumn')}
                on={rowView.sort !== null}
              >
                <div className="set-more-group">
                  <span className="set-more-label">{t('set.sortLabel')}</span>
                  {view === 'grid' && (
                    <select
                      title={t('tip.sortColumn')}
                      value={rowView.sort ?? ''}
                      onChange={(e) =>
                        setRowView((v) => ({ ...v, sort: e.target.value || null, desc: false }))
                      }
                    >
                      <option value="">{t('set.sortNone')}</option>
                      {sheet.headers
                        .filter((h) => h && !h.includes('.'))
                        .map((h) => (
                          <option key={h} value={h}>
                            {t('set.sortBy', {
                              column: h === copiesCol ? t('cardForm.amount') : h
                            })}
                          </option>
                        ))}
                    </select>
                  )}
                  {rowView.sort !== null && (
                    <>
                      {view === 'grid' && (
                        <button
                          title={t('tip.sortDirection')}
                          onClick={() => setRowView((v) => ({ ...v, desc: !v.desc }))}
                        >
                          {rowView.desc ? '↓' : '↑'}
                        </button>
                      )}
                      <button
                        title={t('tip.applyOrder')}
                        onClick={() => {
                          onChange(applyOrder(sheet, rowView))
                          setRowView((v) => ({ ...v, sort: null, desc: false }))
                        }}
                      >
                        {t('set.applyOrder')}
                      </button>
                    </>
                  )}
                </div>
              </MorePanel>
            )}
          </span>
          {viewActive && (
            <button title={t('tip.clearView')} onClick={() => setRowView(NO_VIEW)}>
              {t('set.clearView')}
            </button>
          )}
          {readOnly && (
            <span className="readonly-badge" title={t('data.readOnlyHint')}>
              {t('data.readOnlyBadge')}
            </span>
          )}
          {!readOnly && <AddShortcut add={addCard} />}
          {view === 'grid' && (
            <GridShortcuts
              selected={!none}
              readOnly={!!readOnly}
              remove={remove}
              duplicate={duplicate}
              copy={() => copyRows(sheet, selection)}
              paste={paste}
            />
          )}
          {/* nella tabella non c'è il menu ⋯ della carta: duplica ed elimina restano qui */}
          {view === 'table' && (
            <span className="action-group">
              <button disabled={none} onClick={() => duplicate()} title={t('tip.duplicateCards')}>
                {t('set.duplicate')}
              </button>
              <button
                className="danger"
                disabled={none}
                onClick={() => void remove()}
                title={t('tip.deleteCards')}
              >
                {t('set.delete')}
              </button>
            </span>
          )}
          {random && (
            <span className="action-group seed-group">
              <button
                disabled={readOnly}
                title={t('tip.regenerate')}
                onClick={() => onChangeRandom(randomSeed())}
              >
                🎲 {t('set.regenerate')}
              </button>
              <SeedField
                key={set.seed ?? ''}
                seed={set.seed}
                disabled={readOnly}
                onChange={(seed) => onChangeRandom(seed)}
              />
            </span>
          )}
          <MorePanel label={`${t('set.more')} ▾`} title={t('tip.setMore')} closeOnAction>
            <div className="set-more-group">
              <span className="set-more-label">{t('set.moreFields')}</span>
              <button
                data-path="add-field"
                onClick={() => setAddingColumn(true)}
                title={t('tip.addColumn')}
              >
                {t('set.addColumn')}
              </button>
              <ColumnsMenu
                columns={allColumns}
                hidden={hidden}
                showComputed={!!set.showComputed}
                onChange={onChangeColumns}
                onReset={() => {
                  onChangeColumns({
                    hiddenColumns: defaultHiddenColumns(
                      allColumns,
                      template,
                      [...new Set(rowTemplates)],
                      copiesCol
                    ),
                    showComputed: false
                  })
                  setDetails(new Set())
                }}
              />
            </div>
            <div className="set-more-group">
              <span className="set-more-label">{t('set.moreChecks')}</span>
              <button
                className={showStats ? 'active' : undefined}
                aria-pressed={showStats}
                title={t('tip.stats')}
                onClick={() => setShowStats(!showStats)}
              >
                {t('set.stats')}
              </button>
              {[
                { label: t('set.compare'), title: t('tip.compare'), onClick: onCompare },
                {
                  label: t('set.textCheck'),
                  title: t('tip.textCheck'),
                  disabled: !template,
                  onClick: () => setCheckingText(true)
                },
                {
                  label: t('set.vision'),
                  title: t('tip.vision'),
                  disabled: !template,
                  onClick: () => setVision(vision ?? 'deutan')
                }
              ].map((c) => (
                <button key={c.label} title={c.title} disabled={c.disabled} onClick={c.onClick}>
                  {c.label}
                </button>
              ))}
              {view === 'table' && (
                <ColorsMenu
                  columns={allColumns}
                  colors={set.colors}
                  keysOf={keysOf}
                  onChange={(colors) => onChangeColumns({ colors })}
                  open={colorsOpen}
                  onOpen={setColorsOpen}
                  focus={colorsFocus}
                />
              )}
            </div>
            <div className="set-more-group">
              <label className="set-more-label" title={t('tip.setTemplate')}>
                {t('set.moreTemplate')}
              </label>
              <select
                value={set.template}
                title={t('tip.setTemplate')}
                onChange={(e) => onChangeTemplate(e.target.value)}
              >
                {/* un template mancante resta nell'elenco, così si vede quale manca */}
                {!template && <option value={set.template}>{set.template}</option>}
                {templates.map((x) => (
                  <option key={x.name} value={x.name}>
                    {x.name}
                  </option>
                ))}
              </select>
            </div>
          </MorePanel>
          <span className="spacer" />
          {view === 'grid' && (
            <input
              type="range"
              className="thumb-size"
              min={THUMB_MIN}
              max={THUMB_MAX}
              step={0.1}
              value={thumb}
              title={t('set.thumbSize')}
              onChange={(e) => setThumb(Number(e.target.value))}
            />
          )}
          <Segmented<View>
            value={view}
            options={[
              ['grid', t('set.grid'), t('tip.gridView')],
              ['table', t('set.table'), t('tip.tableView')]
            ]}
            onChange={setView}
          />
          {sheet.rows.length > 0 && (
            <HelpTip text={view === 'grid' && template ? t('set.gridHint') : t('set.editHint')} />
          )}
        </div>

        {compare && (
          <div className="compare-bar set-hint">
            <span className="compare-dot" />
            <span>{t('compare.result', { n: compare.rows.length, since: compare.label })}</span>
            <label className="check">
              <input
                type="checkbox"
                checked={onlyChanged}
                onChange={(e) => setOnlyChanged(e.target.checked)}
              />
              {t('compare.onlyChanged')}
            </label>
            <button onClick={onEndCompare}>{t('compare.end')}</button>
          </div>
        )}
        {vision && template && (
          <div className="vision-bar set-hint">
            <VisionFilters />
            <span>{t('vision.label')}</span>
            <Segmented<Vision>
              value={vision}
              options={VISIONS.map((v) => [v, t(`vision.${v}`), t(`vision.${v}.tip`)])}
              onChange={setVision}
            />
            <button onClick={() => setVision(null)}>{t('vision.end')}</button>
          </div>
        )}
        {statsFilter && (
          <div className="stats-filter-bar set-hint">
            <span>
              {t('stats.filtered', { label: statsFilter.label })} ({order.length}/
              {sheet.rows.length})
            </span>
            <button onClick={() => setStatsFilter(null)}>{t('stats.clearFilter')}</button>
          </div>
        )}
        {set.colors && (view === 'table' || !template) && (
          <div className="colors-legend">
            {set.colors.columns.flatMap((c) => {
              const keys = colorData.get(c.column)?.keys ?? []
              return keys.map((k) => (
                <button
                  key={`${c.column}|${k.key}`}
                  className="colors-pill"
                  title={t('colors.legendHint')}
                  onClick={() => {
                    setColorsFocus(c.column)
                    setColorsOpen(true)
                  }}
                >
                  <span className="colors-dot" style={{ background: keyColor(c, keys, k.key) }} />
                  {set.colors!.columns.length > 1 ? `${c.column} ${k.label}` : k.label}
                </button>
              ))
            })}
          </div>
        )}
        {selection.length > 1 ? (
          <div className="selection-bar set-hint">
            <strong title={t('set.selectedHint')}>
              {t('set.selected', { what: words.count(selection.length) })}
            </strong>
            {selection.length < order.length && (
              <button title={t('tip.selectAll')} onClick={selectAll}>
                {t('set.selectAll')}
              </button>
            )}
            <button title={t('tip.selectNone')} onClick={() => setSelection([current])}>
              {t('set.selectNone')}
            </button>
          </div>
        ) : viewActive ? (
          <p className="muted small set-hint">
            {t('set.viewHint', { shown: order.length, total: sheet.rows.length })}
          </p>
        ) : null}
        {sheet.rows.length === 0 && (
          <div className="set-empty">
            <p className="set-empty-title">{t('set.emptyTitle')}</p>
            <p className="muted">{t('set.emptyText')}</p>
            {!readOnly && (
              <button className="primary big" onClick={addCard}>
                {t('set.addFirst')}
              </button>
            )}
          </div>
        )}
        <Activity mode={behind}>
          {sheet.rows.length === 0 ? null : view === 'table' || !template ? (
            <DataTable
              sheet={sheet}
              columns={columns}
              booleans={booleans}
              lists={lists}
              computed={computed}
              selected={selection}
              onSelect={select}
              onChange={onChange}
              rows={order}
              sort={{ column: rowView.sort, desc: rowView.desc }}
              onSort={sortBy}
              addLabel={words.add}
              fallback={fallback}
              cellColor={set.colors && !wholeRow ? colorOf : undefined}
              rowColor={wholeRow ? (row) => colorOf(row, set.colors!.columns[0].column) : undefined}
            />
          ) : (
            <CardGrid
              cards={cards}
              side={side}
              selected={current}
              selection={selection}
              onSelect={(i, e) => {
                // come nella tabella: Maiuscolo seleziona un intervallo, ⌘ aggiunge o toglie
                if (e.shiftKey && selection.length) {
                  const pa = order.indexOf(current)
                  const pb = order.indexOf(i)
                  const [a, b] = pa < pb ? [pa, pb] : [pb, pa]
                  setSelection([
                    current,
                    ...order.slice(Math.max(0, a), b + 1).filter((r) => r !== current)
                  ])
                } else if (e.metaKey || e.ctrlKey) {
                  const next = selection.includes(i)
                    ? selection.filter((r) => r !== i)
                    : [...selection, i]
                  setSelection(next.length ? next : [i])
                } else select([i])
              }}
              onSelectArea={setSelection}
              onMenu={(i, e) => {
                const rows = selection.includes(i) ? selection : [i]
                if (!selection.includes(i)) setSelection([i])
                cardContext.open(e, cardMenu(rows))
              }}
              onMove={
                viewActive
                  ? undefined
                  : (rows, before) => {
                      const moved = moveRows(sheet, rows, before)
                      if (moved.sheet === sheet) return
                      onChange(moved.sheet)
                      // la carta trascinata resta quella mostrata accanto
                      const first = moved.rows[rows.indexOf(current)] ?? moved.rows[0]
                      setSelection([first, ...moved.rows.filter((r) => r !== first)])
                    }
              }
              scale={thumb}
              order={order}
              marked={compare ? new Set(compare.rows) : undefined}
              points={gridPoints}
            />
          )}
        </Activity>
        {writingPanel && <div className="set-write">{writingPanel}</div>}
        {cardContext.node}
      </section>
      {showStats && (
        <Suspense fallback={null}>
          <StatsPanel
            set={set}
            project={projectName}
            sheet={sheet}
            sets={sets}
            rows={searchedRows}
            searched={rowView.filter.trim() !== '' || (!!compare && onlyChanged)}
            columns={allColumns}
            template={template}
            templates={templates}
            variables={bindCtx.variables}
            numbers={bindCtx.numbers}
            cards={cards}
            bindOther={(other, row) => {
              const tpl = templates.find((x) => x.name === other.template)
              if (!tpl || !other.data) return null
              return bindRow(other.data.headers, other.data.rows[row] ?? [], tpl, templates, {
                ...bindCtx,
                system: { ...systemOfSet(projectName, other), number: row + 1 }
              })
            }}
            isDie={kindOf(template) === 'die'}
            filter={statsFilter}
            onFilter={setStatsFilter}
            onShowCard={(row) => setSelection([row])}
            onClose={() => setShowStats(false)}
          />
        </Suspense>
      )}
      {narrow && cardSheet && (
        <div className="card-sheet" role="dialog" aria-label={t('preview.title')}>
          <button
            className="card-sheet-close"
            aria-label={t('dialog.close')}
            onClick={() => setCardSheet(false)}
          >
            ×
          </button>
          {behindPreview}
        </div>
      )}
      {previewSide === 'right' && !narrow && (
        <>
          <Resizer
            width={previewWidth}
            onChange={setPreviewWidth}
            edge="right"
            min={240}
            max={640}
          />
          {behindPreview}
        </>
      )}
      {big && card && (
        <Dialog
          title={t('preview.bigTitle', { what: words.title, n: current + 1 })}
          onClose={() => setBig(false)}
        >
          <div className="big-preview">
            <div className="big-preview-bar">
              <button
                disabled={order.indexOf(current) <= 0}
                title={t('preview.prevCard')}
                onClick={() => setSelection([order[order.indexOf(current) - 1]])}
              >
                ←
              </button>
              {!frontOnly && (
                <Segmented<Side>
                  value={side}
                  options={[
                    ['front', t('preview.front'), t('tip.front')],
                    ['back', t('preview.back'), t('tip.back')]
                  ]}
                  onChange={setSide}
                />
              )}
              <button
                disabled={order.indexOf(current) >= order.length - 1}
                title={t('preview.nextCard')}
                onClick={() => setSelection([order[order.indexOf(current) + 1]])}
              >
                →
              </button>
            </div>
            <div className="big-preview-body">
              <div className="big-preview-card">
                {cardStage(
                  Math.min(
                    (window.innerHeight - 200) / card.template.height,
                    (window.innerWidth - 560) / card.template.width
                  )
                )}
                <p className="muted small">{t('preview.clickHint')}</p>
              </div>
              <div className="big-preview-form">{cardForm}</div>
            </div>
          </div>
        </Dialog>
      )}
      {checkingText && (
        <LegibilityDialog
          cards={cards}
          row={selection[0]}
          onPick={(row) => {
            setSelection([row])
            setCheckingText(false)
          }}
          onClose={() => setCheckingText(false)}
        />
      )}
      {splitting && template && (
        <SplitImageDialog
          sheet={sheet}
          template={template}
          onApply={(s) => {
            onChange(s)
            setSplitting(false)
          }}
          onClose={() => setSplitting(false)}
        />
      )}
      {generating && (
        <Suspense fallback={null}>
          <GenerateDialog
            sheet={sheet}
            template={template}
            choices={generatorChoices}
            seed={set.seed}
            generator={set.generator}
            generations={set.generations}
            onApply={(s, changes) => {
              if (changes)
                onChangeRandom(changes.seed, {
                  sheet: s,
                  generator: changes.generator,
                  generations: changes.generations
                })
              else onChange(s)
              setGenerating(false)
            }}
            onDeleteGeneration={(generations) => onChangeColumns({ generations })}
            onClose={() => setGenerating(false)}
          />
        </Suspense>
      )}
      {addingColumn && (
        <AddColumnDialog
          sheet={sheet}
          template={template}
          onAdd={(h) => {
            onChange(addColumn(sheet, h))
            setAddingColumn(false)
          }}
          onClose={() => setAddingColumn(false)}
        />
      )}
    </CopiesColumnContext.Provider>
  )
}

const PREVIEW_SCALE = 4.4

/** Pixel del pannello anteprima non usati dalla carta: margini, bordo, barra di scorrimento e ombra */
const PREVIEW_SIDE_ROOM = 60

/** Altezza della finestra, aggiornata quando cambia */
function useWindowHeight(): number {
  const [h, setH] = useState(() => window.innerHeight)
  useEffect(() => {
    const on = (): void => setH(window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return h
}

/**
 * Livelli sotto il punto, dal più in alto, entrando nei gruppi con i figli dove sono disegnati,
 * ognuno con i gruppi che lo contengono. I livelli che sulla carta non mostrano nulla (testo
 * vuoto, immagine senza file, opacità zero) non coprono quelli sotto.
 */
function hitsAt(
  layers: Layer[],
  p: { x: number; y: number },
  chain: GroupLayer[] = []
): { layer: Layer; chain: GroupLayer[] }[] {
  const out: { layer: Layer; chain: GroupLayer[] }[] = []
  for (const l of layers) {
    if (!hitTest(l, p) || l.opacity <= 0) continue
    if (l.type === 'group') {
      const g = arrangeGroup(l)
      out.push(...hitsAt(g.children, toContent(l, p), [...chain, g]), { layer: l, chain })
    } else if (!isBlank(l)) out.push({ layer: l, chain })
  }
  return out
}

function isBlank(l: Layer): boolean {
  if (l.type === 'text') return !l.text.trim()
  if (l.type === 'image') return !l.src.trim()
  if (l.type === 'shape') return !l.fill && !l.stroke
  if (l.type === 'grid') return !l.fill && !l.stroke && !l.background && !l.border
  return false
}

const THUMB_MIN = 1.2

const THUMB_MAX = 8

function clampThumb(v: number): number {
  return Math.min(THUMB_MAX, Math.max(THUMB_MIN, v))
}

/** Il seme del set: si applica uscendo dal campo o con Invio */
function SeedField({
  seed,
  disabled,
  onChange
}: {
  seed: number | undefined
  disabled: boolean
  onChange(seed: number): void
}): React.JSX.Element {
  const { t } = useI18n()
  // la finestra rimonta il campo quando il seme cambia altrove (key)
  const [text, setText] = useState(seed === undefined ? '' : String(seed))
  const commit = (): void => {
    const n = Math.round(Number(text))
    if (text.trim() && Number.isFinite(n) && n >= 0 && n !== seed) onChange(n)
    else setText(seed === undefined ? '' : String(seed))
  }
  return (
    <label className="seed-field" title={t('tip.seed')}>
      {t('set.seed')}
      <input
        type="number"
        min={0}
        step={1}
        disabled={disabled}
        placeholder={t('set.seedDefault')}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
        }}
      />
    </label>
  )
}
