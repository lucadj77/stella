import {
  FACES_GAP,
  FIGURES_GAP,
  overlapOf,
  boxContents,
  contentsText,
  tileWidth,
  type ContentsEntry
} from '../../../shared/model/boxContents'
import ItemArt from './ItemArt'
import { projectMeta, type ProjectMeta } from '../../../shared/model/system'
import {
  Fragment,
  memo,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import type { LoadedSet } from '../../../shared/project'
import type { HAlign, Template } from '../../../shared/model/template'
import { resolveAsset } from '../../../shared/model/assets'
import {
  imageVariable,
  palette,
  resolveColor,
  type Variables
} from '../../../shared/model/variables'
import { msg } from '../../../shared/messages'
import { cellBorders, cellImageKey, cellParts } from '../../../shared/model/docTable'
import type { BoxStyle, DocBox } from '../../../shared/model/docBox'
import { WRAP_WIDTH } from '../../../shared/model/setup'
import AnatomyDiagram from './AnatomyDiagram'
import SetupDiagram from './SetupDiagram'
import { setupView, setupWithText } from './setupGeometry'
import { useBoundCard } from './useBoundCard'
import { pageBreaks } from './pageBreaks'
import { flowSplits, useFlowVersion } from './flowStore'
import { docFontFamily } from './docFont'
import {
  anatomyCardSource,
  DOC_PAGES,
  documentSettings,
  documentText,
  figureAlign,
  headingAttrs,
  blockWrap,
  imageProblem,
  captionOnTop,
  cardRefSource,
  isCardSource,
  parseDocument,
  splitImageSource,
  type DocBlock,
  type DocLayerBox,
  type DocSettings,
  type DocumentContext
} from '../../../shared/model/document'
import { useI18n } from '../i18n/context'
import CardSvg from './CardSvg'
import Edged from './Edged'
import {
  ICON_EM,
  inlineImageIndex,
  inlineImageKey,
  inlineImages,
  type InlineHeight
} from '../../../shared/model/docInline'
import { MarkupInline } from './MarkupText'
import { headingTextStyle } from './textStyle'
import {
  AssetsContext,
  InlineFigureContext,
  LocalizationContext,
  PageIndexContext,
  StylesContext,
  VariablesContext,
  assetUrl
} from './assets'
import type { Localization } from '../../../shared/model/language'
import { indexEntries, resolvePageRefs } from '../../../shared/model/pageIndex'

// Anteprima di un documento del progetto (model/document.ts): il Markdown come una pagina, con il
// markup di Stella nel testo e le carte disegnate dal progetto, come nell'esportazione.

/** Pixel per millimetro: le carte si vedono alla loro misura vera (96 punti per pollice) */
export const DOC_UNIT = 96 / 25.4
/** mm in un punto tipografico */
const PT = 25.4 / 72

interface Props {
  text: string
  project: string | ProjectMeta
  sets: LoadedSet[]
  templates: Template[]
  /** Riduzione della pagina per farla stare nello spazio, 1 alla misura vera */
  zoom?: number
  /** Segna dove cominciano le pagine del PDF */
  pages?: boolean
  /**
   * La pagina si può rimpicciolire o segnare le pagine: resta sempre nel contenitore, così non
   * si ricrea quando cambiano zoom o pagine
   */
  scalable?: boolean
  /** Posizione nel testo del blocco su cui si è fatto clic */
  onPick?(from: number): void
  /**
   * Il blocco che si sta scrivendo sulla pagina (PageTextEditor): al posto del suo testo, o di
   * quello della voce `part` di un elenco, c'è il campo che `render` restituisce
   */
  /** Il testo del documento vuoto quando si può scrivere sulla pagina */
  emptyHint?: string
  edit?: PageEdit
  /** Lingua delle carte del documento (documentLocalization); nessuna per la principale */
  localization?: Localization
  /**
   * Il testo di un livello (TextLayer.blocks): la pagina è larga come il riquadro, senza margini,
   * con le sue impostazioni; una riga segna dove il riquadro finisce
   */
  box?: DocLayerBox
}

/** Il blocco che si scrive sulla pagina e il campo da mettere al posto del suo testo */
export interface PageEdit {
  from: number
  part: number
  render(
    tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'blockquote' | 'span',
    style?: React.CSSProperties
  ): React.ReactNode
}

/** Autore e versione per il contesto del documento, solo se ci sono */
function docMeta(m: ProjectMeta): Pick<DocumentContext, 'author' | 'version'> {
  return { ...(m.author ? { author: m.author } : {}), ...(m.version ? { version: m.version } : {}) }
}

const cardProjects = new WeakMap<DocumentContext, ProjectMeta>()

/** Il progetto per le carte del documento, sempre lo stesso oggetto per lo stesso contesto */
function cardProject(ctx: DocumentContext): ProjectMeta {
  let m = cardProjects.get(ctx)
  if (!m) {
    m = { name: ctx.project ?? '', author: ctx.author, version: ctx.version }
    cardProjects.set(ctx, m)
  }
  return m
}

/** Lo stile della pagina dalle impostazioni in testa al documento */
function pageStyle(s: DocSettings, variables: DocumentContext['variables']): React.CSSProperties {
  const pal = palette(variables)
  const family = (f: string): string | undefined => docFontFamily(f, variables)
  return {
    width: `${DOC_PAGES[s.page][0]}mm`,
    padding: `${s.margin}mm`,
    fontFamily: family(s.font),
    fontSize: `${s.size}pt`,
    lineHeight: s.lineHeight,
    textAlign: s.align,
    color: resolveColor(s.color, pal),
    ['--doc-heading-font' as string]: family(s.headingFont) ?? 'inherit',
    ['--doc-heading-color' as string]: s.headingColor
      ? resolveColor(s.headingColor, pal)
      : 'inherit',
    ['--doc-spacing' as string]: `${s.paragraphSpacing}pt`
  }
}

export default function DocumentPreview({
  text,
  project,
  sets,
  templates,
  zoom = 1,
  pages = false,
  scalable = false,
  onPick,
  edit,
  localization,
  emptyHint,
  box
}: Props): React.JSX.Element {
  const { t } = useI18n()
  const assets = useContext(AssetsContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const ctx = useMemo<DocumentContext>(
    () => ({
      ...docMeta(projectMeta(project)),
      project: localization?.project ?? projectMeta(project).name,
      language: localization?.language,
      sets,
      assets,
      styles,
      variables
    }),
    [project, sets, assets, styles, variables, localization]
  )
  const blocks = useMemo(() => parseDocument(text), [text])
  const ownSettings = useMemo(() => documentSettings(text).settings, [text])
  const settings = box?.settings ?? ownSettings
  const pageWidth = box ? box.width : DOC_PAGES[settings.page][0]
  const page = useRef<HTMLDivElement>(null)
  const scaled = scalable || zoom !== 1 || pages || !!box
  const height = usePageHeight(page, scaled)
  const sizedFlow = !!box?.flow && !box.blockChain
  const flowW = box?.width
  const flowH = box?.height
  const flowSize = useMemo<[number, number] | undefined>(
    () => (sizedFlow && flowW && flowH ? [flowW, flowH] : undefined),
    [sizedFlow, flowW, flowH]
  )
  const blockBreaks = useBlockBreaks(page, box?.blockChain, text)
  const breaks = usePageBreaks(
    page,
    (pages && !box) || !!flowSize,
    settings,
    text,
    scaled,
    flowSize
  )
  // con lo zoom la pagina si impagina a grandezza vera e poi si rimpicciolisce (transform): con
  // `zoom` il testo si impaginerebbe con i caratteri più piccoli, e su alcuni sistemi le righe
  // andrebbero a capo in punti diversi dal PDF
  const sheet = (
    <div
      className="doc-page"
      ref={page}
      style={{
        ...pageStyle(settings, variables),
        ...(box ? { width: `${box.width}mm`, padding: 0, minHeight: `${box.height}mm` } : {}),
        ...(scaled ? { transform: `scale(${zoom})` } : {})
      }}
    >
      {!blocks.length && (
        <p className={emptyHint ? 'muted doc-empty-start' : 'muted'}>
          {emptyHint ?? t('documents.empty')}
        </p>
      )}
      <DocumentBlocks
        blocks={blocks}
        ctx={ctx}
        templates={templates}
        settings={settings}
        width={box ? box.width : DOC_PAGES[settings.page][0] - 2 * settings.margin}
        onPick={onPick}
        edit={edit}
      />
    </div>
  )
  return (
    // le carte del documento si disegnano nella sua lingua, non in quella scelta nell'app
    <LocalizationContext.Provider value={localization}>
      {scaled ? (
        <div
          className="page-sheet"
          style={{
            width: pageWidth * DOC_UNIT * zoom,
            height: height * zoom
          }}
        >
          {sheet}
          {box && !box.flow && height > 0 && (
            <div
              className="page-break-mark box-end-mark"
              style={{ top: `${((box.height * DOC_UNIT) / height) * 100}%` }}
            >
              <span>{t('docLayer.boxEnd')}</span>
            </div>
          )}
          {box?.flow &&
            (box.blockChain ? blockBreaks : breaks).map((y, i) => (
              <div key={i} className="page-break-mark box-end-mark" style={{ top: `${y * 100}%` }}>
                <span>
                  {box.pages?.[i + 1]
                    ? t('documents.pageNumber', { n: box.pages[i + 1] })
                    : box.firstPage
                      ? t('documents.pageNumber', { n: box.firstPage + i + 1 })
                      : t('docLayer.flowPage', { n: i + 2 })}
                </span>
              </div>
            ))}
          {pages &&
            !box &&
            breaks.map((y, i) => (
              <div key={i} className="page-break-mark" style={{ top: `${y * 100}%` }}>
                <span>{t('documents.pageNumber', { n: i + 2 })}</span>
              </div>
            ))}
        </div>
      ) : (
        sheet
      )}
    </LocalizationContext.Provider>
  )
}

/** I blocchi del documento, uno sotto l'altro: la pagina del documento o un livello di testo */
export function DocumentBlocks({
  blocks,
  ctx,
  templates,
  settings,
  width,
  onPick,
  edit
}: {
  blocks: DocBlock[]
  ctx: DocumentContext
  templates: Template[]
  settings: DocSettings
  /** Larghezza della riga di testo, in mm */
  width: number
  onPick?(from: number): void
  edit?: PageEdit
}): React.ReactNode {
  const variables = useContext(VariablesContext)
  return groups(blocks).map(({ box, items }) => {
    /* chiave per posizione: scrivendo prima di una carta la carta non si ridisegna */
    const list = items.map(({ block: b, k }) => (
      <Fragment key={`${k}:${b.kind}`}>
        {/* un blocco a lato dopo <!-- clear -->: scende lui, e con lui il testo che segue */}
        {!box && b.clear && blockWrap(b) && <div className="doc-clear" />}
        <div
          className={blockClass(b, k === items[0].k)}
          data-from={b.from}
          onClick={(e) => {
            // un clic su un collegamento o una selezione di testo non sposta il cursore
            // dentro una carta (testo con le funzioni avanzate) il clic resta alla carta, che si
            // seleziona
            if (!onPick || !window.getSelection()?.isCollapsed) return
            e.stopPropagation()
            onPick(b.from)
          }}
        >
          <Block
            block={b}
            ctx={ctx}
            templates={templates}
            settings={settings}
            width={width}
            edit={edit?.from === b.from ? edit : undefined}
          />
        </div>
      </Fragment>
    ))
    return box ? (
      <Fragment key={`box:${items[0].k}`}>
        {box.style.wrap && items[0].block.clear && <div className="doc-clear" />}
        <div
          className={boxClass(box, items[0].block)}
          style={boxStyle(box.style, variables)}
          data-box-from={box.from}
        >
          {list}
        </div>
      </Fragment>
    ) : (
      list
    )
  })
}

/** L'altezza della pagina senza zoom, che cresce col testo */
/**
 * Testo che continua su pagine di misura diversa: dove comincia ogni pagina dopo la prima, come
 * frazione dell'altezza della pagina dell'editor. Il primo blocco di ogni pagina lo dice il disegno
 * del documento (flowStore); qui si cerca lo stesso blocco sulla pagina che si scrive.
 */
function useBlockBreaks(
  page: React.RefObject<HTMLDivElement | null>,
  chain: string | undefined,
  text: string
): number[] {
  const version = useFlowVersion()
  const [ys, setYs] = useState<number[]>([])
  useEffect(() => {
    const el = page.current
    if (!el || !chain) return undefined
    const measure = (): void => {
      const starts = flowSplits(chain) ?? []
      const box = el.getBoundingClientRect()
      if (!box.height) return
      const own = [...el.querySelectorAll<HTMLElement>('[data-from]')].filter(
        (b) => b.parentElement?.closest('.doc-page, .doc-layer') === el
      )
      const next = starts
        .slice(1)
        .map((i) => own[i])
        .filter((b): b is HTMLElement => !!b)
        .map((b) => (b.getBoundingClientRect().top - box.top) / box.height)
      setYs((old) => (old.join() === next.join() ? old : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [page, chain, text, version])
  return ys
}

function usePageHeight(page: React.RefObject<HTMLDivElement | null>, scaled: boolean): number {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const el = page.current
    if (!el) return undefined
    // una pagina tolta dalla finestra misura 0: non è più quella da seguire
    const observer = new ResizeObserver(() => {
      if (el.isConnected) setHeight(el.offsetHeight)
    })
    // la prima misura arriva subito, appena si osserva; la pagina cambia passando dal contenitore
    observer.observe(el)
    return () => observer.disconnect()
  }, [page, scaled])
  return height
}

/**
 * Le interruzioni di pagina del PDF sull'anteprima: si rimisurano poco dopo l'ultima modifica e
 * quando la pagina cambia altezza (una carta o un'immagine che finisce di caricarsi).
 */
function usePageBreaks(
  page: React.RefObject<HTMLDivElement | null>,
  on: boolean,
  settings: DocSettings,
  text: string,
  scaled: boolean,
  size?: [number, number]
): number[] {
  const [breaks, setBreaks] = useState<number[]>([])
  useEffect(() => {
    const el = page.current
    // spente, non si mostrano: quelle vecchie restano finché non si rimisura
    if (!on || !el) return undefined
    let timer = 0
    const measure = (): void => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (!el.isConnected) return
        const next = pageBreaks(el, settings, size)
        setBreaks((old) =>
          old.length === next.length && old.every((y, i) => Math.abs(y - next[i]) < 1e-4)
            ? old
            : next
        )
      }, 300)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [page, on, settings, text, scaled, size])
  return breaks
}

/** Classe del contenitore di un blocco: a lato se il testo gli scorre accanto; sotto quelli a
 *  lato dopo una riga <!-- clear --> (quella del riquadro la prende il riquadro) */
function blockClass(b: DocBlock, first: boolean): string {
  const wrap = blockWrap(b)
  const clear = b.clear && !(first && b.box) ? ' clear' : ''
  return `doc-block${wrap ? ` wrap-${wrap}` : ''}${clear}`
}

/** Classe di un riquadro: a lato con il testo accanto, sotto quelli a lato dopo <!-- clear --> */
function boxClass(box: DocBox, first: DocBlock): string {
  const wrap = box.style.wrap ? ` wrap-${box.style.wrap}` : ''
  return `doc-box${wrap}${first.clear ? ' clear' : ''}`
}

/** I blocchi in fila, con quelli di uno stesso riquadro messi insieme */
function groups(blocks: DocBlock[]): { box?: DocBox; items: { block: DocBlock; k: number }[] }[] {
  const out: { box?: DocBox; items: { block: DocBlock; k: number }[] }[] = []
  blocks.forEach((block, k) => {
    const last = out[out.length - 1]
    if (last && block.box && last.box === block.box) last.items.push({ block, k })
    else out.push({ box: block.box, items: [{ block, k }] })
  })
  return out
}

/** Sfondo, bordo e spazio di un riquadro */
function boxStyle(s: BoxStyle, variables: Variables): React.CSSProperties {
  const pal = palette(variables)
  return {
    background: s.fill ? resolveColor(s.fill, pal) : undefined,
    border:
      s.border && s.borderWidth > 0
        ? `${s.borderWidth}mm solid ${resolveColor(s.border, pal)}`
        : undefined,
    padding: `${s.padding}mm`,
    borderRadius: s.radius ? `${s.radius}mm` : undefined,
    width:
      s.width && s.width < 1 ? `${s.width * 100}%` : s.wrap ? `${WRAP_WIDTH * 100}%` : undefined,
    // più stretto della riga e senza testo accanto: al centro o a destra con align=
    ...(!s.wrap && s.width && s.width < 1 && s.align !== 'left'
      ? { marginLeft: 'auto', marginRight: s.align === 'center' ? 'auto' : 0 }
      : null)
  }
}

/** Allineamento e bilanciamento di un paragrafo dati con {center balance} a inizio testo */
const alignStyle = (align?: HAlign, balance?: boolean): React.CSSProperties | undefined =>
  align || balance
    ? ({
        ...(align ? { textAlign: align } : null),
        ...(balance ? { textWrap: 'balance' } : null)
      } as React.CSSProperties)
    : undefined

/** Frazione della riga per anatomie e schemi: width:, o metà se il testo scorre accanto */
const blockWidth = (b: { width?: number | null; wrap?: unknown }): number =>
  b.width ?? (b.wrap ? WRAP_WIDTH : 1)

function Block({
  block: b,
  ctx,
  templates,
  settings,
  width,
  edit
}: {
  block: DocBlock
  settings: DocSettings
  /** Larghezza della riga di testo, in mm */
  width: number
  ctx: DocumentContext
  templates: Template[]
  edit?: PageEdit
}): React.JSX.Element {
  const { t } = useI18n()
  const pageIndex = useContext(PageIndexContext)
  /** Il testo con il markup; le immagini scritte in mezzo al testo stanno nella riga */
  const inline = (s: string, item = 0): React.JSX.Element => {
    // i rimandi {page:…} diventano numeri; sulle carte lo fa già il legame del livello
    const { text, images } = inlineImages(pageIndex ? resolvePageRefs(s, pageIndex.entries) : s)
    const body = <MarkupInline text={documentText(text, ctx)} unit={DOC_UNIT} />
    if (!images.length) return body
    const figure = (name: string): React.ReactNode | undefined => {
      const k = inlineImageIndex(name)
      const img = k === null ? undefined : images[k]
      if (!img) return undefined
      return (
        <InlineFigure
          src={img.src}
          alt={img.alt}
          id={inlineImageKey(b.from, item, k!)}
          ctx={ctx}
          templates={templates}
        />
      )
    }
    return <InlineFigureContext.Provider value={figure}>{body}</InlineFigureContext.Provider>
  }
  switch (b.kind) {
    case 'heading': {
      const H = `h${b.level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      const a = headingAttrs(b.level, ctx.styles)
      // i titoli sono sempre bilanciati: su due righe non lasciano una parola sola sotto
      const style = a
        ? {
            ...headingTextStyle(a, DOC_UNIT, palette(ctx.variables), ctx.variables),
            ...alignStyle(b.align, true)
          }
        : alignStyle(b.align, true)
      if (edit) return <>{edit.render(H, style)}</>
      return <H style={style}>{inline(b.text)}</H>
    }
    case 'paragraph':
      if (edit) return <>{edit.render('p', alignStyle(b.align, b.balance))}</>
      return <p style={alignStyle(b.align, b.balance)}>{inline(b.text)}</p>
    case 'quote':
      if (edit) return <>{edit.render('blockquote', alignStyle(b.align, b.balance))}</>
      return <blockquote style={alignStyle(b.align, b.balance)}>{inline(b.text)}</blockquote>
    case 'rule':
      return <hr />
    case 'code':
      return <pre>{b.text}</pre>
    case 'list':
      return (
        <div className="doc-list">
          {b.items.map((it, k) => (
            <div
              key={k}
              className="doc-item"
              data-part={k}
              style={{ marginLeft: `${it.depth * 1.4}em` }}
            >
              <span className="doc-marker">{it.ordered ? `${it.number}.` : '•'}</span>
              {edit?.part === k ? edit.render('span') : <span>{inline(it.text, k)}</span>}
            </div>
          ))}
        </div>
      )
    case 'table':
      return <TableView block={b} ctx={ctx} templates={templates} inline={inline} />
    case 'anatomy': {
      const problem = b.card
        ? imageProblem(anatomyCardSource(b.card), ctx)
        : msg('doc.anatomy.noCard')
      const caption = b.caption && <figcaption>{inline(b.caption)}</figcaption>
      return (
        <div className="doc-figure">
          <figure data-from={b.from}>
            {b.captionTop && caption}
            {problem ? (
              <span className="doc-missing">{t(problem)}</span>
            ) : (
              <AnatomyDiagram
                anatomy={{
                  ...b,
                  callouts: b.callouts.map((c) => ({ ...c, label: documentText(c.label, ctx) }))
                }}
                sets={ctx.sets ?? []}
                templates={templates}
                project={cardProject(ctx)}
                unit={DOC_UNIT}
                maxWidth={width * blockWidth(b)}
                font={settings.size * 0.88 * PT * (b.font ?? 1)}
              />
            )}
            {!b.captionTop && caption}
          </figure>
        </div>
      )
    }
    case 'setup': {
      const setup = setupWithText(b, (s) => documentText(s, ctx))
      // width: e font: restringono lo schema e cambiano il corpo delle didascalie
      const maxWidth = width * blockWidth(b)
      const sets = ctx.sets ?? []
      const caption = b.caption && <figcaption>{inline(b.caption)}</figcaption>
      return (
        <div className="doc-figure">
          <figure data-from={b.from}>
            {b.captionTop && caption}
            <SetupDiagram
              setup={setup}
              view={setupView(
                setup,
                sets,
                templates,
                maxWidth,
                settings.size * 0.88 * PT * (b.font ?? 1),
                docFontFamily(settings.font, ctx.variables)
              )}
              sets={sets}
              templates={templates}
              project={cardProject(ctx)}
              unit={DOC_UNIT}
              maxWidth={maxWidth}
            />
            {!b.captionTop && caption}
          </figure>
        </div>
      )
    }
    case 'space':
      // alto come un numero di righe del testo (lh) o una misura; nell'editor si vede tratteggiato
      return (
        <div
          className="doc-space"
          style={{
            height: 'mm' in b.height ? b.height.mm * DOC_UNIT : `calc(${b.height.lines} * 1lh)`
          }}
        />
      )
    case 'components': {
      // il contenuto della scatola, contato adesso dai set del progetto
      const entries = boxContents(ctx.sets ?? [], templates, b.options)
      // width: e wrap: stringono il blocco; con il testo accanto vale metà riga, se non si dice altro
      const narrow =
        b.options.width || b.options.wrap
          ? { width: `${width * blockWidth(b.options)}mm`, maxWidth: '100%' }
          : undefined
      if (!entries.length) return <p className="doc-index-empty muted">{t('docContents.empty')}</p>
      // con le figure: una tessera per set, il componente sopra e la voce sotto
      if (entries.some((e) => e.picture)) {
        // nessuna figura più larga del blocco: se serve rimpiccioliscono tutte insieme
        const room = width * blockWidth(b.options)
        const fit = Math.min(1, room / Math.max(1, ...entries.map((e) => tileWidth(e))))
        return (
          <div className="doc-contents-pictures" style={narrow}>
            {entries.map((e) => (
              <figure key={e.set} className="doc-contents-tile">
                {e.picture && (
                  <ContentsPicture entry={e} fit={fit} ctx={ctx} templates={templates} />
                )}
                <figcaption
                  style={{
                    fontSize: `${0.9 * b.options.textSize}em`,
                    // a capo entro la figura, ma mai più stretto di qualche lettera
                    ...(b.options.captionsWrap
                      ? { maxWidth: `max(4em, ${tileWidth(e) * fit * DOC_UNIT}px)` }
                      : {})
                  }}
                >
                  {inline(contentsText(e))}
                </figcaption>
              </figure>
            ))}
          </div>
        )
      }
      return (
        <div
          className="doc-list doc-contents"
          style={{
            ...narrow,
            ...(b.options.textSize !== 1 ? { fontSize: `${b.options.textSize}em` } : {})
          }}
        >
          {entries.map((e) => (
            <div key={e.set} className="doc-item">
              <span className="doc-marker">•</span>
              <span>{inline(contentsText(e))}</span>
            </div>
          ))}
        </div>
      )
    }
    case 'index': {
      // le voci arrivano dalle pagine del documento (PageIndexContext); fuori dalle pagine
      // (nell'editor del testo) c'è solo il segnaposto
      if (!pageIndex) return <p className="doc-index-empty muted">{t('docIndex.placeholder')}</p>
      const shown = indexEntries(pageIndex.entries, b.options, pageIndex.page)
      return (
        <nav className="doc-index">
          {shown.map((e, i) => (
            <p
              key={i}
              className={e.level === 0 ? 'doc-index-entry page-title' : 'doc-index-entry'}
              style={{ paddingLeft: `${(e.depth - 1) * 1.2}em` }}
            >
              <span className="doc-index-text">{e.text}</span>
              <span className="doc-index-dots" />
              <span className="doc-index-page">{e.page}</span>
            </p>
          ))}
        </nav>
      )
    }
    case 'figure':
      return (
        <div className={`doc-figure align-${figureAlign(b.images)}`}>
          {b.images.map((img, k) => (
            <Figure
              key={k}
              src={img.src}
              alt={img.alt}
              from={img.from}
              ctx={ctx}
              templates={templates}
            />
          ))}
        </div>
      )
  }
}

/** Una tabella, con il suo aspetto e le immagini nelle celle */
function TableView({
  block: b,
  ctx,
  templates,
  inline
}: {
  block: Extract<DocBlock, { kind: 'table' }>
  ctx: DocumentContext
  templates: Template[]
  inline(s: string): React.JSX.Element
}): React.JSX.Element {
  const s = b.style
  const pal = palette(ctx.variables)
  const color = (c: string | null): string | undefined => (c ? resolveColor(c, pal) : undefined)
  const line = `${s.borderWidth}mm solid ${color(s.border)}`
  const all = b.header.length ? [b.header, ...b.rows] : b.rows
  const cols = Math.max(b.align.length, ...all.map((r) => r.length))
  const cellStyle = (row: number, col: number, fill: string | null): React.CSSProperties => {
    const on = cellBorders(s.lines, row, col, all.length, cols)
    const side = (v: boolean): string => (v && s.borderWidth > 0 ? line : 'none')
    return {
      textAlign: b.align[col] ?? undefined,
      borderTop: side(on.top),
      borderRight: side(on.right),
      borderBottom: side(on.bottom),
      borderLeft: side(on.left),
      background: color(fill) ?? 'none'
    }
  }
  const content = (text: string, row: number, col: number): React.ReactNode =>
    cellParts(text).map((p, k) =>
      p.kind === 'text' ? (
        <Fragment key={k}>{inline(p.text)}</Fragment>
      ) : (
        <Figure
          key={k}
          src={p.src}
          alt={p.alt}
          from={cellImageKey(b.from, row, col, k)}
          ctx={ctx}
          templates={templates}
        />
      )
    )
  const head = b.header.length > 0
  return (
    <table
      className={head ? undefined : 'doc-properties'}
      style={{
        width: s.width ? `${s.width}%` : undefined,
        // più stretta del testo: al centro o a destra con align=
        ...(s.align !== 'left'
          ? { marginLeft: 'auto', marginRight: s.align === 'center' ? 'auto' : 0 }
          : null)
      }}
    >
      {s.columns.length > 0 && (
        <colgroup>
          {Array.from({ length: cols }, (_, k) => (
            <col key={k} style={{ width: s.columns[k] ? `${s.columns[k]}%` : undefined }} />
          ))}
        </colgroup>
      )}
      {head && (
        <thead>
          <tr>
            {b.header.map((h, k) => (
              <th key={k} style={cellStyle(0, k, s.header)}>
                {content(h, 0, k)}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {b.rows.map((r, i) => {
          const row = head ? i + 1 : i
          const fill = i % 2 === 1 && s.stripes ? s.stripes : s.fill
          return (
            <tr key={i}>
              {r.map((c, k) => (
                <td key={k} style={cellStyle(row, k, fill)}>
                  {content(c, row, k)}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Una carta del progetto o un'immagine degli asset, con la didascalia */
const Figure = memo(function Figure({
  src,
  alt,
  from,
  ctx,
  templates
}: {
  src: string
  alt: string
  /** Posizione nel testo (o chiave nella cella): l'esportazione ritrova così la carta disegnata */
  from: number | string
  ctx: DocumentContext
  templates: Template[]
}): React.JSX.Element {
  const { t } = useI18n()
  const problem = imageProblem(src, ctx)
  const content = problem ? (
    <span className="doc-missing">{t(problem)}</span>
  ) : isCardSource(src) ? (
    <CardImage src={src} sets={ctx.sets ?? []} templates={templates} project={cardProject(ctx)} />
  ) : (
    <AssetImage src={src} ctx={ctx} />
  )
  const caption = alt && (
    <figcaption>
      <MarkupInline text={documentText(alt, ctx)} unit={DOC_UNIT} />
    </figcaption>
  )
  const top = captionOnTop(src)
  return (
    <figure data-from={from}>
      {top && caption}
      {content}
      {!top && caption}
    </figure>
  )
})

/**
 * Un'immagine o un componente in linea con il testo: alto come un'icona del testo, o quanto dice
 * height= (in mm, o in % di un'icona); con solo width= è largo quei millimetri
 */
const InlineFigure = memo(function InlineFigure({
  src,
  alt,
  id,
  ctx,
  templates
}: {
  src: string
  alt: string
  /** Chiave con cui l'esportazione ritrova il disegno (inlineImageKey) */
  id: string
  ctx: DocumentContext
  templates: Template[]
}): React.JSX.Element {
  const { t } = useI18n()
  const problem = imageProblem(src, ctx)
  if (problem) return <span className="doc-missing">{t(problem)}</span>
  return (
    <span className="doc-inline" data-inline={id} title={alt || undefined}>
      {isCardSource(src) ? (
        <InlineCard src={src} ctx={ctx} templates={templates} />
      ) : (
        <InlineAsset src={src} ctx={ctx} />
      )}
    </span>
  )
})

/** Altezza in CSS di un'immagine in linea: quella scritta, o quella di un'icona del testo */
function inlineHeightCss(
  h: InlineHeight | undefined,
  width: number | undefined
): string | undefined {
  if (h) return h.percent ? `${(ICON_EM * h.value) / 100}em` : `${h.value * DOC_UNIT}px`
  return width ? undefined : `${ICON_EM}em`
}

function InlineAsset({ src, ctx }: { src: string; ctx: DocumentContext }): React.JSX.Element {
  const { path, options } = splitImageSource(src)
  const name = path.replace(/^\{(.*)\}$/, '$1')
  const v = imageVariable(name, ctx.variables)
  const r = /^https?:\/\//i.test(path)
    ? { ok: true as const, path }
    : resolveAsset(v ? v.src : name, ctx.assets ?? [])
  if (!r.ok) return <span className="doc-missing">{src}</span>
  const height = inlineHeightCss(options.height, options.width)
  const style: React.CSSProperties = height
    ? { height, width: 'auto' }
    : { width: (options.width ?? 0) * DOC_UNIT, height: 'auto' }
  return <img src={/^https?:\/\//i.test(r.path) ? r.path : assetUrl(r.path)} alt="" style={style} />
}

/**
 * Un componente in linea: la carta si disegna in pixel, quindi l'altezza in em si converte con il
 * corpo del testo intorno, che si misura dopo il primo disegno
 */
function InlineCard({
  src,
  ctx,
  templates
}: {
  src: string
  ctx: DocumentContext
  templates: Template[]
}): React.JSX.Element | null {
  const card = useBoundCard(src, ctx.sets ?? [], templates, cardProject(ctx))
  const probe = useRef<HTMLSpanElement>(null)
  const [fontPx, setFontPx] = useState(0)
  // a ogni disegno: il corpo cambia con le impostazioni e gli stili intorno, che non sono props;
  // lo stato cambia solo se la misura è diversa, quindi non si ridisegna all'infinito
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = probe.current
    if (!el) return
    const px = parseFloat(getComputedStyle(el).fontSize) || 0
    if (Math.abs(px - fontPx) > 0.01) setFontPx(px)
  })
  if (!card) return null
  const tpl = card.template
  const { height, width } = card.ref
  const px = height
    ? height.percent
      ? (ICON_EM * height.value * fontPx) / 100
      : height.value * DOC_UNIT
    : width
      ? null
      : ICON_EM * fontPx
  const scale = px === null ? ((width ?? tpl.width) / tpl.width) * DOC_UNIT : px / tpl.height
  return (
    <span ref={probe} className="doc-inline-card">
      {scale > 0 && <CardSvg template={tpl} side={card.ref.side} scale={scale} />}
    </span>
  )
}

function CardImage({
  src,
  sets,
  templates,
  project
}: {
  src: string
  sets: LoadedSet[]
  templates: Template[]
  project?: string | ProjectMeta
}): React.JSX.Element | null {
  const card = useBoundCard(src, sets, templates, project)
  if (!card) return null
  const tpl = card.template
  // disegnata in mm come nell'anatomia e nello schema del tavolo, con lo stesso filo attorno
  const w = card.ref.width ?? tpl.width
  const h = (w * tpl.height) / tpl.width
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w * DOC_UNIT}
      height={h * DOC_UNIT}
      viewBox={`0 0 ${w} ${h}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <Edged>
        <CardSvg template={tpl} side={card.ref.side} scale={w / tpl.width} />
      </Edged>
    </svg>
  )
}

/**
 * La figura di una voce del contenuto della scatola: le figure di un materiale, una per colore, o
 * le facce di un componente (una, affiancate o sovrapposte)
 */
function ContentsPicture({
  entry: e,
  fit,
  ctx,
  templates
}: {
  entry: ContentsEntry
  fit: number
  ctx: DocumentContext
  templates: Template[]
}): React.JSX.Element | null {
  const p = e.picture
  if (!p) return null
  const w = Math.round(p.width * fit * 10) / 10
  const h = Math.round((p.height ?? p.width) * fit * 10) / 10
  if (e.item) {
    const colors = e.item.colors.length ? e.item.colors : [undefined]
    return (
      <div className="doc-contents-figures" style={{ gap: w * FIGURES_GAP * DOC_UNIT }}>
        {colors.map((c, i) => (
          <ItemArt
            key={i}
            item={e.item!}
            color={c}
            width={w}
            unit={DOC_UNIT}
            image={itemImage(e.item!.image, ctx)}
          />
        ))}
      </div>
    )
  }
  const face = (side: 'front' | 'back'): React.JSX.Element => (
    <CardImage
      src={cardRefSource({ set: e.set, side, row: p.row, width: w })}
      sets={ctx.sets ?? []}
      templates={templates}
      project={cardProject(ctx)}
    />
  )
  const f = p.faces
  if (!f || f.show !== 'both') return face(f?.show === 'back' ? 'back' : 'front')
  const other = f.top === 'back' ? 'front' : 'back'
  if (!f.overlap)
    return (
      <div className="doc-contents-figures" style={{ gap: w * FACES_GAP * DOC_UNIT }}>
        {face(f.top)}
        {face(other)}
      </div>
    )
  // la faccia dietro in alto a sinistra, quella davanti spostata in basso a destra
  const off = overlapOf(f)
  return (
    <div
      className="doc-contents-overlap"
      style={{ width: w * (1 + off.x) * DOC_UNIT, height: h * (1 + off.y) * DOC_UNIT }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0 }}>{face(other)}</div>
      <div
        style={{
          position: 'absolute',
          left: w * off.x * DOC_UNIT,
          top: h * off.y * DOC_UNIT
        }}
      >
        {face(f.top)}
      </div>
    </div>
  )
}

/** L'indirizzo dell'immagine scelta per un materiale «Altro» del contenuto della scatola */
function itemImage(src: string | undefined, ctx: DocumentContext): string | null {
  if (!src) return null
  if (/^https?:\/\//i.test(src)) return src
  const name = splitImageSource(src).path.replace(/^\{(.*)\}$/, '$1')
  const v = imageVariable(name, ctx.variables)
  const r = resolveAsset(v ? v.src : name, ctx.assets ?? [])
  return r.ok ? assetUrl(r.path) : null
}

function AssetImage({ src, ctx }: { src: string; ctx: DocumentContext }): React.JSX.Element {
  if (/^https?:\/\//i.test(src)) return <img src={src} alt="" />
  const { path, options } = splitImageSource(src)
  const name = path.replace(/^\{(.*)\}$/, '$1')
  const v = imageVariable(name, ctx.variables)
  const r = resolveAsset(v ? v.src : name, ctx.assets ?? [])
  // con la larghezza scritta l'altezza segue le proporzioni; la pagina resta il limite
  const style = options.width ? { width: options.width * DOC_UNIT } : undefined
  return r.ok ? (
    <img src={assetUrl(r.path)} alt="" style={style} />
  ) : (
    <span className="doc-missing">{src}</span>
  )
}
