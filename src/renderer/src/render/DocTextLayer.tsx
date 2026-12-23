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

// Livello di testo con i blocchi del documento (TextLayer.blocks): paragrafi, titoli, elenchi,
// riquadri, tabelle, immagini, carte, anatomie e schemi del tavolo, uno sotto l'altro, come nel
// documento semplice. Il riquadro non cresce: quello che non ci sta si taglia e si segnala.

/** Quanti livelli di documento uno dentro l'altro (una pagina che mostra un'altra pagina) */
const DocLayerDepthContext = createContext(0)
const MAX_DOC_LAYER_DEPTH = 2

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

  // quello che non sta nel riquadro: lo segnala data-overflow, come per gli altri testi
  const boxRef = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  useLayoutEffect(() => {
    const el = boxRef.current
    const inner = el?.firstElementChild as HTMLElement | null
    if (!el || !inner) return undefined
    const measure = (): void => {
      const cs = getComputedStyle(el)
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      setOver(!empty && inner.scrollHeight > h + 1.5)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(inner)
    ro.observe(el)
    return () => ro.disconnect()
  }, [empty, l.h])

  const s = DOC_UNIT
  const deep = depth >= MAX_DOC_LAYER_DEPTH
  return (
    <g
      transform={`translate(${l.x} ${l.y}) scale(${1 / s})`}
      data-text={l.name}
      data-pt={l.size}
      data-overflow={over ? l.name : undefined}
      data-overflow-fixed={over ? '' : undefined}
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
          <div>
            {empty || deep ? (
              showEmpty || deep ? (
                <p className="doc-layer-empty">{deep ? t('docLayer.tooDeep') : l.name}</p>
              ) : null
            ) : (
              <DocLayerDepthContext.Provider value={depth + 1}>
                <PageIndexContext.Provider value={l.pageIndex ?? null}>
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
    </g>
  )
}
