import { createPortal } from 'react-dom'
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { projectMeta } from '../../../shared/model/system'
import type { TextLayer } from '../../../shared/model/template'
import { docLayerBox, parseDocument, type DocumentContext } from '../../../shared/model/document'
import { DOC_UNIT, DocumentBlocks } from './DocumentPreview'
import {
  AllCardsContext,
  AssetsContext,
  LocalizationContext,
  PageIndexContext,
  ProjectCardsContext,
  ShowEmptyContext,
  StylesContext,
  VariablesContext
} from './assets'
import { useI18n } from '../i18n/context'
import {
  claimFlowMeasure,
  flowMeasure,
  isFlowMeasurer,
  releaseFlowMeasure,
  setFlowHeadings,
  setFlowMeasure,
  setFlowSplits,
  useFlowVersion,
  withFlowPages
} from './flowStore'
import { blockSplits } from '../../../shared/model/textFlow'
import { plainText } from '../../../shared/model/markup'
import type { WrapObstacle } from '../../../shared/model/textWrap'
import { floatItems, useWrapFloats, type WrapFloats } from './wrapShape'

// Livello di testo con i blocchi del documento (TextLayer.blocks): paragrafi, titoli, elenchi,
// riquadri, tabelle, immagini, carte, anatomie e schemi del tavolo, uno sotto l'altro, come nel
// documento semplice. Il riquadro non cresce: quello che non ci sta si taglia e si segnala.

/** Quanti livelli di documento uno dentro l'altro (una pagina che mostra un'altra pagina) */
const DocLayerDepthContext = createContext(0)
const MAX_DOC_LAYER_DEPTH = 2
/** Spazio fra le colonne del testo che continua: non si vede, serve a non mescolarle */
const FLOW_GAP = 10

/** Di quanto l'inchiostro può uscire ai lati del riquadro, in mm: meno dello spazio fra le colonne */
const INK_SPILL = 2

export default function DocTextLayer({
  layer: l,
  wrap
}: {
  layer: TextLayer
  /** I livelli sopra il testo che il testo evita (LayerBase.textAround) */
  wrap?: WrapObstacle[]
}): React.JSX.Element {
  const { t } = useI18n()
  const depth = useContext(DocLayerDepthContext)
  const showEmpty = useContext(ShowEmptyContext)
  const projectCards = useContext(ProjectCardsContext)
  const allCards = useContext(AllCardsContext)
  const cards = l.docCards ?? projectCards ?? allCards
  const assets = useContext(AssetsContext)
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const localization = useContext(LocalizationContext)
  const ctx = useMemo<DocumentContext>(() => {
    const meta = projectMeta(cards?.project ?? '')
    return {
      project: localization?.project ?? meta.name,
      ...(meta.author ? { author: meta.author } : {}),
      ...(meta.version ? { version: meta.version } : {}),
      language: localization?.language,
      sets: cards?.sets ?? [],
      assets,
      styles,
      variables
    }
  }, [cards, assets, styles, variables, localization])
  const blocks = useMemo(() => parseDocument(l.text), [l.text])
  const { width, height, settings } = useMemo(() => docLayerBox(l), [l])
  const empty = !l.text.trim()
  const piece = l.flowPiece
  /** Pagine del filo con spazi diversi: il testo si divide a blocchi interi, non in colonne */
  const boxes = piece?.boxes
  /** Pagine del filo con livelli che il testo evita: si impaginano una dopo l'altra */
  const wrapped = !!boxes?.some((b) => b.wrap?.length)
  const widths = useMemo(
    () => (boxes && !wrapped ? [...new Set(boxes.map((b) => b.w))] : []),
    [boxes, wrapped]
  )
  const flowVersion = useFlowVersion()
  // la misura del testo intero si fa una volta per filo: la chiave dice quale filo e con quale
  // testo, riquadri e carattere (le miniature delle varianti hanno riquadri loro)
  const pads = l.paddingSides ?? [l.padding, l.padding, l.padding, l.padding]
  const padsKey = pads.join()
  const shareKey = useMemo(() => {
    if (!piece || !boxes || wrapped || !l.text.trim() || depth >= MAX_DOC_LAYER_DEPTH) return ''
    const sign = JSON.stringify([
      l.text,
      boxes,
      l.font,
      l.size,
      l.weight,
      l.italic,
      l.lineHeight,
      l.paragraphSpacing,
      l.align,
      pads
    ])
    let h = 5381
    for (let i = 0; i < sign.length; i++) h = ((h << 5) + h + sign.charCodeAt(i)) | 0
    return `${piece.field}:${piece.start}|${sign.length}:${h}`
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pads nasce a ogni disegno: contano i suoi numeri
  }, [piece, boxes, wrapped, depth, l, padsKey])
  const drawId = useId()
  useLayoutEffect(() => {
    if (!shareKey) return undefined
    return () => releaseFlowMeasure(shareKey, drawId)
  }, [shareKey, drawId])
  useLayoutEffect(() => {
    // a ogni misura che cambia si riprova: chi misurava può essersene andato
    if (shareKey) claimFlowMeasure(shareKey, drawId)
  }, [shareKey, drawId, flowVersion])
  // letti a ogni disegno: flowVersion ridisegna quando cambiano
  const measurer = !!shareKey && isFlowMeasurer(shareKey, drawId)
  const measured = shareKey ? (flowMeasure(shareKey) ?? null) : null
  // i float dei livelli che il testo evita: in questa pagina, e in ogni pagina del filo
  // i livelli arrivano nuovi a ogni disegno della carta: conta solo se cambiano davvero
  const wrapKey = JSON.stringify(wrap ?? [])
  // eslint-disable-next-line react-hooks/exhaustive-deps -- wrapKey dice quando cambia wrap
  const ownGroups = useMemo(() => [wrap], [wrapKey])
  const ownWidth = useMemo(() => [width], [width])
  const ownHeight = useMemo(() => [height], [height])
  const [ownFloats] = useWrapFloats(ownGroups, ownWidth, ownHeight)
  const slotGroups = useMemo(() => (wrapped ? boxes!.map((b) => b.wrap) : []), [boxes, wrapped])
  const slotWidths = useMemo(() => (wrapped ? boxes!.map((b) => b.w) : []), [boxes, wrapped])
  const slotHeights = useMemo(() => (wrapped ? boxes!.map((b) => b.h) : []), [boxes, wrapped])
  const slotFloats = useWrapFloats(slotGroups, slotWidths, slotHeights)
  // impaginazione una pagina alla volta: il primo blocco di ogni pagina, man mano che si misura
  const seqKey = useMemo(
    () => (wrapped ? JSON.stringify([l.text, boxes, slotFloats]) : ''),
    [wrapped, l.text, boxes, slotFloats]
  )
  const [seq, setSeq] = useState<{ key: string; starts: number[] }>({ key: '', starts: [0] })
  const cur = useMemo(() => (seq.key === seqKey ? seq.starts : [0]), [seq, seqKey])
  const seqDone =
    !wrapped || cur[cur.length - 1] >= blocks.length || cur.length > (boxes?.length ?? 0) + 60
  const seqPage = cur.length - 1
  const seqBox = boxes?.[Math.min(seqPage, boxes.length - 1)]
  const seqFloats = slotFloats[Math.min(seqPage, slotFloats.length - 1)]
  const split = useMemo(() => {
    if (!wrapped) return measured
    if (!seqDone || !boxes) return null
    const pages = cur.length - 1
    return {
      starts: boxes.map((_, i) => Math.min(cur[i] ?? blocks.length, blocks.length)),
      more: Math.max(0, pages - boxes.length)
    }
  }, [wrapped, measured, seqDone, boxes, cur, blocks.length])
  const seqRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // una pagina del filo con i suoi livelli: quanti blocchi ci stanno da dove comincia
    const copy = seqRef.current
    if (!wrapped || seqDone || !copy || !seqBox) return
    const from = cur[seqPage]
    const own = [...copy.querySelectorAll<HTMLElement>('[data-from]')].filter(
      (b) => b.parentElement?.closest('.doc-flow-measure, .doc-layer') === copy
    )
    const limit = seqBox.h * DOC_UNIT + 1
    let n = 0
    while (n < own.length) {
      const cs = getComputedStyle(own[n])
      const bottom =
        offsetIn(own[n], copy) + own[n].offsetHeight + parseFloat(cs.marginBottom || '0')
      if (bottom > limit) break
      n++
    }
    if (from + n < blocks.length) while (n > 1 && blocks[from + n - 1]?.kind === 'heading') n--
    const next = from + Math.max(1, n)
    setSeq({ key: seqKey, starts: [...cur, next] })
  }, [wrapped, seqDone, seqBox, cur, seqPage, blocks, seqKey])
  useEffect(() => {
    // i font arrivati dopo cambiano le misure: si impagina di nuovo
    if (!wrapped) return undefined
    const again = (): void => setSeq({ key: '', starts: [0] })
    document.fonts.addEventListener('loadingdone', again)
    return () => document.fonts.removeEventListener('loadingdone', again)
  }, [wrapped])
  const shown = useMemo(() => {
    if (!piece || !boxes) return blocks
    if (!split) return piece.column === 0 ? blocks : []
    const from = split.starts[piece.column] ?? blocks.length
    const to = piece.last ? blocks.length : (split.starts[piece.column + 1] ?? blocks.length)
    return blocks.slice(from, to)
  }, [blocks, boxes, piece, split])
  const pageIndex = useMemo(
    () => (l.pageIndex ? { ...l.pageIndex, entries: withFlowPages(l.pageIndex.entries) } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- le misure cambiano con flowVersion
    [l.pageIndex, flowVersion]
  )

  // quello che non sta nel riquadro: lo segnala data-overflow, come per gli altri testi
  const boxRef = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  /** Testo che continua: pagine che mancano dopo l'ultima del filo per farlo entrare tutto */
  const [more, setMore] = useState(0)
  useLayoutEffect(() => {
    const el = boxRef.current
    const inner = el?.firstElementChild as HTMLElement | null
    if (!el || !inner) return undefined
    const measure = (): void => {
      const cs = getComputedStyle(el)
      if (piece && boxes && wrapped) {
        // pagine con livelli da evitare: le misura l'impaginazione una pagina alla volta
        if (!split) return
        const missing = !empty && piece.last ? split.more : 0
        setOver(missing > 0)
        setMore(missing)
        const at = new Map<string, number>()
        let slot = 0
        blocks.forEach((blk, i) => {
          while (slot + 1 < split.starts.length && split.starts[slot + 1] <= i) slot++
          if (blk.kind !== 'heading') return
          const text = plainText(blk.text).trim()
          const shift = piece.rows?.[slot] ?? slot
          if (text && !at.has(text)) at.set(text, shift)
        })
        setFlowHeadings(`${piece.field}:${piece.start}`, at)
        setFlowSplits(`${piece.field}:${piece.start}`, split.starts)
        return
      }
      if (piece && boxes) {
        // spazi diversi da una pagina all'altra: le copie nascoste, una per larghezza, dicono
        // dove comincia e finisce ogni blocco; i blocchi passano interi alla pagina dopo
        if (!measurer) {
          // la misura la fa un altro disegno dello stesso filo: qui si legge soltanto
          if (!measured) return
          const missing = !empty && piece.last ? measured.more : 0
          setOver(missing > 0)
          setMore(missing)
          return
        }
        const copies = [...el.querySelectorAll<HTMLElement>(':scope > .doc-flow-measure')]
        if (copies.length !== widths.length) return
        const tops: number[][] = []
        const bottoms: number[][] = []
        for (const copy of copies) {
          const own = [...copy.querySelectorAll<HTMLElement>('[data-from]')].filter(
            (b) => b.parentElement?.closest('.doc-flow-measure, .doc-layer') === copy
          )
          const t: number[] = []
          const b: number[] = []
          for (const node of own) {
            // misure di impaginazione, senza lo zoom della carta: uguali in ogni pagina del filo
            const top = offsetIn(node, copy)
            const cs = getComputedStyle(node)
            t.push(top - parseFloat(cs.marginTop || '0'))
            b.push(top + node.offsetHeight + parseFloat(cs.marginBottom || '0'))
          }
          tops.push(t)
          bottoms.push(b)
        }
        if (tops.some((t) => t.length !== blocks.length)) return
        const res = blockSplits(
          boxes.map((x) => x.h * DOC_UNIT),
          boxes.map((x) => widths.indexOf(x.w)),
          tops,
          bottoms,
          blocks.map((x) => x.kind === 'heading')
        )
        setFlowMeasure(shareKey, res)
        const missing = !empty && piece.last ? res.more : 0
        setOver(missing > 0)
        setMore(missing)
        const at = new Map<string, number>()
        let slot = 0
        blocks.forEach((blk, i) => {
          while (slot + 1 < res.starts.length && res.starts[slot + 1] <= i) slot++
          if (blk.kind !== 'heading') return
          const text = plainText(blk.text).trim()
          const shift = piece.rows?.[slot] ?? slot
          if (text && !at.has(text)) at.set(text, shift)
        })
        setFlowHeadings(`${piece.field}:${piece.start}`, at)
        setFlowSplits(`${piece.field}:${piece.start}`, res.starts)
        return
      }
      if (piece) {
        // testo che continua: in colonne alte quanto il riquadro, una per pagina; si segnala solo
        // sull'ultima pagina del filo, se restano colonne dopo la sua
        const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
        const gap = parseFloat(getComputedStyle(inner).columnGap) || 0
        const columns = Math.round((inner.scrollWidth + gap) / (w + gap))
        const missing = !empty && piece.last ? Math.max(0, columns - piece.column - 1) : 0
        setOver(missing > 0)
        setMore(missing)
        // su quale pagina del filo cade ogni titolo: per l'indice e i rimandi
        const box = inner.getBoundingClientRect()
        const pitch = box.width * (1 + gap / (inner.offsetWidth || 1))
        const at = new Map<string, number>()
        inner.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
          const text = (h.textContent ?? '').trim()
          const column = Math.round((h.getBoundingClientRect().left - box.left) / (pitch || 1))
          const shift = piece.rows?.[column] ?? column
          if (text && !at.has(text)) at.set(text, shift)
        })
        setFlowHeadings(`${piece.field}:${piece.start}`, at)
        return
      }
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      setOver(!empty && inner.scrollHeight > h + 1.5)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(inner)
    ro.observe(el)
    el.querySelectorAll(':scope > .doc-flow-measure').forEach((c) => ro.observe(c))
    return () => ro.disconnect()
  }, [empty, l.h, l.w, piece, boxes, widths, blocks, wrapped, split, measurer, measured, shareKey])

  const s = DOC_UNIT
  const deep = depth >= MAX_DOC_LAYER_DEPTH
  return (
    <g
      transform={`translate(${l.x} ${l.y}) scale(${1 / s})`}
      data-text={l.name}
      data-pt={l.size}
      data-overflow={over ? l.name : undefined}
      data-overflow-fixed={over ? '' : undefined}
      data-flow-field={piece?.field}
      data-flow-start={piece?.start}
      data-flow-more={piece ? more : undefined}
    >
      <foreignObject
        x={-INK_SPILL * s}
        width={(l.w + 2 * INK_SPILL) * s}
        height={l.h * s}
        overflow="hidden"
      >
        {/* il riquadro taglia in alto e in basso; ai lati lascia uscire di poco l'inchiostro, come
            la punta di una f in corsivo su una riga giustificata che arriva al bordo */}
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: `0 ${INK_SPILL}mm`,
            boxSizing: 'border-box',
            pointerEvents: 'none'
          }}
        >
          <div
            ref={boxRef}
            className="doc-page doc-layer"
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              boxSizing: 'border-box',
              overflowX: 'visible',
              overflowY: 'clip',
              pointerEvents: 'auto',
              padding: pads.map((p) => `${p}mm`).join(' '),
              fontFamily: `'${l.font}', sans-serif`,
              fontWeight: l.weight,
              fontStyle: l.italic ? 'italic' : 'normal',
              fontSize: `${l.size}pt`,
              lineHeight: l.lineHeight,
              color: l.color,
              textAlign: l.align,
              ['--doc-heading-font' as string]: 'inherit',
              ['--doc-heading-color' as string]: 'inherit',
              ['--doc-spacing' as string]: `${l.paragraphSpacing ?? 0}pt`
            }}
          >
            <div
              style={
                piece && !boxes
                  ? {
                      // una colonna per pagina: la pagina mostra la sua, spostando il testo a
                      // sinistra di tante colonne quante sono le pagine prima nel filo
                      height: '100%',
                      width: '100%',
                      columnCount: 1,
                      columnGap: `${FLOW_GAP}mm`,
                      columnFill: 'auto',
                      transform: piece.column
                        ? `translateX(calc(${-piece.column} * (100% + ${FLOW_GAP}mm)))`
                        : undefined
                    }
                  : // il margine del primo blocco resta dentro: i livelli da evitare partono dall'alto
                    { display: 'flow-root' }
              }
            >
              {empty || deep ? (
                showEmpty || deep ? (
                  <p className="doc-layer-empty">{deep ? t('docLayer.tooDeep') : l.name}</p>
                ) : null
              ) : (
                <DocLayerDepthContext.Provider value={depth + 1}>
                  <FloatsView floats={ownFloats} />
                  <PageIndexContext.Provider value={pageIndex}>
                    <DocumentBlocks
                      blocks={shown}
                      ctx={ctx}
                      templates={cards?.templates ?? []}
                      settings={settings}
                      width={width}
                    />
                  </PageIndexContext.Provider>
                </DocLayerDepthContext.Provider>
              )}
            </div>
            {wrapped && !seqDone && seqBox && !empty && !deep ? (
              // la pagina del filo che si sta misurando, con i suoi livelli da evitare
              <div
                ref={seqRef}
                className="doc-flow-measure"
                aria-hidden="true"
                style={{ width: `${seqBox.w}mm` }}
              >
                <DocLayerDepthContext.Provider value={depth + 1}>
                  <FloatsView floats={seqFloats} />
                  <PageIndexContext.Provider value={pageIndex}>
                    <DocumentBlocks
                      blocks={blocks.slice(cur[seqPage])}
                      ctx={ctx}
                      templates={cards?.templates ?? []}
                      settings={settings}
                      width={seqBox.w}
                    />
                  </PageIndexContext.Provider>
                </DocLayerDepthContext.Provider>
              </div>
            ) : null}
            {boxes && !wrapped && !empty && !deep && measurer
              ? widths.map((w) => (
                  // copie nascoste del testo intero, una per larghezza delle pagine del filo
                  <div
                    key={w}
                    className="doc-flow-measure"
                    aria-hidden="true"
                    style={{ width: `${w}mm` }}
                  >
                    <DocLayerDepthContext.Provider value={depth + 1}>
                      <PageIndexContext.Provider value={pageIndex}>
                        <DocumentBlocks
                          blocks={blocks}
                          ctx={ctx}
                          templates={cards?.templates ?? []}
                          settings={settings}
                          width={w}
                        />
                      </PageIndexContext.Provider>
                    </DocLayerDepthContext.Provider>
                  </div>
                ))
              : null}
          </div>
        </div>
      </foreignObject>
      {!deep && l.pageIndex?.flows?.map((f) => <FlowMeasure key={f.chain} layer={f.layer} />)}
    </g>
  )
}

/** I float che tengono libero lo spazio dei livelli sopra il testo */
function FloatsView({ floats }: { floats?: WrapFloats }): React.JSX.Element | null {
  if (!floats || (!floats.left.length && !floats.right.length)) return null
  return (
    <>
      {floatItems(floats).map((f, i) => (
        <div
          key={i}
          className="doc-wrap-float"
          aria-hidden="true"
          style={{
            float: f.side,
            clear: f.side,
            width: `${f.width}mm`,
            height: `${f.height}mm`,
            ...(f.polygon
              ? {
                  shapeOutside: `polygon(${f.polygon.map(([x, y]) => `${x}mm ${y}mm`).join(', ')})`
                }
              : {})
          }}
        />
      ))}
    </>
  )
}

/** Distanza dall'alto di `root`, in px di impaginazione (senza trasformazioni) */
function offsetIn(node: HTMLElement, root: HTMLElement): number {
  let y = 0
  let el: HTMLElement | null = node
  while (el && el !== root) {
    y += el.offsetTop
    const parent = el.offsetParent as HTMLElement | null
    if (parent && !root.contains(parent) && parent !== root) break
    el = parent
  }
  return y
}

/**
 * Impagina di nascosto, fuori dalla carta, un testo che continua: la sua misura dice all'indice
 * su quale pagina cade ogni titolo anche quando le pagine del filo non sono disegnate (export)
 */
function FlowMeasure({ layer: l }: { layer: TextLayer }): React.JSX.Element {
  const s = DOC_UNIT
  return createPortal(
    <div className="pages-measure" aria-hidden="true">
      <svg width={l.w * s} height={l.h * s} viewBox={`0 0 ${l.w} ${l.h}`}>
        <DocTextLayer layer={l} />
      </svg>
    </div>,
    document.body
  )
}
