import LibraryPiecesDialog from './LibraryPiecesDialog'
import { SendPieceContext } from './libraryPiece'
import { copiesColumn, isCopiesName } from '../../../shared/model/copies'
import WritingPanel from '../components/WritingPanel'
import { WriteLayerContext } from '../components/writing'
import type { Layer, TextLayer } from '../../../shared/model/template'
import {
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { IconEditorContext } from './iconEditor'
import { AllCardsContext, useBindContext } from '../render/assets'
import { bindCard, rowToCard, usesComponents, type ProjectCards } from '../../../shared/model/bind'
import InsertCardDialog from '../components/InsertCardDialog'
import { findCard, isMessage, parseCardRef } from '../../../shared/model/document'
import { projectSystem, systemOfSet, type ProjectMeta } from '../../../shared/model/system'
import { findLayer, findParent, patchLayer, resizeTemplate } from '../../../shared/model/edit'
import { useLayerNames } from './layerNames'
import type { LoadedSet } from '../../../shared/project'
import {
  backIsFront,
  hasNoBack,
  isStandee,
  kindOf,
  type ShapeKind,
  type Side,
  type Template
} from '../../../shared/model/template'
import { rebase, resolveTemplate } from '../../../shared/model/inherit'
import { walkLayers } from '../../../shared/model/normalize'
import { useOpenArea } from '../shell/openAreas'
import { useI18n } from '../i18n/context'
import Segmented from '../components/Segmented'
import Resizer from '../components/Resizer'
import { usePanelSide, usePanelWidth } from '../components/usePanelWidth'
import { GridIcon, ImageIcon, SetsIcon, SnapIcon } from '../components/icons'
import Menu, { type MenuItem } from '../components/Menu'
import AssetPicker from '../components/AssetPicker'
import { dragHasFiles, importDropped } from '../components/dropImages'
import Canvas from './Canvas'
import LayersPanel from './LayersPanel'
import PropertiesPanel from './PropertiesPanel'
import { commands } from './commands'
import { ResizeDialog } from './dialogs'
import { useEditor } from './useEditor'
import { DisplayContext } from './displayContext'
import { useScreenVideos } from '../videoScreen'
import type { VideoSpot } from '../../../shared/videoSpots'
import { pageEntries } from '../../../shared/model/pageIndex'

// il testo del documento di un livello si scrive con l'editor dei documenti, caricato quando serve
const LayerDocumentDialog = lazy(() => import('../components/LayerDocumentDialog'))

interface Props {
  template: Template
  /** Set che usano questo template: servono per l'anteprima con i dati */
  sets: LoadedSet[]
  /** Nome, autore e versione del progetto, per {project.name} e simili */
  projectName?: string | ProjectMeta
  /** Le cartelle condivise del progetto: da lì i pezzi della libreria; senza, il tasto non c'è */
  sharedFolders?: string[]
  /** Ogni modifica, con i dati per la cronologia del progetto (vedi EditorChange) */
  onChange(template: Template, change?: EditorChange): void
  /** Template base già risolto, se questo è derivato; null se il base manca */
  base?: Template | null
  /** Apre un altro template nell'editor */
  onOpen?(name: string): void
  /** Rende il derivato un template normale */
  onDetach?(): void
  /** Il template base e le sue varianti, se ne ha: si passa dall'uno all'altro */
  variants?: string[]
  /** Apre la finestra delle varianti */
  onVariants?(): void
  /** Rinomina, duplica, deriva, elimina: il menu ⋯ accanto al nome */
  menu?: MenuItem[]
  /** Lato e selezione da rimettere dopo un annulla dell'app; onRestored dice che è fatto */
  restore?: { side?: Side; selection?: string[] } | null
  onRestored?(): void
  /** Set (indice in `sets`) e riga da mostrare all'apertura, invece di nessun dato */
  initialPreview?: { set: number; row: number } | null
  /** Apre un set (indice in `sets`); row: la carta mostrata nell'anteprima, se è di quel set */
  onOpenSet?(set: number, row?: number): void
  /** Cambia la scelta di Dati (set e carta, o nessun dato): l'app la ricorda per il template */
  onPreviewChange?(preview: { set: number; row: number } | null): void
}

/** Una modifica dell'editor, per la cronologia del progetto */
export interface EditorChange {
  /** Le modifiche ravvicinate con la stessa chiave diventano un solo passo */
  key?: string
  /** Parte di un trascinamento: tutto il gesto è un passo, anche se dura a lungo */
  gesture?: boolean
  /** Lato e selezione prima della modifica: annullandola l'editor torna lì */
  side: Side
  selection: string[]
}

const NUDGE = 0.5
/** Sotto questa larghezza dell'editor (px) i pannelli si stringono per la tela */
const NARROW_EDITOR = 1100

export default function TemplateEditor({
  template,
  sets,
  projectName = '',
  sharedFolders,
  onChange,
  base = null,
  onOpen,
  onDetach,
  variants = [],
  onVariants,
  menu,
  restore = null,
  onRestored,
  initialPreview = null,
  onOpenSet,
  onPreviewChange
}: Props): React.JSX.Element {
  const { t } = useI18n()
  // in un derivato ogni modifica passa per le sue regole: si salvano solo le differenze
  const normalize = useMemo(() => (base ? (x: Template) => rebase(base, x) : undefined), [base])
  const [state, dispatch] = useEditor(template, normalize, restore)
  /** Misure nuove della carta, con le altre proprietà che cambiano insieme (forma ruotata) */
  const [resizing, setResizing] = useState<[number, number, Partial<Template>?] | null>(null)
  // un livello immagine nuovo nasce dalla scelta dell'immagine
  const [pickingImage, setPickingImage] = useState(false)
  const [pickingCard, setPickingCard] = useState(false)
  const cards = useContext(AllCardsContext)
  const [dropping, setDropping] = useState(false)
  /** Il livello di testo aperto nel pannello di scrittura, sotto la tela */
  const [writing, setWriting] = useState<{ id: string; fields: string[] } | null>(null)
  const [preview, setPreview] = useState<{ set: number; row: number } | null>(initialPreview)
  // la scelta di Dati resta al template: riaprendolo si rivede la stessa carta
  const previewChanged = useRef(onPreviewChange)
  useEffect(() => {
    previewChanged.current = onPreviewChange
  })
  useEffect(() => previewChanged.current?.(preview), [preview])
  const inheritedIds = useMemo(
    () => (base ? new Set(walkLayers([...base.front, ...base.back]).map((l) => l.id)) : null),
    [base]
  )
  // i video tutorial: il tipo di template nella schermata, il livello scelto nel pannello
  const kind = kindOf(state.template)
  useScreenVideos([
    'editor',
    ...(kind === 'board' ? (['kind.board'] as const) : []),
    ...(kind === 'tile' || kind === 'token' ? (['kind.tile'] as const) : []),
    ...(kind === 'die' ? (['kind.die'] as const) : []),
    ...(base ? (['derived'] as const) : [])
  ])
  useScreenVideos(layerVideos(state.template, state.side, state.selection), 1)
  const layerNames = useLayerNames()
  const cmd = commands(state, dispatch, (id) => !!inheritedIds?.has(id), layerNames)
  const inheritProblems = useMemo(
    () => (base ? resolveTemplate(base, state.template).problems : []),
    [base, state.template]
  )
  const [layersWidth, setLayersWidth] = usePanelWidth('layers.v2', 270)
  const [propsWidth, setPropsWidth] = usePanelWidth('properties.v2', 380)
  // in una finestra stretta i pannelli lasciano spazio alla tela: la larghezza scelta resta
  // ricordata e torna quando la finestra si allarga
  const editorRef = useRef<HTMLDivElement>(null)
  const [editorWidth, setEditorWidth] = useState(0)
  useEffect(() => {
    const el = editorRef.current
    if (!el) return undefined
    const ro = new ResizeObserver(() => setEditorWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // trascinato a mano il bordo di un pannello, vale la larghezza scelta anche se la finestra è stretta
  const [resized, setResized] = useState(false)
  const fitPanel = (w: number, min: number, share: number): number =>
    !resized && editorWidth > 0 && editorWidth < NARROW_EDITOR
      ? Math.min(w, Math.max(min, Math.round(editorWidth * share)))
      : w
  const layersShown = fitPanel(layersWidth, 170, 0.19)
  const propsShown = fitPanel(propsWidth, 280, 0.3)
  const [layersSide, toggleLayersSide] = usePanelSide('layers', 'left')
  const [propsSide, togglePropsSide] = usePanelSide('properties', 'right')

  // le modifiche risalgono subito all'app: le anteprime dei set le mostrano prima del salvataggio.
  // Si confronta con l'ultimo template mandato, non con quello iniziale: annullando fino al
  // punto di partenza l'app deve ricevere anche quello, altrimenti salverebbe la versione modificata
  const sent = useRef(template)
  useEffect(() => {
    if (state.template === sent.current) return
    sent.current = state.template
    onChange(state.template, {
      key: state.gesture ? `gesture:${state.gestureId}` : (state.lastKey ?? undefined),
      gesture: !!state.gesture,
      side: state.before.side,
      selection: state.before.selection
    })
    // conta solo il template: gli altri campi cambiano insieme a lui
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.template, onChange])
  // il template cambiato dall'app (annulla, ripristina) entra nell'editor senza essere un passo
  useEffect(() => {
    if (template === sent.current) return
    sent.current = template
    dispatch({ type: 'load', template, side: restore?.side, selection: restore?.selection })
  }, [template, dispatch, restore])
  // lato e selezione rimessi (all'apertura o con il template annullato): non servono più
  useEffect(() => {
    if (restore) onRestored?.()
  }, [restore, onRestored])

  // la tastiera: le scorciatoie usano Cmd su macOS e Ctrl altrove. Le lettere senza modificatori
  // aggiungono un livello: testo, rettangolo, ellisse, immagine, griglia, valore
  const TOOL_KEYS = ['t', 'r', 'e', 'i', 'g', 'v', 'p']
  const onKey = (e: KeyboardEvent): void => {
    const mod = e.metaKey || e.ctrlKey
    const k = e.key.toLowerCase()
    // ⌘S lo gestisce l'app: salva tutto
    if (mod && k === 's') return
    const target = e.target as HTMLElement
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
    const layers = state.template[state.side]
    // ⌘Z e ⌘Y li gestisce l'app: la cronologia è una sola per tutto il progetto
    if (mod && (k === 'z' || k === 'y')) return
    else if (mod && k === 'd') cmd.duplicate()
    else if (mod && k === 'f')
      document.querySelector<HTMLInputElement>('.prop-search input')?.select()
    else if (mod && k === 'g') {
      if (e.shiftKey) cmd.ungroup()
      else cmd.group()
    } else if (mod && k === 'a') {
      const scope = state.scope ? findLayer(layers, state.scope) : null
      const list = scope?.type === 'group' ? scope.children : layers
      dispatch({ type: 'select', ids: list.map((l) => l.id) })
    } else if (k === 'delete' || k === 'backspace') cmd.remove()
    else if (k === 'escape') {
      if (state.scope) {
        const parent = findParent(layers, state.scope)?.id ?? null
        dispatch({ type: 'select', ids: [state.scope], scope: parent })
      } else dispatch({ type: 'select', ids: [] })
    } else if (k.startsWith('arrow')) {
      const d = e.shiftKey ? NUDGE * 10 : NUDGE
      const [dx, dy] = {
        arrowleft: [-d, 0],
        arrowright: [d, 0],
        arrowup: [0, -d],
        arrowdown: [0, d]
      }[k] ?? [0, 0]
      cmd.nudge(dx, dy)
    } else if (!mod && !e.altKey && TOOL_KEYS.includes(k)) {
      // il retro della pedina è il fronte specchiato: non ha livelli suoi
      if ((isStandee(state.template) || backIsFront(state.template)) && state.side === 'back')
        return
      if (k === 't') cmd.add('text')
      else if (k === 'r') cmd.add('shape', 'rect')
      else if (k === 'e') cmd.add('shape', 'ellipse')
      else if (k === 'i') setPickingImage(true)
      else if (k === 'g') cmd.add('grid')
      else if (k === 'p') cmd.add('snap')
      else cmd.add('value')
    } else return
    e.preventDefault()
  }
  // copia, taglia e incolla passano dagli appunti del sistema: i livelli si incollano anche in un
  // altro template o in un'altra finestra. Gli eventi arrivano sia dalla tastiera sia dal menu Modifica
  const onClipboard = (e: ClipboardEvent): void => {
    const target = e.target as HTMLElement
    if (target.closest?.('input, textarea, select, [role="dialog"]')) return
    if (e.type === 'paste') {
      if (cmd.paste(e.clipboardData?.getData('text/plain') ?? '')) e.preventDefault()
      return
    }
    // con del testo selezionato nella pagina vale la copia normale
    if (window.getSelection()?.toString()) return
    const text = cmd.copy()
    if (!text) return
    e.clipboardData?.setData('text/plain', text)
    e.preventDefault()
    if (e.type === 'cut') cmd.remove()
  }
  // si riregistrano a ogni render per leggere lo stato corrente
  useEffect(() => {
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
  })

  const previewSet = preview ? sets[preview.set] : null
  const bindCtx = useBindContext()
  const display = useMemo(() => {
    const data = previewSet?.data
    const row = data?.rows[preview?.row ?? -1]
    // senza riga si applicano i soli valori del template: le formule mostrano il risultato
    const card =
      data && row
        ? rowToCard(data.headers, row, copiesColumn(previewSet))
        : { fields: {}, amount: 1 }
    const system = previewSet
      ? {
          ...systemOfSet(projectName, previewSet),
          ...(row ? { number: (preview?.row ?? 0) + 1 } : {})
        }
      : projectSystem(projectName)
    return bindCard(state.template, card, { ...bindCtx, system })
  }, [state.template, previewSet, preview?.row, projectName, bindCtx])

  const displayInfo = useMemo(
    () => ({
      template: display.template,
      sheets: sets.flatMap((s) => (s.data ? [s.data] : []))
    }),
    [display, sets]
  )

  // ogni strumento ha l'icona e il nome; le forme stanno in un menu
  const tool = (
    icon: React.ReactNode,
    label: string,
    title: string,
    run: () => void
  ): React.JSX.Element => (
    <button key={label} className="tool labelled" title={title} onClick={run}>
      <span className="tool-icon">{icon}</span>
      <span className="tool-label">{label}</span>
    </button>
  )
  const shapeItems: MenuItem[] = (
    ['rect', 'ellipse', 'polygon', 'star', 'line'] as ShapeKind[]
  ).map((s) => ({
    label: t(`tool.${s}` as Parameters<typeof t>[0]),
    onClick: () => cmd.add('shape', s)
  }))
  const sameBack = backIsFront(state.template) && state.side === 'back'
  const mirroredBack = (isStandee(state.template) || sameBack) && state.side === 'back'
  // una faccia di dado non ha retro: l'editor resta sul fronte
  const iconEditor = useContext(IconEditorContext)
  const frontOnly = iconEditor || hasNoBack(state.template)
  useEffect(() => {
    if (frontOnly && state.side === 'back') dispatch({ type: 'side', side: 'front' })
  }, [frontOnly, state.side, dispatch])
  const [moreTools, setMoreTools] = useOpenArea('editorTools')
  // la finestra dei pezzi della libreria: per mandarne uno o per inserirne uno
  const [piecesOpen, setPiecesOpen] = useState<'send' | 'insert' | null>(null)
  const sendPiece = useMemo(
    () => (sharedFolders ? () => setPiecesOpen('send') : null),
    [sharedFolders]
  )
  const usedKinds = new Set(
    walkLayers([...state.template.front, ...state.template.back]).map((l) => l.type)
  )
  const toolButtons = (
    <>
      {tool('T', t('tool.short.text'), t('tool.text'), () => cmd.add('text'))}
      {tool(<ImageIcon />, t('tool.short.image'), t('tool.image'), () => setPickingImage(true))}
      <Menu
        className="tool labelled"
        title={t('tool.shapes')}
        label={
          <>
            <span className="tool-icon">{SHAPE_ICONS.rect}</span>
            <span className="tool-label">{t('tool.short.shapes')} ▾</span>
          </>
        }
        items={shapeItems}
      />
      {/* griglia, valore e punti di aggancio stanno in un tasto che si apre; quelli che il
          template usa già restano in vista */}
      {(moreTools || usedKinds.has('grid')) &&
        tool(<GridIcon />, t('tool.short.grid'), t('tool.grid'), () => cmd.add('grid'))}
      {(moreTools || usedKinds.has('value')) &&
        tool('#', t('tool.short.value'), t('tool.value'), () => cmd.add('value'))}
      {cards &&
        (moreTools || usesComponents([], [state.template])) &&
        tool(<SetsIcon />, t('tool.short.component'), t('tool.component'), () =>
          setPickingCard(true)
        )}
      {(moreTools || usedKinds.has('snap')) &&
        tool(<SnapIcon />, t('tool.short.snap'), t('tool.snap'), () => cmd.add('snap'))}
      {sharedFolders &&
        moreTools &&
        tool('⧉', t('tool.short.pieces'), t('tool.pieces'), () => setPiecesOpen('insert'))}
      <button
        className="tool area-toggle"
        aria-expanded={moreTools}
        title={t(moreTools ? 'tool.lessHint' : 'tool.moreHint')}
        onClick={() => setMoreTools(!moreTools)}
      >
        {moreTools ? '‹' : '›'}
      </button>
    </>
  )

  // apre il set per vedere la modifica su tutte le carte: con più set si sceglie quale.
  // Il set dell'anteprima si apre sulla carta mostrata
  const openSet = (i: number): void =>
    onOpenSet?.(i, preview?.set === i && previewSet?.data ? preview.row : undefined)
  const openSetLabel = (
    <>
      <SetsIcon /> {t('editor.openSet')}
    </>
  )
  const openSetButton =
    sets.length > 1 ? (
      <Menu
        className="open-set"
        title={t('editor.openSetChoose')}
        label={<>{openSetLabel} ▾</>}
        items={sets.map((s, i) => ({ label: s.name, onClick: () => openSet(i) }))}
      />
    ) : (
      <button
        className="open-set"
        disabled={!sets.length}
        title={
          sets.length ? t('editor.openSetHint', { name: sets[0].name }) : t('editor.openSetNone')
        }
        onClick={() => openSet(0)}
      >
        {openSetLabel}
      </button>
    )

  // i pannelli stanno a sinistra o a destra della tela, anche entrambi sullo stesso lato
  const layersPanel = (
    <SendPieceContext.Provider value={sendPiece}>
      <LayersPanel
        state={state}
        dispatch={dispatch}
        cmd={cmd}
        width={layersShown}
        side={layersSide}
        onToggleSide={toggleLayersSide}
        base={base}
      />
    </SendPieceContext.Provider>
  )
  // il pannello di scrittura: il testo del livello formattato, sotto la tela che resta visibile
  const writingSide = writing
    ? findLayer(state.template.front, writing.id)
      ? 'front'
      : findLayer(state.template.back, writing.id)
        ? 'back'
        : null
    : null
  const closeWriting = useCallback(() => setWriting(null), [])
  const writingLayer =
    writing && writingSide ? findLayer(state.template[writingSide], writing.id) : null
  const writingPanel =
    writing && writingSide && writingLayer?.type === 'text' && writingLayer.blocks ? (
      // il testo del documento si scrive come un documento semplice, sopra tutta la finestra
      <Suspense fallback={null}>
        <LayerDocumentDialog
          layer={writingLayer}
          pages={
            state.template.kind === 'page'
              ? {
                  entries: (previewSet ?? sets[0])?.data
                    ? pageEntries((previewSet ?? sets[0])!.data!, state.template)
                    : [],
                  page: (preview?.row ?? 0) + 1
                }
              : undefined
          }
          title={t('write.layerTitle', { layer: writingLayer.name })}
          text={writingLayer.text}
          onChange={(text) =>
            dispatch({
              type: 'change',
              template: patchLayer(state.template, writingSide, writing.id, { text }),
              key: `${writing.id}.text`
            })
          }
          onClose={closeWriting}
        />
      </Suspense>
    ) : writing && writingSide && writingLayer?.type === 'text' ? (
      <WritingPanel
        title={t('write.layerTitle', { layer: writingLayer.name })}
        value={(writingLayer as TextLayer).text}
        fields={writing.fields}
        onChange={(text) =>
          dispatch({
            type: 'change',
            template: patchLayer(state.template, writingSide, writing.id, { text }),
            key: `${writing.id}.text`
          })
        }
        onClose={closeWriting}
      />
    ) : null
  const propsPanel = (
    <SendPieceContext.Provider value={sendPiece}>
      <WriteLayerContext.Provider value={(id, fields) => setWriting({ id, fields })}>
        <DisplayContext.Provider value={displayInfo}>
          <PropertiesPanel
            width={propsShown}
            state={state}
            dispatch={dispatch}
            cmd={cmd}
            sheets={sets.flatMap((s) =>
              s.data ? [{ set: s.name, headers: s.data.headers, rows: s.data.rows }] : []
            )}
            onResize={(w, h, patch) => setResizing([w, h, patch])}
            side={propsSide}
            onToggleSide={togglePropsSide}
            base={base}
          />
        </DisplayContext.Provider>
      </WriteLayerContext.Provider>
    </SendPieceContext.Provider>
  )
  const panels = [
    {
      key: 'layers',
      side: layersSide,
      el: layersPanel,
      width: layersShown,
      setWidth: (w: number) => {
        setResized(true)
        setLayersWidth(w)
      },
      min: 160
    },
    {
      key: 'properties',
      side: propsSide,
      el: propsPanel,
      width: propsShown,
      setWidth: (w: number) => {
        setResized(true)
        setPropsWidth(w)
      },
      min: 260
    }
  ]
  const withResizer = (p: (typeof panels)[number]): React.JSX.Element[] => {
    const resizer = (
      <Resizer
        key={`${p.key}-resizer`}
        width={p.width}
        onChange={p.setWidth}
        edge={p.side}
        min={p.min}
      />
    )
    const panel = <Fragment key={p.key}>{p.el}</Fragment>
    return p.side === 'left' ? [panel, resizer] : [resizer, panel]
  }
  const left = panels.filter((p) => p.side === 'left').flatMap(withResizer)
  const right = panels.filter((p) => p.side === 'right').flatMap(withResizer)

  return (
    <div className="editor" ref={editorRef}>
      <div className="editor-toolbar">
        {/* il nome del template sta nell'intestazione del componente */}
        {menu && <Menu className="more-button" label="⋯" title={t('app.more')} items={menu} />}
        {variants.length > 0 && (
          <span className="variant-switch" role="group" aria-label={t('variants.switch')}>
            {variants.map((n, i) => (
              <button
                key={n}
                className={'variant-chip' + (n === state.template.name ? ' on' : '')}
                aria-pressed={n === state.template.name}
                title={i === 0 ? t('variants.baseHint') : t('variants.openHint')}
                onClick={() => n !== state.template.name && onOpen?.(n)}
              >
                {n}
              </button>
            ))}
            <button className="small-btn" title={t('variants.menuHint')} onClick={onVariants}>
              {t('variants.menu')}
            </button>
          </span>
        )}
        {state.template.extends && !(state.template.variant && variants.length) && (
          <span className="derived-from">
            {t('inherit.derivedFrom')}{' '}
            <button
              className="link"
              title={t('inherit.openBase')}
              onClick={() => onOpen?.(state.template.extends!)}
            >
              {state.template.extends}
            </button>
            <button className="small-btn" title={t('inherit.detachHint')} onClick={onDetach}>
              {t('inherit.detach')}
            </button>
          </span>
        )}
        <div
          className="tool-group"
          // il retro della pedina si ricava dal fronte: lì non si aggiungono livelli
          style={mirroredBack ? { pointerEvents: 'none', opacity: 0.4 } : undefined}
        >
          {toolButtons}
        </div>
        {!frontOnly && (
          <Segmented<Side>
            value={state.side}
            options={[
              ['front', t('preview.front'), t('tip.front')],
              ['back', t('preview.back'), t('tip.back')]
            ]}
            onChange={(side) => dispatch({ type: 'side', side })}
          />
        )}
        <span className="spacer" />
        {/* la scelta della carta e "Apri set" vanno a capo insieme */}
        <span className="preview-data-group">
          <label className="muted preview-data">
            {t('editor.previewData')}{' '}
            <select
              value={preview ? String(preview.set) : ''}
              onChange={(e) =>
                setPreview(e.target.value === '' ? null : { set: Number(e.target.value), row: 0 })
              }
            >
              <option value="">{t('editor.previewNone')}</option>
              {sets.map((s, i) => (
                <option key={s.name} value={i} disabled={!s.data?.rows.length}>
                  {s.name}
                </option>
              ))}
            </select>
            {preview && previewSet?.data && (
              <select
                value={preview.row}
                onChange={(e) => setPreview({ ...preview, row: Number(e.target.value) })}
              >
                {previewSet.data.rows.map((r, i) => (
                  <option key={i} value={i}>
                    {rowLabel(previewSet.data!.headers, r, i)}
                  </option>
                ))}
              </select>
            )}
          </label>
          {onOpenSet && openSetButton}
        </span>
      </div>
      <div className="editor-body">
        {left}
        <div
          className={'editor-center' + (dropping ? ' dropping' : '')}
          onDragOver={(e) => {
            if (!dragHasFiles(e)) return
            e.preventDefault()
            setDropping(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropping(false)
          }}
          onDrop={async (e) => {
            if (!dragHasFiles(e)) return
            e.preventDefault()
            setDropping(false)
            // ogni immagine lasciata cadere diventa un livello immagine
            cmd.addImages(await importDropped(e))
          }}
        >
          <Canvas state={state} display={display.template} dispatch={dispatch} />
          {writingPanel && <div className="editor-write">{writingPanel}</div>}
          {mirroredBack && (
            <div className="canvas-problems standee-note">
              <div>{t(sameBack ? 'editor.tokenBack' : 'editor.standeeBack')}</div>
            </div>
          )}
          {(display.problems.length > 0 ||
            inheritProblems.length > 0 ||
            (state.template.extends && !base)) && (
            <div className="canvas-problems">
              {state.template.extends && !base && (
                <div>{t('inherit.baseMissing', { base: state.template.extends })}</div>
              )}
              {[...inheritProblems, ...display.problems].map((p, i) => (
                <div key={i}>{t(p)}</div>
              ))}
            </div>
          )}
        </div>
        {right}
      </div>
      {pickingCard && cards && (
        <InsertCardDialog
          pick=""
          bare
          sets={cards.sets}
          templates={cards.templates}
          project={cards.project ?? ''}
          onInsert={(ref) => {
            setPickingCard(false)
            const src = `card:${ref.replace(/([?&])width=[^&]*&?/i, '$1').replace(/[?&]$/, '')}`
            cmd.add('image', undefined, {
              src,
              fit: 'contain',
              ...componentFrame(state.template, src, cards)
            } as Partial<Layer>)
          }}
          onClose={() => setPickingCard(false)}
        />
      )}
      {piecesOpen && sharedFolders && (
        <LibraryPiecesDialog
          mode={piecesOpen}
          folders={sharedFolders}
          selection={cmd.copy()}
          suggested={
            state.selection.length === 1
              ? (findLayer(state.template[state.side], state.selection[0])?.name ?? '')
              : ''
          }
          onInsert={(text) => cmd.paste(text)}
          onClose={() => setPiecesOpen(null)}
        />
      )}
      {pickingImage && (
        <AssetPicker
          value=""
          extras="variables"
          onPick={(src) => cmd.add('image', undefined, { src })}
          onComponent={
            cards
              ? () => {
                  setPickingImage(false)
                  setPickingCard(true)
                }
              : undefined
          }
          onSkip={() => {
            setPickingImage(false)
            cmd.add('image')
          }}
          onClose={() => setPickingImage(false)}
        />
      )}
      {resizing && (
        <ResizeDialog
          from={[state.template.width, state.template.height]}
          to={[resizing[0], resizing[1]]}
          onClose={() => setResizing(null)}
          onChoose={(mode) => {
            dispatch({
              type: 'change',
              template: {
                ...resizeTemplate(state.template, resizing[0], resizing[1], mode),
                ...resizing[2]
              }
            })
            setResizing(null)
          }}
        />
      )}
    </div>
  )
}

const SHAPE_ICONS: Record<string, string> = {
  rect: '■',
  ellipse: '●',
  polygon: '⬢',
  star: '★',
  line: '╱'
}

/** Etichetta di una riga: il primo campo non vuoto oltre a amount */
function rowLabel(headers: string[], row: string[], i: number): string {
  const idx = headers.findIndex((h, j) => !isCopiesName(h) && !h.includes('.') && row[j]?.trim())
  return `${i + 1}. ${idx >= 0 ? row[idx].slice(0, 30) : ''}`
}

/** I video del livello scelto nell'editor (più livelli: allineare e distribuire) */
function layerVideos(template: Template, side: Side, selection: string[]): VideoSpot[] {
  const out: VideoSpot[] = []
  if (selection.length > 1) out.push('multi')
  else if (selection.length === 1) {
    const layer = findLayer(side === 'back' ? template.back : template.front, selection[0])
    if (layer?.type === 'text') out.push('layer.text')
    else if (layer?.type === 'image') out.push('layer.image')
    else if (layer?.type === 'shape') out.push('layer.shape')
    else if (layer?.type === 'value') out.push('layer.value')
    else if (layer?.type === 'grid') out.push('layer.grid', 'cellRules')
    else if (layer?.type === 'group') out.push('layer.group')
    else if (layer?.type === 'snap') out.push('layer.snap')
  }
  if (side === 'back') out.push('back')
  return out
}

/**
 * Riquadro di un livello nuovo che mostra un componente: con le proporzioni della carta, largo
 * metà del template (o alto metà, se la carta è più alta che larga), al centro
 */
function componentFrame(
  t: Template,
  src: string,
  cards: ProjectCards
): { x: number; y: number; w: number; h: number } | undefined {
  const ref = parseCardRef(src)
  if (isMessage(ref)) return undefined
  const found = findCard(ref, cards.sets)
  if (isMessage(found)) return undefined
  const tpl = cards.templates.find((x) => x.name === found.set.template)
  if (!tpl || tpl.width <= 0 || tpl.height <= 0) return undefined
  const k = Math.min((t.width * 0.5) / tpl.width, (t.height * 0.5) / tpl.height)
  const w = tpl.width * k
  const h = tpl.height * k
  return { x: (t.width - w) / 2, y: (t.height - h) / 2, w, h }
}
