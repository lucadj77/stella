import { createPortal } from 'react-dom'
import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
import { setFlowHeadings, useFlowVersion, withFlowPages } from './flowStore'

// Livello di testo con i blocchi del documento (TextLayer.blocks): paragrafi, titoli, elenchi,
// riquadri, tabelle, immagini, carte, anatomie e schemi del tavolo, uno sotto l'altro, come nel
// documento semplice. Il riquadro non cresce: quello che non ci sta si taglia e si segnala.

/** Quanti livelli di documento uno dentro l'altro (una pagina che mostra un'altra pagina) */
const DocLayerDepthContext = createContext(0)
const MAX_DOC_LAYER_DEPTH = 2
/** Spazio fra le colonne del testo che continua: non si vede, serve a non mescolarle */
const FLOW_GAP = 10

export default function DocTextLayer({ layer: l }: { layer: TextLayer }): React.JSX.Element {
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
  const pads = l.paddingSides ?? [l.padding, l.padding, l.padding, l.padding]
  const { width, settings } = useMemo(() => docLayerBox(l), [l])
  const empty = !l.text.trim()
  const piece = l.flowPiece
  const flowVersion = useFlowVersion()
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
          if (text && !at.has(text)) at.set(text, column)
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
    return () => ro.disconnect()
  }, [empty, l.h, l.w, piece])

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
      <foreignObject width={l.w * s} height={l.h * s} overflow="hidden">
        <div
          ref={boxRef}
          className="doc-page doc-layer"
          style={{
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            overflow: 'hidden',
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
              piece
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
                : undefined
            }
          >
            {empty || deep ? (
              showEmpty || deep ? (
                <p className="doc-layer-empty">{deep ? t('docLayer.tooDeep') : l.name}</p>
              ) : null
            ) : (
              <DocLayerDepthContext.Provider value={depth + 1}>
                <PageIndexContext.Provider value={pageIndex}>
                  <DocumentBlocks
                    blocks={blocks}
                    ctx={ctx}
                    templates={cards?.templates ?? []}
                    settings={settings}
                    width={width}
                  />
                </PageIndexContext.Provider>
              </DocLayerDepthContext.Provider>
            )}
          </div>
        </div>
      </foreignObject>
      {!deep && l.pageIndex?.flows?.map((f) => <FlowMeasure key={f.chain} layer={f.layer} />)}
    </g>
  )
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
