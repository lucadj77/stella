import { PICTURES_AUTO, contentsBlock } from '../../../shared/model/boxContents'
import {
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { uniqueSvgIds } from '../render/staticIds'
import { useScreenVideos } from '../videoScreen'
import {
  isValidNoteName,
  type LoadedSet,
  type ProjectFile,
  type ProjectFont
} from '../../../shared/project'
import { projectLanguages } from '../../../shared/model/language'
import type { Template } from '../../../shared/model/template'
import {
  spaceBlock,
  type SpaceHeight,
  DOC_PAGES,
  DOCUMENTS_DIR,
  documentBoxes,
  documentLocalization,
  documentProblems,
  documentText,
  documentSettings,
  figureAlign,
  figureWrap,
  isCardSource,
  parseDocument,
  withDocumentSettings,
  type Anatomy,
  type DocLayerBox,
  type DocSettings
} from '../../../shared/model/document'
import { useI18n } from '../i18n/context'
import {
  AssetsContext,
  LocalizationContext,
  PageIndexContext,
  SaveStyleContext,
  StylesContext,
  VariablesContext
} from '../render/assets'
import DocumentPreview, { DOC_UNIT } from '../render/DocumentPreview'
import { docFontFamily } from '../render/docFont'
import DocumentSettingsPanel from './DocumentSettingsPanel'
import type {
  BookletInfo,
  DocExportKind,
  DocExportOptions,
  DocExportResult
} from './DocumentExportDialog'
import { docFileName } from '../../../shared/booklet'
import { pdfHasFades } from '../../../shared/pdfFades'
import { printHtml } from '../export/printHtml'
import DesktopOnlyDialog from '../export/DesktopOnlyDialog'
import InsertCardDialog from './InsertCardDialog'
import PhoneOnlyDialog from './PhoneOnlyDialog'
import { useWidthClass } from '../shell/useWidthClass'
import TableDialog, { type TableValue } from './TableDialog'
import type { Setup } from '../../../shared/model/setup'
import MarkupTextarea, { type TextMark } from './MarkupTextarea'
import DocumentToolbar from './DocumentToolbar'
import ImageDialog, { type DocImageValue } from './ImageDialog'
import BoxDialog from './BoxDialog'
import { boxStartLine, unwrapBox, wrapInBox, type DocBox } from '../../../shared/model/docBox'
import DocumentProperties from './DocumentProperties'
import { headingAt, setHeading, toggleLines, toggleWrap } from '../../../shared/model/docEdit'
import {
  documentItems,
  duplicateItem,
  insertAt,
  itemAt,
  moveItem,
  moveItemBy,
  removeItem,
  setBlockWidth,
  setFenceOption,
  setFigureLayout,
  setFigureOptions,
  type DocItem
} from '../../../shared/model/docBlocks'
import {
  editParts,
  finishPart,
  isTextItem,
  neighborPart,
  removeAndBack,
  splitPart,
  type PageEditing
} from '../../../shared/model/docInlineEdit'
import PageOverlay, { type PageSelection } from './PageOverlay'
import PageToolbar, { InsertMenu } from './PageToolbar'
import type { InsertKind, TextKind } from './pageInsert'
import PageTextEditor, { type EditCaret, type EditEnd, type EditorApi } from './PageTextEditor'
import FormatDialog from './FormatDialog'
import { MarkupInline } from '../render/MarkupText'
import type { PageEdit } from '../render/DocumentPreview'
import Menu, { type MenuEntry } from './Menu'
import IndexDialog from './IndexDialog'
import ContentsDialog from './ContentsDialog'
import type { ContentsOptions } from '../../../shared/model/boxContents'
import SpaceDialog from './SpaceDialog'
import { indexBlock, resolvePageRefs, type IndexOptions } from '../../../shared/model/pageIndex'
import { runEdit } from './editRun'
import FindBar from './FindBar'
import Resizer from './Resizer'
import { usePanelWidth } from './usePanelWidth'
import { useCodeTyping } from './codeTyping'
import { parseAttrs, plainText, serializeAttrs, type Attrs } from '../../../shared/model/markup'
import { messageFromError, type Message } from '../../../shared/messages'
import { textTop } from './textareaScroll'

// finestre ed esportazioni usate di rado: si caricano la prima volta che servono
const DocumentExportDialog = lazy(() => import('./DocumentExportDialog'))
const SetupDialog = lazy(() => import('./SetupDialog'))

/** Lo spazio del testo di una pagina, in mm */
function textArea(s: DocSettings): [number, number] {
  const [w, h] = DOC_PAGES[s.page]
  return [w - 2 * s.margin, h - 2 * s.margin]
}

/** I passi dello zoom dell'anteprima, in percento */
const ZOOM_STEPS = [25, 33, 50, 67, 75, 90, 100, 110, 125, 150, 175, 200, 250, 300, 400]

/** Il passo di zoom dopo (o prima di) quello di ora; agli estremi resta dov'è */
function zoomStep(zoom: number, dir: 1 | -1): number {
  const now = Math.round(zoom * 100)
  const next =
    dir > 0 ? ZOOM_STEPS.find((z) => z > now) : [...ZOOM_STEPS].reverse().find((z) => z < now)
  return next ?? now
}

// Un documento del progetto (docs/<nome>.md: regolamento, sell sheet, appendice): a sinistra il
// testo in Markdown con il markup di Stella, a destra l'anteprima sempre visibile, con le carte
// disegnate dal progetto. Si salva da solo mentre si scrive, come le note.

interface Props {
  name: string
  text: string
  /** Nomi degli altri documenti, per non rinominarlo come uno di loro */
  others: string[]
  project: string
  /** Lingue del progetto e nomi tradotti, per la lingua del documento */
  file: Pick<ProjectFile, 'languages' | 'names' | 'author' | 'version'>
  sets: LoadedSet[]
  templates: Template[]
  fonts: ProjectFont[]
  onChange(text: string): void
  onRename(name: string): void
  onDelete(): void
  onDuplicate(): void
  /** Menu ▾ accanto al nome: gli altri documenti e le note, per passare dall'uno all'altro */
  switcher?: MenuEntry[]
  /** Apre il pannello «Stili e variabili» */
  onStyles?(): void
  /** Cresce quando si sceglie Esporta ▾ › Questo documento…: apre la finestra di esportazione */
  exportRequest?: number
  /**
   * Il testo di un livello con i blocchi del documento (TextLayer.blocks), non un file: la pagina
   * è il riquadro del livello e nella barra ci sono solo il titolo, il codice, l'indice e Fine
   */
  layer?: LayerDocument
}

/** Il testo del documento di un livello che si scrive con DocumentView */
export interface LayerDocument {
  title: string
  box: DocLayerBox
  onClose(): void
}

/**
 * L'immagine scritta come ![testo](sorgente) dove sta il cursore, sola sulla sua riga o in mezzo
 * al testo (`inline`)
 */
function imageAt(
  text: string,
  at: number
): { alt: string; src: string; from: number; to: number; inline: boolean } | undefined {
  const figure = parseDocument(text)
    .flatMap((b) => (b.kind === 'figure' ? b.images : []))
    .find((i) => i.from <= at && at <= i.to)
  if (figure) return { ...figure, inline: false }
  // le immagini in mezzo al testo: si cerca nella riga del cursore
  const start = text.lastIndexOf('\n', at - 1) + 1
  const end = text.indexOf('\n', at)
  const line = text.slice(start, end < 0 ? text.length : end)
  for (const m of line.matchAll(/!\[([^\]]*)\]\(([^)]*)\)/g)) {
    const from = start + (m.index ?? 0)
    const to = from + m[0].length
    if (from <= at && at <= to) return { alt: m[1], src: m[2].trim(), from, to, inline: true }
  }
  return undefined
}

export default function DocumentView({
  name,
  text,
  others,
  project,
  file,
  sets,
  templates,
  fonts,
  onChange,
  onRename,
  switcher,
  onStyles,
  onDelete,
  onDuplicate,
  exportRequest = 0,
  layer
}: Props): React.JSX.Element {
  const { t } = useI18n()
  useScreenVideos('document')
  const assets = useContext(AssetsContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const [draftName, setDraftName] = useState(name)
  const [inserting, setInserting] = useState(false)
  const narrow = useWidthClass() === 'narrow'
  /** Anatomia aperta: nuova, o quella del testo tra from e to */
  const [anatomyEdit, setAnatomyEdit] = useState<{
    value?: Anatomy
    from?: number
    to?: number
  } | null>(null)
  /** Schema del tavolo aperto: nuovo, o quello del testo tra from e to */
  const [setupEdit, setSetupEdit] = useState<{ value?: Setup; from?: number; to?: number } | null>(
    null
  )
  /** Immagine degli asset aperta: nuova, o quella del testo tra from e to */
  const [imageEdit, setImageEdit] = useState<{
    value?: DocImageValue
    from?: number
    to?: number
    /** L'immagine scritta sta in mezzo al testo */
    inline?: boolean
  } | null>(null)
  /** Componente di una riga di immagini da cambiare (dalla pagina) */
  const [cardEdit, setCardEdit] = useState<{
    alt: string
    src: string
    from: number
    to: number
  } | null>(null)
  const [pageOpen, setPageOpen] = useState(false)
  /** Le occorrenze della ricerca, colorate nel testo */
  const [findMarks, setFindMarks] = useState<TextMark[]>([])
  /** Barra di ricerca aperta, con o senza sostituzione; `key` la rimette al fuoco */
  const [find, setFind] = useState<{ replace: boolean; key: number } | null>(null)
  /** Livello del titolo dove sta il cursore, per la barra */
  const [level, setLevel] = useState(0)
  /** Posizione del cursore, per segnare nell'indice il capitolo dove si sta scrivendo */
  const [caretAt, setCaretAt] = useState(0)
  /** Indice dei titoli aperto a sinistra del testo; si ricorda tra un'apertura e l'altra */
  const [outlinePref, setOutlinePref] = usePanelWidth('document.outline', 0)
  const outlineOpen = outlinePref > 0
  const [exporting, setExporting] = useState(false)
  // Esporta ▾ › Questo documento… nella barra in alto
  const [seenRequest, setSeenRequest] = useState(exportRequest)
  if (seenRequest !== exportRequest) {
    setSeenRequest(exportRequest)
    setExporting(true)
  }
  /** La tabella aperta nello strumento: nuova, o quella del testo tra from e to */
  const [spaceEdit, setSpaceEdit] = useState<{
    height: SpaceHeight
    from: number
    to: number
  } | null>(null)
  const [indexEdit, setIndexEdit] = useState<{
    options: IndexOptions
    from: number
    to: number
  } | null>(null)
  const [contentsEdit, setContentsEdit] = useState<{
    options: ContentsOptions
    from: number
    to: number
  } | null>(null)
  const [boxEdit, setBoxEdit] = useState<{
    box?: DocBox
    /** Selezione quando si è aperto: le righe da mettere nel riquadro */
    from: number
    to: number
  } | null>(null)
  const [tableEdit, setTableEdit] = useState<{
    value?: TableValue
    from?: number
    to?: number
  } | null>(null)
  const editor = useRef<HTMLTextAreaElement | null>(null)
  const preview = useRef<HTMLDivElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  /** Dove rimettere il cursore dopo un inserimento, quando il testo nuovo è arrivato */
  const caret = useRef<number | null>(null)
  /** Ultima posizione del cursore nel testo; prima di scrivere si inserisce in fondo */
  const lastCaret = useRef<number | null>(null)

  const nameError = !isValidNoteName(draftName)
    ? t('document.invalidName', { name: draftName })
    : draftName !== name && others.includes(draftName)
      ? t('document.exists', { name: draftName })
      : null
  const commitName = (): void => {
    if (draftName === name) return
    if (nameError) setDraftName(name)
    else onRename(draftName)
  }

  /** Autore e versione, per {project.author} e {project.version} */
  const docInfo = useMemo(
    () => ({
      ...(file.author ? { author: file.author } : {}),
      ...(file.version ? { version: file.version } : {})
    }),
    [file.author, file.version]
  )
  const meta = useMemo(() => ({ name: project, ...docInfo }), [project, docInfo])
  // gli errori del markup li elenca già il campo; qui carte, immagini e nomi che non si trovano
  const problems = useMemo(
    () =>
      documentProblems(text, {
        project,
        ...docInfo,
        sets,
        assets,
        styles,
        variables,
        templates,
        languages: projectLanguages(file)
      }).filter((p) => p.message.key.startsWith('doc.')),
    [text, project, docInfo, sets, assets, styles, variables, templates, file]
  )
  const localization = useMemo(() => documentLocalization(file, sets, text), [file, sets, text])
  /** Il nome del progetto nella lingua del documento, per {project.name} */
  const shownProject = localization?.project ?? project

  const ownSettings = useMemo(() => documentSettings(text).settings, [text])
  const settings = layer?.box.settings ?? ownSettings
  /** Larghezza della riga di testo, in mm: quella della pagina o del riquadro del livello */
  const lineWidth = layer ? layer.box.width : DOC_PAGES[settings.page][0] - 2 * settings.margin
  /** I titoli del documento, per l'indice: livello, testo senza markup e posizione */
  const headings = useMemo(
    () =>
      parseDocument(text).flatMap((b) =>
        b.kind === 'heading'
          ? [{ level: b.level, text: plainText(b.text).trim() || '…', from: b.from }]
          : []
      ),
    [text]
  )
  /** Il titolo del capitolo dove sta il cursore */
  const currentHeading = headings.filter((h) => h.from <= caretAt).pop()?.from ?? -1
  // la pagina si vede intera: se non ci sta in larghezza si riduce
  const [room, setRoom] = useState(0)
  useEffect(() => {
    const box = preview.current
    if (!box) return undefined
    const observer = new ResizeObserver(() => setRoom(box.clientWidth))
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  const pageWidth = (layer ? layer.box.width : DOC_PAGES[settings.page][0]) * DOC_UNIT
  const fit = room ? Math.min(1, (room - 26) / pageWidth) : 1
  // lo zoom scelto, in percento; 0 è la pagina intera, che segue la larghezza dell'anteprima
  const [zoomPct, setZoomPct] = usePanelWidth('document.zoom', 0)
  const zoom = zoomPct ? zoomPct / 100 : fit
  const zoomBy = (dir: 1 | -1): void => setZoomPct(zoomStep(zoom, dir))
  // le interruzioni di pagina del PDF sull'anteprima: 1 si vedono, 2 no
  const [pagesMode, setPagesMode] = usePanelWidth('document.pages', 1)
  const showPages = pagesMode !== 2
  // ⌘ o Ctrl con la rotella ingrandisce l'anteprima; serve un ascoltatore non passivo
  useEffect(() => {
    const box = preview.current
    if (!box) return undefined
    const onWheel = (e: WheelEvent): void => {
      if (!e.metaKey && !e.ctrlKey) return
      e.preventDefault()
      setZoomPct(zoomStep(zoom, e.deltaY < 0 ? 1 : -1))
    }
    box.addEventListener('wheel', onWheel, { passive: false })
    return () => box.removeEventListener('wheel', onWheel)
  }, [zoom, setZoomPct])

  // la larghezza del testo, trascinando il bordo con l'anteprima; 0 è metà e metà
  const body = useRef<HTMLDivElement>(null)
  const [bodyWidth, setBodyWidth] = useState(0)
  useEffect(() => {
    const box = body.current
    if (!box) return undefined
    const observer = new ResizeObserver(() => setBodyWidth(box.clientWidth))
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  const [editorWidth, setEditorWidth] = usePanelWidth('document.editor', 0)
  // senza una larghezza scelta il testo prende metà dello spazio che resta alle due colonne
  const settingsWidth = (pageOpen ? 266 : 0) + (outlineOpen ? 206 : 0)
  const halfWidth = Math.max(260, (bodyWidth - settingsWidth - 17) / 2)
  /** Il pannello del codice: 1 aperto, 2 chiuso (di base chiuso: si lavora sulla pagina) */
  const [savedCode, setSavedCode] = usePanelWidth('document.code', 2)
  // il testo avanzato di un livello si apre sempre con il codice chiuso: chi vuole lo apre
  const [layerCode, setLayerCode] = useState(2)
  const codePref = layer ? layerCode : savedCode
  const setCodePref = layer ? setLayerCode : setSavedCode
  const codeOpen = codePref === 1
  const columns = [
    ...(outlineOpen ? ['200px'] : []),
    ...(codeOpen ? [editorWidth ? `${editorWidth}px` : 'minmax(0, 1fr)', 'auto'] : []),
    'minmax(0, 1fr)',
    ...(pageOpen ? ['260px'] : [])
  ].join(' ')

  useEffect(() => {
    const el = editor.current
    if (el && caret.current !== null) {
      el.focus()
      el.setSelectionRange(caret.current, caret.current)
      caret.current = null
    }
  }, [text])

  /** Apre lo strumento tabella: sulla tabella dove sta il cursore, se c'è */
  const openTable = (): void => {
    // il campo ricorda il cursore anche dopo aver perso il fuoco
    const at = lastCaret.current === null ? null : (editor.current?.selectionStart ?? null)
    const found =
      at === null
        ? undefined
        : parseDocument(text).find((b) => b.kind === 'table' && b.from <= at && at <= b.to)
    if (found?.kind === 'table')
      setTableEdit({
        value: { header: found.header, align: found.align, rows: found.rows, style: found.style },
        from: found.from,
        to: found.to
      })
    else setTableEdit({})
  }

  /** Apre il riquadro: quello dove sta il cursore, o uno nuovo attorno alle righe selezionate */
  const openBox = (): void => {
    const el = editor.current
    const from = lastCaret.current === null ? text.length : (el?.selectionStart ?? text.length)
    const to = lastCaret.current === null ? from : (el?.selectionEnd ?? from)
    const box = documentBoxes(text).find((b) => b.from <= from && from <= b.to)
    setBoxEdit({ box, from, to })
  }

  /** Apre l'anatomia della carta: quella dove sta il cursore, se c'è */
  const openAnatomy = (): void => {
    const at = lastCaret.current === null ? null : (editor.current?.selectionStart ?? null)
    const found =
      at === null
        ? undefined
        : parseDocument(text).find((b) => b.kind === 'anatomy' && b.from <= at && at <= b.to)
    if (found?.kind === 'anatomy') setAnatomyEdit({ value: found, from: found.from, to: found.to })
    else setAnatomyEdit({})
  }

  /** Apre l'immagine: quella degli asset dove sta il cursore, se c'è */
  const openImage = (): void => {
    const at = lastCaret.current === null ? null : (editor.current?.selectionStart ?? null)
    const img = at === null ? undefined : imageAt(text, at)
    if (img && !isCardSource(img.src))
      setImageEdit({
        value: { alt: img.alt, src: img.src },
        from: img.from,
        to: img.to,
        inline: img.inline
      })
    else setImageEdit({})
  }

  /** Apre lo schema del tavolo: quello dove sta il cursore, se c'è */
  const openSetup = (): void => {
    const at = lastCaret.current === null ? null : (editor.current?.selectionStart ?? null)
    const found =
      at === null
        ? undefined
        : parseDocument(text).find((b) => b.kind === 'setup' && b.from <= at && at <= b.to)
    if (found?.kind === 'setup') setSetupEdit({ value: found, from: found.from, to: found.to })
    else setSetupEdit({})
  }

  /** Cambia il testo come se lo si scrivesse nel campo: ⌘Z nel testo lo annulla */
  const rewrite = (next: string, at: number): void => {
    const el = editor.current
    if (el) runEdit(el, () => ({ text: next, from: at, to: at }))
    else {
      caret.current = at
      onChange(next)
    }
  }

  /** Riscrive il testo tra from e to, o inserisce un blocco al cursore */
  const putBlock = (md: string, from?: number, to?: number): void => {
    if (from === undefined || to === undefined) insertBlock(md)
    else {
      rewrite(text.slice(0, from) + md + text.slice(to), from + md.length)
    }
  }

  /** Esporta dall'anteprima, mostrata per un momento senza riduzione: le carte si misurano così */
  const exportAs = async (
    kind: DocExportKind,
    options: DocExportOptions
  ): Promise<DocExportResult> => {
    let booklet: BookletInfo | undefined
    let fades = false
    const folder = await exportFiles(
      kind,
      options,
      (info) => (booklet = info),
      (pdf) => (fades = pdfHasFades(pdf))
    )
    return { folder, ...(booklet ? { booklet } : {}), ...(fades ? { fades } : {}) }
  }
  const exportFiles = async (
    kind: DocExportKind,
    options: DocExportOptions,
    onBooklet: (info: BookletInfo) => void,
    onPdf: (pdf: Uint8Array) => void
  ): Promise<string> => {
    const page = preview.current?.querySelector<HTMLElement>('.doc-page')
    if (!page) throw new Error('no preview')
    const zoomed = page.style.transform
    page.style.transform = 'none'
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    try {
      if (kind === 'md') {
        const ctx = {
          project: shownProject,
          ...docInfo,
          language: localization?.language,
          sets,
          assets,
          styles,
          variables
        }
        return await window.api.exportDocumentFiles(
          await (
            await import('../export/documentExport')
          ).documentMarkdown(page, name, text, ctx, fonts)
        )
      }
      if (kind === 'docx') {
        const ctx = {
          project: shownProject,
          ...docInfo,
          language: localization?.language,
          sets,
          assets,
          styles,
          variables
        }
        return await window.api.exportDocumentFiles(
          await (
            await import('../export/documentDocx')
          ).documentDocx(page, name, text, ctx, settings, fonts)
        )
      }
      const { documentHtml } = await import('../export/documentExport')
      const html = await documentHtml(page, name, settings, fonts, kind === 'pdf')
      // nel browser il PDF passa dalla finestra di stampa: il file lo salva chi stampa
      if (kind === 'pdf' && window.api.isWeb) {
        await printHtml(html, name, textArea(settings))
        return ''
      }
      if (kind === 'pdf' && options.booklet) {
        const { data, ...info } = await window.api.documentBooklet(html, options.booklet)
        onBooklet(info)
        return await window.api.exportDocumentFiles([{ path: docFileName(name, kind, true), data }])
      }
      const data = kind === 'pdf' ? await window.api.documentPdf(html) : html
      if (data instanceof Uint8Array) onPdf(data)
      return await window.api.exportDocumentFiles([{ path: docFileName(name, kind), data }])
    } finally {
      page.style.transform = zoomed
    }
  }

  /**
   * Il PDF com'è stampato, in una finestra dell'app; nel browser la finestra di stampa, che ha la
   * sua anteprima
   */
  const [pdfBusy, setPdfBusy] = useState(false)
  const [pdfError, setPdfError] = useState<Message | null>(null)
  const previewPdf = async (): Promise<void> => {
    const page = preview.current?.querySelector<HTMLElement>('.doc-page')
    if (!page || pdfBusy) return
    setPdfBusy(true)
    setPdfError(null)
    const zoomed = page.style.transform
    page.style.transform = 'none'
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const { documentHtml } = await import('../export/documentExport')
      const html = await documentHtml(page, name, settings, fonts, true)
      page.style.transform = zoomed
      if (window.api.isWeb) await printHtml(html, name, textArea(settings))
      else await window.api.previewDocumentPdf(html, name)
    } catch (e) {
      setPdfError(messageFromError(e))
    } finally {
      page.style.transform = zoomed
      setPdfBusy(false)
    }
  }

  /** L'anteprima segue il cursore: mostra il blocco che si sta scrivendo */
  const followCaret = (): void => {
    const el = editor.current
    const box = preview.current
    if (el) {
      lastCaret.current = el.selectionEnd
      setLevel(headingAt(el.value, el.selectionStart))
      setCaretAt(el.selectionStart)
    }
    if (!el || !box || document.activeElement !== el) return
    const at = el.selectionStart
    let target: HTMLElement | null = null
    for (const b of box.querySelectorAll<HTMLElement>('.doc-block'))
      if (Number(b.dataset.from) <= at) target = b
    if (!target) return
    scrollPreviewTo(target)
  }

  /**
   * Porta il blocco dell'anteprima in vista. La pagina è rimpicciolita con transform: offsetTop dà le
   * misure senza zoom, quindi si misura sullo schermo, che tiene conto dello zoom.
   */
  const scrollPreviewTo = (target: HTMLElement, always = false): void => {
    const box = preview.current
    if (!box) return
    const r = target.getBoundingClientRect()
    const top = r.top - box.getBoundingClientRect().top + box.scrollTop
    if (
      always ||
      top < box.scrollTop ||
      top + Math.min(r.height, 80) > box.scrollTop + box.clientHeight
    )
      box.scrollTo({ top: Math.max(0, top - 40) })
  }

  /** L'anteprima mostra il blocco che contiene il punto `at` del testo */
  const showInPreview = (at: number): void => {
    let target: HTMLElement | null = null
    for (const b of preview.current?.querySelectorAll<HTMLElement>('.doc-block') ?? [])
      if (Number(b.dataset.from) <= at) target = b
    if (target) scrollPreviewTo(target)
  }

  /** Dall'indice: porta il testo e l'anteprima al titolo, con il titolo in cima */
  const goToHeading = (from: number): void => {
    const el = editor.current
    if (el) {
      el.focus()
      el.setSelectionRange(from, from)
      el.scrollTop = Math.max(0, textTop(el, from) - 8)
      lastCaret.current = from
      setCaretAt(from)
      setLevel(headingAt(el.value, from))
    }
    const target = preview.current?.querySelector<HTMLElement>(`.doc-block[data-from="${from}"]`)
    if (target) scrollPreviewTo(target, true)
  }

  /** Inserisce un'immagine o una carta al cursore, nella riga, staccata dalle parole intorno */
  const insertInline = (md: string): void => {
    const at = Math.min(lastCaret.current ?? text.length, text.length)
    const before = text.slice(0, at)
    const after = text.slice(at)
    const lead = before && !/\s$/.test(before) ? ' ' : ''
    const tail = after && !/^\s/.test(after) ? ' ' : ''
    rewrite(before + lead + md + tail + after, before.length + lead.length + md.length)
  }

  /** Inserisce un blocco al posto del cursore, su righe sue */
  const insertBlock = (block: string): void => {
    const at = Math.min(lastCaret.current ?? text.length, text.length)
    const before = text.slice(0, at)
    const after = text.slice(at)
    const lead = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n'
    const tail = after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n'
    rewrite(before + lead + block + tail + after, before.length + lead.length + block.length)
  }

  // ——— lavorare sulla pagina: scegliere, spostare e scrivere i blocchi sull'anteprima ———

  const items = useMemo(() => documentItems(text), [text])
  const [selected, setSelected] = useState<PageSelection | null>(null)
  const [editing, setEditing] = useState<(PageEditing & { caret: EditCaret }) | null>(null)
  const pageEditor = useRef<EditorApi | null>(null)
  const [pageFormat, setPageFormat] = useState<{ attrs: Attrs; sample: string } | null>(null)
  const [addMenu, setAddMenu] = useState<{ x: number; y: number; after: number } | null>(null)
  const selItem = selected ? itemAt(items, selected.from, selected.box) : undefined
  const editItem = editing ? itemAt(items, editing.from) : undefined
  const pageItem = editItem ?? selItem ?? null
  // un blocco che non c'è più (testo cambiato nel codice) non resta scelto
  if (selected && !selItem) setSelected(null)
  if (editing && !editItem) setEditing(null)
  const saveStyle = useContext(SaveStyleContext)
  const pageRefs = useContext(PageIndexContext)
  // ⚙ › Codice mentre scrivi: # diventa un titolo, **testo** grassetto, {nome} un gettone
  const markdownTyping = useCodeTyping()

  /** Il disegno di un gettone del campo sulla pagina: icone e variabili come nel documento */
  const atomHtml = useCallback(
    (raw: string): string => {
      const image = /^!\[([^\]]*)\]\(([^)]*)\)$/.exec(raw)
      if (image) {
        const src = image[2].trim()
        const name = isCardSource(src)
          ? src.slice(5).split('?')[0]
          : (src.split('?')[0].split('/').pop() ?? src)
        const label = (image[1] || name).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
        return `<span class="page-edit-chip">▣ ${label}</span>`
      }
      // un rimando a una pagina: il numero, come sulla pagina
      if (pageRefs && /^\{page:[^{}]+\}$/.test(raw))
        return `<span class="page-edit-chip page-ref-chip">${resolvePageRefs(raw, pageRefs.entries)}</span>`
      const ctx = {
        project: shownProject,
        ...docInfo,
        language: localization?.language,
        sets,
        assets,
        styles,
        variables
      }
      try {
        return uniqueSvgIds(
          renderToStaticMarkup(
            <AssetsContext.Provider value={assets}>
              <StylesContext.Provider value={styles}>
                <VariablesContext.Provider value={variables}>
                  <MarkupInline text={documentText(raw, ctx)} unit={DOC_UNIT} />
                </VariablesContext.Provider>
              </StylesContext.Provider>
            </AssetsContext.Provider>
          )
        )
      } catch {
        return raw.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
      }
    },
    [shownProject, docInfo, localization, sets, assets, styles, variables, pageRefs]
  )

  /** Scrive il testo nuovo e rimette il fuoco dove serve (la pagina, se non si dice altro) */
  const commit = (next: string, at: number, focusPage = true): void => {
    const before = document.activeElement as HTMLElement | null
    if (next !== text) rewrite(next, at)
    if (focusPage) preview.current?.focus({ preventScroll: true })
    else if (before && before !== document.body && before.isConnected && before !== editor.current)
      before.focus({ preventScroll: true })
  }

  /**
   * Chiude il campo aperto sulla pagina e restituisce il testo con quello che c'era scritto: le
   * azioni della barra partono da lì
   */
  const settle = (): string => {
    if (!editing) return text
    const body = pageEditor.current?.close() ?? null
    setEditing(null)
    return finishPart(text, editing, body)
  }

  /** L'elemento scelto (o scritto) nel testo `src`, che ha le stesse posizioni fino a lui */
  const pageTarget = (src: string): DocItem | undefined => {
    if (!pageItem) return undefined
    return src === text
      ? pageItem
      : itemAt(documentItems(src), pageItem.from, pageItem.kind === 'box')
  }

  const pageMove = (dir: -1 | 1): void => {
    const src = settle()
    const it = pageTarget(src)
    const e = it && moveItemBy(src, it, dir)
    if (!it || !e) return commit(src, it?.from ?? 0)
    commit(e.text, e.from)
    setSelected({ from: e.from, box: it.kind === 'box' })
  }

  const pageDuplicate = (): void => {
    const src = settle()
    const it = pageTarget(src)
    if (!it) return
    const e = duplicateItem(src, it)
    commit(e.text, e.from)
    setSelected({ from: e.from, box: it.kind === 'box' })
  }

  const pageDelete = (): void => {
    const src = settle()
    const it = pageTarget(src)
    if (!it) return
    const e = removeItem(src, it)
    commit(e.text, e.from)
    setSelected(null)
  }

  const pageDrop = (item: DocItem, at: number): void => {
    if (editing) {
      // le posizioni della pagina sono quelle di prima: prima si chiude il campo
      commit(settle(), item.from)
      return
    }
    const e = moveItem(text, item, at)
    if (e.text === text) return
    commit(e.text, e.from)
    setSelected({ from: e.from, box: item.kind === 'box' })
  }

  const pageResize = (item: DocItem, image: number, width: number): void => {
    const e = setFigureOptions(text, item, image, { width: String(width), height: null })
    commit(e.text, item.from)
  }

  const pageResizeBlock = (item: DocItem, percent: number): void => {
    const e = setBlockWidth(text, item, percent)
    if (e) commit(e.text, item.from)
  }

  const pageAlign = (a: 'left' | 'center' | 'right'): void => {
    const src = settle()
    const it = pageTarget(src)
    if (!it || it.kind !== 'figure') return
    commit(setFigureLayout(src, it, 'align', a === 'center' ? null : a).text, it.from)
  }

  const pageWrap = (w: 'left' | 'right' | null): void => {
    const src = settle()
    const it = pageTarget(src)
    if (!it) return
    if (it.kind === 'figure') commit(setFigureLayout(src, it, 'wrap', w).text, it.from)
    else if (it.kind === 'anatomy' || it.kind === 'setup')
      commit(setFenceOption(src, it, 'wrap', w).text, it.from)
  }

  /** Il tipo di un blocco di testo */
  const textKind = (it: DocItem | null | undefined): TextKind | null => {
    const b = it?.block
    if (!b) return null
    if (b.kind === 'heading') return `h${b.level}` as TextKind
    if (b.kind === 'paragraph') return 'paragraph'
    if (b.kind === 'quote') return 'quote'
    if (b.kind === 'list') return b.items[0]?.ordered ? 'number' : 'bullet'
    return null
  }

  const pageTextKind = (kind: TextKind): void => {
    const src = settle()
    const it = pageTarget(src)
    const now = textKind(it)
    if (!it || !now || now === kind) return commit(src, it?.from ?? 0)
    // prima si toglie il tipo di adesso, poi si mette quello nuovo, sulle stesse righe
    let out = src
    let to = it.to
    const step = (e: { text: string }): void => {
      to += e.text.length - out.length
      out = e.text
    }
    if (now.startsWith('h')) step(setHeading(out, it.from, to, 0))
    else if (now !== 'paragraph')
      step(toggleLines(out, it.from, to, now as 'bullet' | 'number' | 'quote'))
    if (kind.startsWith('h')) step(setHeading(out, it.from, to, Number(kind.slice(1))))
    else if (kind !== 'paragraph')
      step(toggleLines(out, it.from, to, kind as 'bullet' | 'number' | 'quote'))
    commit(out, it.from)
    setSelected({ from: it.from, box: false })
  }

  /** Apre la finestra del blocco scelto: tabella, riquadro, anatomia, schema, immagine, componente */
  const pageEdit = (target?: DocItem, image?: number): void => {
    const src = settle()
    const it = target ?? pageTarget(src)
    if (src !== text) commit(src, it?.from ?? 0)
    if (!it) return
    if (it.block?.kind === 'space')
      setSpaceEdit({ height: it.block.height, from: it.from, to: it.to })
    else if (it.block?.kind === 'index')
      setIndexEdit({ options: it.block.options, from: it.from, to: it.to })
    else if (it.block?.kind === 'components')
      setContentsEdit({ options: it.block.options, from: it.from, to: it.to })
    else if (it.kind === 'box' && it.box)
      setBoxEdit({ box: it.box, from: it.box.from, to: it.box.from })
    else if (it.block?.kind === 'table')
      setTableEdit({
        value: {
          header: it.block.header,
          align: it.block.align,
          rows: it.block.rows,
          style: it.block.style
        },
        from: it.block.from,
        to: it.block.to
      })
    else if (it.block?.kind === 'anatomy')
      setAnatomyEdit({ value: it.block, from: it.block.from, to: it.block.to })
    else if (it.block?.kind === 'setup')
      setSetupEdit({ value: it.block, from: it.block.from, to: it.block.to })
    else if (it.block?.kind === 'figure') {
      const img = it.block.images[image ?? selected?.image ?? 0]
      if (!img) return
      if (isCardSource(img.src))
        setCardEdit({ alt: img.alt, src: img.src, from: img.from, to: img.to })
      else
        setImageEdit({
          value: { alt: img.alt, src: img.src },
          from: img.from,
          to: img.to,
          inline: false
        })
    } else if (isTextItem(it)) {
      setSelected(null)
      setEditing({ from: it.from, part: 0, caret: 'end' })
    }
  }

  /** Aggiunge un blocco sotto `after` (o sotto quello scelto, o in fondo) */
  const pageInsert = (kind: InsertKind, after?: DocItem): void => {
    const src = settle()
    const it = after ?? pageTarget(src)
    const target = it
      ? src === text
        ? it
        : (itemAt(documentItems(src), it.from, it.kind === 'box') ?? it)
      : undefined
    const at = target ? target.to : src.length
    if (src !== text) commit(src, at)
    const text0: Partial<Record<InsertKind, string>> = {
      heading: `## ${t('page.newHeading')}`,
      paragraph: t('page.newParagraph'),
      list: `- ${t('page.newItem')}`,
      numbered: `1. ${t('page.newItem')}`,
      quote: `> ${t('page.newNote')}`,
      rule: '---',
      index: '```index\n```',
      contents: contentsBlock(),
      contentsPictures: contentsBlock({ pictures: PICTURES_AUTO }),
      space: '```space\n1\n```'
    }
    const md = text0[kind]
    if (md !== undefined) {
      const e = insertAt(src, at, md)
      commit(e.text, e.from)
      if (
        kind === 'rule' ||
        kind === 'index' ||
        kind === 'space' ||
        kind === 'contents' ||
        kind === 'contentsPictures'
      )
        setSelected({ from: e.from, box: false })
      else {
        setSelected(null)
        setEditing({ from: e.from, part: 0, caret: 'all', fresh: true })
      }
      return
    }
    // le finestre scrivono dove sta il cursore: lo si mette sotto il blocco
    lastCaret.current = at
    setSelected(null)
    if (kind === 'table') setTableEdit({})
    else if (kind === 'box') setBoxEdit({ from: at, to: at })
    else if (kind === 'image') setImageEdit({})
    else if (kind === 'component') setInserting(true)
    else if (kind === 'anatomy') setAnatomyEdit({})
    else if (kind === 'setup') setSetupEdit({})
  }

  /** Come si è finito di scrivere sulla pagina */
  const onEditEnd = (end: EditEnd): void => {
    const ed = editing
    setEditing(null)
    if (!ed) return
    if (end.kind === 'done') {
      // clic fuori: si scrive dopo che il fuoco è arrivato dove si è fatto clic
      if (!end.select) {
        window.setTimeout(() => {
          const el = editor.current
          if (!el) return
          const next = finishPart(el.value, ed, end.body)
          if (next !== el.value) commit(next, ed.from, false)
        }, 0)
        return
      }
      commit(finishPart(text, ed, end.body), ed.from)
      setSelected({ from: ed.from, box: false })
      return
    }
    if (end.kind === 'split') {
      const r = splitPart(text, ed, end.before, end.after, t('page.newParagraph'))
      commit(r.text, ed.from)
      if (r.next) setEditing(r.next)
      return
    }
    if (end.kind === 'remove') {
      const r = removeAndBack(text, ed)
      commit(r.text, ed.from)
      if (r.next) setEditing(r.next)
      return
    }
    const src = finishPart(text, ed, end.body)
    commit(src, ed.from)
    const next = neighborPart(src, ed, end.dir)
    if (next) setEditing(next)
    else setSelected({ from: ed.from, box: false })
  }

  /** Il campo con cui si scrive sulla pagina, al posto del testo del blocco */
  const pageEditRender: PageEdit | undefined =
    editing && editItem
      ? {
          from: editing.from,
          part: editing.part,
          render: (tag, style) => {
            const part = editParts(text, editItem)[editing.part]
            if (!part) return null
            return (
              <PageTextEditor
                key={`${editing.from}:${editing.part}:${tag}`}
                ref={pageEditor}
                tag={tag}
                style={style}
                body={part.body}
                caret={editing.caret}
                atomHtml={atomHtml}
                placeholder={t('page.placeholder')}
                onEnd={onEditEnd}
                markdown={markdownTyping}
                pageRefs={!!pageRefs}
                onKind={(kind, empty) => {
                  const from = editing.from
                  pageTextKind(kind)
                  // si continua a scrivere nel blocco che ha cambiato tipo (vuoto: sul segnaposto)
                  setEditing({ from, part: 0, caret: empty ? 'all' : 'end' })
                }}
              />
            )
          }
        }
      : undefined

  /** Clic sulla pagina: sul testo si scrive, sugli altri blocchi si sceglie */
  const onPageClick = (e: React.MouseEvent): void => {
    const target = e.target as HTMLElement
    if (target.closest('.page-overlay, .document-zoom, .page-edit, a')) return
    if (!window.getSelection()?.isCollapsed) return
    const blockEl = target.closest<HTMLElement>('.doc-block')
    const boxEl = target.closest<HTMLElement>('.doc-box')
    if (!blockEl && !boxEl) {
      setSelected(null)
      return
    }
    const from = Number(blockEl ? blockEl.dataset.from : boxEl!.dataset.boxFrom)
    // con il codice aperto il cursore del codice va allo stesso punto
    const el = editor.current
    if (codeOpen && el) {
      el.setSelectionRange(from, from)
      el.scrollTop = Math.max(0, textTop(el, from) - 8)
      lastCaret.current = from
    }
    if (!blockEl) {
      setSelected({ from, box: true })
      preview.current?.focus({ preventScroll: true })
      return
    }
    const it = itemAt(items, from)
    if (!it) return
    if (isTextItem(it)) {
      const partEl = target.closest<HTMLElement>('[data-part]')
      setSelected(null)
      setEditing({
        from,
        part: partEl ? Number(partEl.dataset.part) : 0,
        caret: { x: e.clientX, y: e.clientY }
      })
      return
    }
    const fig = target.closest('figure[data-from]')
    const image =
      it.kind === 'figure' && fig
        ? [...blockEl.querySelectorAll('figure[data-from]')].indexOf(fig)
        : undefined
    setSelected({ from, box: false, ...(image !== undefined && image >= 0 ? { image } : {}) })
    preview.current?.focus({ preventScroll: true })
  }

  /** Tasti sulla pagina con un blocco scelto */
  const onPageKey = (e: React.KeyboardEvent): void => {
    if ((e.target as HTMLElement).closest('.page-edit')) return
    const mod = e.metaKey || e.ctrlKey
    // annulla e ripeti passano al testo, che tiene la cronologia delle modifiche
    if ((mod && e.key.toLowerCase() === 'z') || (e.ctrlKey && e.key.toLowerCase() === 'y')) {
      e.preventDefault()
      const el = editor.current
      if (!el) return
      el.focus({ preventScroll: true })
      document.execCommand(e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo')
      preview.current?.focus({ preventScroll: true })
      return
    }
    if (!selItem) return
    if (e.key === 'Escape') setSelected(null)
    else if (e.key === 'Delete' || e.key === 'Backspace') pageDelete()
    else if (e.key === 'Enter') pageEdit()
    else if (e.altKey && e.key === 'ArrowUp') pageMove(-1)
    else if (e.altKey && e.key === 'ArrowDown') pageMove(1)
    else if (mod && e.key.toLowerCase() === 'd') pageDuplicate()
    else return
    e.preventDefault()
  }

  /** Testo accanto e allineamento del blocco scelto, per la barra */
  const pageLayout = ((): {
    align: 'left' | 'center' | 'right' | null
    wrap: 'left' | 'right' | null | undefined
  } => {
    const b = pageItem?.block
    if (b?.kind === 'figure') return { align: figureAlign(b.images), wrap: figureWrap(b.images) }
    if (b?.kind === 'anatomy' || b?.kind === 'setup') return { align: null, wrap: b.wrap ?? null }
    return { align: null, wrap: undefined }
  })()

  // il testo di un livello non ha proprietà: non è un file
  const properties = layer ? null : (
    <DocumentProperties
      text={text}
      shown={settings.showProperties}
      onChange={onChange}
      onShow={(show) => onChange(withDocumentSettings(text, { showProperties: show }))}
    />
  )
  const problemList = problems.length > 0 && (
    <ul className="document-problems">
      {problems.map((p, i) => (
        <li key={i}>
          <button
            className="link"
            onClick={() => {
              // il punto si mostra nel codice
              setCodePref(1)
              editor.current?.focus()
              editor.current?.setSelectionRange(p.from, p.to)
            }}
          >
            {t(p.message)}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    // anche le finestre (carta, anatomia, schema) mostrano le carte nella lingua del documento
    <LocalizationContext.Provider value={localization}>
      <section
        className="content document-view"
        onKeyDown={(e) => {
          const mod = e.metaKey || e.ctrlKey
          // ⌘/ mette o toglie il commento sulla selezione
          if (mod && e.key === '/' && e.target === editor.current) {
            e.preventDefault()
            runEdit(editor.current, (s, a, b) => toggleWrap(s, a, b, '%%'))
            return
          }
          // ⌘F cerca; ⌥⌘F sul Mac e Ctrl+H altrove anche sostituiscono
          const replace =
            (e.code === 'KeyF' && e.metaKey && e.altKey && !e.shiftKey) ||
            (e.code === 'KeyH' && e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey)
          const search = e.code === 'KeyF' && mod && !e.altKey && !e.shiftKey
          if (!replace && !search) return
          e.preventDefault()
          // si cerca nel testo: il codice si apre
          setCodePref(1)
          setFind((f) => ({ replace: replace || (!!f?.replace && search), key: (f?.key ?? 0) + 1 }))
        }}
      >
        <div className="document-head">
          {layer ? (
            <h2 className="document-name document-layer-title">{layer.title}</h2>
          ) : (
            <>
              <input
                ref={nameInput}
                className={nameError ? 'document-name invalid' : 'document-name'}
                value={draftName}
                title={nameError ?? t('documents.nameHint')}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                  if (e.key === 'Escape') setDraftName(name)
                }}
              />
              {switcher && (
                <Menu
                  className="document-switch"
                  label="▾"
                  title={t('documents.switchHint')}
                  items={switcher}
                />
              )}
              {onStyles && (
                <button className="styles-open" title={t('styles.drawerHint')} onClick={onStyles}>
                  {t('styles.drawer')}
                </button>
              )}
              <Menu
                className="more-button"
                label="⋯"
                title={t('app.more')}
                items={[
                  {
                    label: t('documents.rename'),
                    title: t('documents.nameHint'),
                    onClick: () => {
                      nameInput.current?.focus()
                      nameInput.current?.select()
                    }
                  },
                  {
                    label: t('sidebar.duplicate'),
                    title: t('documents.duplicateHint'),
                    onClick: onDuplicate
                  },
                  'sep',
                  {
                    label: t('documents.deleteShort'),
                    title: t('documents.delete'),
                    danger: true,
                    onClick: onDelete
                  }
                ]}
              />
            </>
          )}
          <button
            className={codeOpen ? 'active' : ''}
            aria-pressed={codeOpen}
            onClick={() => setCodePref(codeOpen ? 2 : 1)}
            title={t('page.codeHint')}
          >
            {t(codeOpen ? 'page.hideCode' : 'page.showCode')}
          </button>
          <button
            className={outlineOpen ? 'active' : ''}
            onClick={() => setOutlinePref(outlineOpen ? -1 : 1)}
            title={t('documents.outlineHint')}
          >
            {t('documents.outline')}
          </button>
          {!layer && (
            <button
              className={pageOpen ? 'active' : ''}
              onClick={() => setPageOpen((o) => !o)}
              title={t('documents.pageButtonHint')}
            >
              {t('documents.page')}
            </button>
          )}
          {!layer && !window.api.mobileApp && (
            <button
              onClick={() => void previewPdf()}
              disabled={pdfBusy}
              title={t(
                window.api.isWeb ? 'documents.pdfPreviewWebHint' : 'documents.pdfPreviewHint'
              )}
            >
              {pdfBusy ? t('documents.pdfPreviewBusy') : t('documents.pdfPreview')}
            </button>
          )}
          {layer ? (
            <button
              className="primary"
              // il campo aperto non perde il fuoco: il clic lo chiude e lo salva qui sotto
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                // il blocco che si sta scrivendo si salva prima di chiudere
                const src = settle()
                if (src !== text) onChange(src)
                layer.onClose()
              }}
            >
              {t('docLayer.done')}
            </button>
          ) : (
            <button onClick={() => setExporting(true)} title={t('documents.exportHint')}>
              {t('documents.exportButton')}
            </button>
          )}
        </div>
        {pdfError && <p className="field-error">{t(pdfError)}</p>}
        <div className="document-body" ref={body} style={{ gridTemplateColumns: columns }}>
          {outlineOpen && (
            <nav className="document-outline" aria-label={t('documents.outline')}>
              <div className="document-settings-head">
                <h3>{t('documents.outline')}</h3>
                <button
                  className="icon-btn"
                  title={t('dialog.close')}
                  onClick={() => setOutlinePref(-1)}
                >
                  ×
                </button>
              </div>
              {headings.length === 0 ? (
                <p className="muted small">{t('documents.outlineEmpty')}</p>
              ) : (
                <ul>
                  {headings.map((h) => (
                    <li key={h.from} className={`level-${h.level}`}>
                      <button
                        className={h.from === currentHeading ? 'active' : ''}
                        title={h.text}
                        onClick={() => goToHeading(h.from)}
                      >
                        {h.text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </nav>
          )}
          <div className={codeOpen ? 'document-editor' : 'document-editor code-hidden'}>
            {codeOpen && properties}
            {find && (
              <FindBar
                editor={editor}
                text={text}
                replace={find.replace}
                focusKey={find.key}
                onReplaceChange={(replace) => setFind((f) => f && { ...f, replace })}
                onClose={() => setFind(null)}
                onShow={showInPreview}
                onMarks={setFindMarks}
              />
            )}
            <MarkupTextarea
              ref={editor}
              fields={[]}
              comments
              currentLine
              marks={find ? findMarks : undefined}
              value={text}
              placeholder={t('documents.placeholder')}
              toolbar={(format) => (
                <DocumentToolbar
                  editor={editor}
                  format={format}
                  level={level}
                  onImage={openImage}
                  onTable={openTable}
                  onBox={openBox}
                  onCard={() => setInserting(true)}
                  onAnatomy={openAnatomy}
                  onSetup={openSetup}
                />
              )}
              onChange={(e) => {
                lastCaret.current = e.target.selectionEnd
                onChange(e.target.value)
              }}
              onKeyUp={followCaret}
              onSelect={followCaret}
              onClick={followCaret}
            />
            {codeOpen && problemList}
            <p className="muted small">
              {layer
                ? t('docLayer.hint')
                : t('documents.hint', { file: `${DOCUMENTS_DIR}/${name}.md` })}
            </p>
          </div>
          {codeOpen && (
            <Resizer
              width={editorWidth || halfWidth}
              onChange={setEditorWidth}
              edge="left"
              min={260}
              max={Math.max(260, bodyWidth - settingsWidth - 300)}
            />
          )}
          <div className="document-page-column">
            {!codeOpen && properties}
            {!codeOpen && problemList}
            <PageToolbar
              item={pageItem}
              textKind={textKind(pageItem)}
              editor={editing ? pageEditor : null}
              image={selected?.image ?? null}
              align={pageLayout.align}
              wrap={pageLayout.wrap}
              onInsert={(k) => pageInsert(k)}
              onTextKind={pageTextKind}
              onEdit={() => pageEdit()}
              onAlign={pageAlign}
              onWrap={pageWrap}
              onMove={pageMove}
              onDuplicate={pageDuplicate}
              onDelete={pageDelete}
              atomHtml={atomHtml}
              onFormat={() => {
                const api = pageEditor.current
                if (!api) return
                api.hold()
                const raw = api.spanAttrs()
                setPageFormat({
                  attrs: raw ? parseAttrs(raw).attrs : { styles: [] },
                  sample: api.selected() || t('docTools.sample')
                })
              }}
            />
            <div
              className="document-preview"
              ref={preview}
              tabIndex={-1}
              onClickCapture={(e) => {
                // il documento vuoto: un clic sulla pagina comincia il primo paragrafo
                if (!items.length && (e.target as HTMLElement).closest('.doc-page')) {
                  pageInsert('paragraph')
                  return
                }
                onPageClick(e)
              }}
              onDoubleClick={(e) => {
                const target = e.target as HTMLElement
                if (target.closest('.page-overlay, .document-zoom, .page-edit')) return
                const blockEl = target.closest<HTMLElement>('.doc-block')
                if (!blockEl) {
                  const boxEl = target.closest<HTMLElement>('.doc-box')
                  const box = boxEl && itemAt(items, Number(boxEl.dataset.boxFrom), true)
                  if (box) pageEdit(box)
                  return
                }
                const it = itemAt(items, Number(blockEl.dataset.from))
                if (!it || isTextItem(it)) return
                const fig = target.closest('figure[data-from]')
                const image = fig
                  ? [...blockEl.querySelectorAll('figure[data-from]')].indexOf(fig)
                  : 0
                pageEdit(it, Math.max(0, image))
              }}
              onKeyDown={onPageKey}
            >
              <div className="document-zoom" role="group" aria-label={t('documents.zoom')}>
                {!layer && (
                  <button
                    type="button"
                    className={showPages ? 'active' : ''}
                    aria-pressed={showPages}
                    title={t('documents.pagesHint')}
                    onClick={() => setPagesMode(showPages ? 2 : 1)}
                  >
                    {t('documents.pages')}
                  </button>
                )}
                <button type="button" title={t('documents.zoomOut')} onClick={() => zoomBy(-1)}>
                  −
                </button>
                <button
                  type="button"
                  className={zoomPct ? '' : 'active'}
                  title={t('documents.zoomFit')}
                  onClick={() => setZoomPct(0)}
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button type="button" title={t('documents.zoomIn')} onClick={() => zoomBy(1)}>
                  +
                </button>
              </div>
              <DocumentPreview
                text={text}
                project={meta}
                sets={sets}
                templates={templates}
                zoom={zoom}
                pages={showPages}
                box={layer?.box}
                scalable
                localization={localization}
                edit={pageEditRender}
                emptyHint={t('documents.emptyClick')}
              />
              <PageOverlay
                container={preview}
                text={text}
                items={items}
                selected={selected}
                editing={editing?.from ?? null}
                zoom={zoom}
                onSelect={(sel) => {
                  if (editing) commit(settle(), editing.from)
                  setSelected(sel)
                  preview.current?.focus({ preventScroll: true })
                }}
                onAdd={(item, at) =>
                  setAddMenu({ ...at, after: item.from + (item.kind === 'box' ? 0.5 : 0) })
                }
                onMove={pageDrop}
                onResize={pageResize}
                onResizeBlock={pageResizeBlock}
              />
            </div>
          </div>
          {pageOpen && (
            <DocumentSettingsPanel
              settings={settings}
              languages={projectLanguages(file)}
              onChange={(change) => onChange(withDocumentSettings(text, change))}
              onClose={() => setPageOpen(false)}
            />
          )}
        </div>
        {exporting && (
          <Suspense fallback={null}>
            {window.api.mobileApp ? (
              <DesktopOnlyDialog onClose={() => setExporting(false)} />
            ) : (
              <DocumentExportDialog
                name={name}
                problems={problems.length}
                onExport={exportAs}
                onClose={() => setExporting(false)}
              />
            )}
          </Suspense>
        )}
        {imageEdit && (
          <ImageDialog
            initial={imageEdit.value}
            inline={imageEdit.inline}
            onClose={() => setImageEdit(null)}
            onSave={(md, inline) => {
              setImageEdit(null)
              if (imageEdit.from === undefined && inline) insertInline(md)
              else putBlock(md, imageEdit.from, imageEdit.to)
            }}
          />
        )}
        {spaceEdit && (
          <SpaceDialog
            initial={spaceEdit.height}
            onClose={() => setSpaceEdit(null)}
            onSave={(height) => {
              const { from, to } = spaceEdit
              setSpaceEdit(null)
              rewrite(text.slice(0, from) + spaceBlock(height) + text.slice(to), from)
            }}
          />
        )}
        {contentsEdit && (
          <ContentsDialog
            initial={contentsEdit.options}
            sets={sets}
            templates={templates}
            onClose={() => setContentsEdit(null)}
            onSave={(options) => {
              const { from, to } = contentsEdit
              setContentsEdit(null)
              rewrite(text.slice(0, from) + contentsBlock(options) + text.slice(to), from)
            }}
          />
        )}
        {indexEdit && (
          <IndexDialog
            initial={indexEdit.options}
            onClose={() => setIndexEdit(null)}
            onSave={(options) => {
              const { from, to } = indexEdit
              setIndexEdit(null)
              rewrite(text.slice(0, from) + indexBlock(options) + text.slice(to), from)
            }}
          />
        )}
        {boxEdit && (
          <BoxDialog
            initial={boxEdit.box?.style}
            onClose={() => setBoxEdit(null)}
            onRemove={
              boxEdit.box
                ? () => {
                    const box = boxEdit.box!
                    setBoxEdit(null)
                    rewrite(unwrapBox(text, box), box.from)
                  }
                : undefined
            }
            onSave={(style) => {
              setBoxEdit(null)
              const { box, from, to } = boxEdit
              if (box) {
                const head = boxStartLine(style)
                rewrite(
                  text.slice(0, box.from) + head + text.slice(box.headTo),
                  box.from + head.length
                )
                return
              }
              const out = wrapInBox(text, from, to, style, t('documents.boxSample'))
              rewrite(out.text, out.caret)
            }}
          />
        )}
        {tableEdit && (
          <TableDialog
            initial={tableEdit.value}
            sets={sets}
            templates={templates}
            project={meta}
            onClose={() => setTableEdit(null)}
            onSave={(md) => {
              setTableEdit(null)
              putBlock(md, tableEdit.from, tableEdit.to)
            }}
          />
        )}
        {setupEdit && narrow && (
          <PhoneOnlyDialog title={t('documents.setup')} onClose={() => setSetupEdit(null)} />
        )}
        {anatomyEdit && narrow && (
          <PhoneOnlyDialog title={t('documents.anatomy')} onClose={() => setAnatomyEdit(null)} />
        )}
        {setupEdit && !narrow && (
          <Suspense fallback={null}>
            <SetupDialog
              initial={setupEdit.value}
              sets={sets}
              templates={templates}
              project={meta}
              maxWidth={lineWidth}
              font={(settings.size * 0.88 * 25.4) / 72}
              fontFamily={docFontFamily(settings.font, variables)}
              display={(s) =>
                documentText(s, {
                  project: shownProject,
                  ...docInfo,
                  language: localization?.language,
                  sets,
                  assets,
                  styles,
                  variables
                })
              }
              onSave={(md) => {
                setSetupEdit(null)
                putBlock(md, setupEdit.from, setupEdit.to)
              }}
              onClose={() => setSetupEdit(null)}
            />
          </Suspense>
        )}
        {anatomyEdit && !narrow && (
          <InsertCardDialog
            anatomy
            initial={anatomyEdit.value}
            pageWidth={lineWidth}
            pageFont={(settings.size * 0.88 * 25.4) / 72}
            pageFamily={docFontFamily(settings.font, variables)}
            sets={sets}
            templates={templates}
            project={meta}
            onInsert={(md) => {
              setAnatomyEdit(null)
              putBlock(md, anatomyEdit.from, anatomyEdit.to)
            }}
            onClose={() => setAnatomyEdit(null)}
          />
        )}
        {cardEdit && (
          <InsertCardDialog
            edit={{ alt: cardEdit.alt, src: cardEdit.src }}
            sets={sets}
            templates={templates}
            project={meta}
            onInsert={(md) => {
              const edit = cardEdit
              setCardEdit(null)
              putBlock(md, edit.from, edit.to)
            }}
            onClose={() => setCardEdit(null)}
          />
        )}
        {pageFormat &&
          createPortal(
            <FormatDialog
              mode="text"
              initial={pageFormat.attrs}
              sample={pageFormat.sample}
              onApply={(attrs) => {
                setPageFormat(null)
                pageEditor.current?.release()
                pageEditor.current?.span(serializeAttrs(attrs) || null)
              }}
              onSaveStyle={
                saveStyle
                  ? (name, attrs) => {
                      saveStyle(name, serializeAttrs(attrs))
                      setPageFormat(null)
                      pageEditor.current?.release()
                      pageEditor.current?.span(`.${name}`)
                    }
                  : undefined
              }
              onClose={() => {
                setPageFormat(null)
                pageEditor.current?.release()
              }}
            />,
            document.body
          )}
        {addMenu && (
          <InsertMenu
            x={addMenu.x}
            y={addMenu.y}
            onInsert={(k) =>
              pageInsert(k, itemAt(items, Math.floor(addMenu.after), addMenu.after % 1 > 0))
            }
            onClose={() => setAddMenu(null)}
          />
        )}
        {inserting && (
          <InsertCardDialog
            sets={sets}
            templates={templates}
            project={meta}
            onInsert={(block, inline) => {
              setInserting(false)
              if (inline) insertInline(block)
              else insertBlock(block)
            }}
            onClose={() => setInserting(false)}
          />
        )}
      </section>
    </LocalizationContext.Provider>
  )
}
