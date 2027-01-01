import { D4_TURNS, d4Wedge, dieOf, insetPolygon, pathPolygon } from '../../../shared/model/dice'
import { sliceCells } from '../../../shared/model/slice'
import { applyFitText } from '../../../shared/model/fitText'
import { featureStyle } from '../../../shared/model/fontFeatures'
import {
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { arrangeGroup } from '../../../shared/model/arrange'
import { combinedShape, isCombinable, roundedPathD } from '../../../shared/model/combine'
import { smoothCss, smoothStops } from './smoothGradient'
import { isRemoteImage, resolveAsset } from '../../../shared/model/assets'
import DocTextLayer from './DocTextLayer'
import { wrapObstacles, type WrapObstacle } from '../../../shared/model/textWrap'
import {
  anchorPoint,
  flipTransform,
  hexagonPoints,
  lineCurve,
  polygonVertices,
  shapeFrame,
  roundedPolygonPath
} from '../../../shared/model/geometry'
import { useI18n } from '../i18n/context'
import { isQrImage } from '../../../shared/model/qr'
import {
  AssetsContext,
  FittedBoxContext,
  VariablesContext,
  InlineImageReadyContext,
  OverflowCheckContext,
  ShowEmptyContext,
  assetUrl
} from './assets'
import { fitRect, imageFailed, useImageSize } from './imageSize'
import { SvgBackdrop } from './backdrop'
import { tileOrigins } from './tiles'
import { useTintedImage } from './tintedImage'
import { convertForeignObject } from '../export/toSvg'
import { backdropInner } from '../../../shared/model/shapes'
import { cropRect } from '../../../shared/model/crop'
import { gridGeometry } from '../../../shared/model/grid'
import MarkupText, { InlineList } from './MarkupText'
import { arcPoint, curvePieces, richCurve } from '../../../shared/model/curvePieces'
import { LayeredImage } from './LayeredIcon'
import { imageVariable } from '../../../shared/model/variables'
import { plainText } from '../../../shared/model/markup'
import { curveArc } from '../../../shared/model/curve'
import { TextOutline } from './outline'
import {
  isGradient,
  linearEnds,
  parseGradient,
  type Gradient
} from '../../../shared/model/gradient'
import type {
  CellLook,
  Fade,
  GridLayer,
  GroupLayer,
  ImageLayer,
  Layer,
  LayerBase,
  ShapeLayer,
  Side,
  Stroke,
  Template,
  TextLayer
} from '../../../shared/model/template'
import { backIsFront, isStandee } from '../../../shared/model/template'
import { isCardSource } from '../../../shared/model/document'

// Disegna una carta in SVG, in millimetri. È lo stesso disegno che userà l'esportazione PDF.

const PT_TO_MM = 25.4 / 72
/**
 * Il testo si impagina in un sistema scalato ×10 (decimi di mm): con font di pochi px
 * Chromium applica una dimensione minima e l'impaginazione sarebbe sbagliata.
 */
const TEXT_SCALE = 10

interface Props {
  template: Template
  side?: Side
  /** Pixel per millimetro */
  scale: number
  /**
   * 'trim': carta rifilata con angoli arrotondati; 'cut': rettangolo di taglio, senza angoli
   * arrotondati (stampa); 'bleed': con l'abbondanza
   */
  mode?: 'trim' | 'cut' | 'bleed'
  /** Con l'abbondanza, la linea di taglio tratteggiata; nelle esportazioni non c'è */
  guides?: boolean
  /**
   * Area in mm da disegnare intorno alla carta, nell'editor: ciò che esce dalla carta si vede
   * tenue, così un livello spostato fuori per errore si ritrova.
   */
  pasteboard?: { x: number; y: number; w: number; h: number }
}

export default function CardSvg({
  template: t,
  side = 'front',
  scale,
  mode = 'trim',
  guides = true,
  pasteboard
}: Props): React.JSX.Element {
  const uid = useId().replace(/:/g, '')
  const b = mode === 'bleed' ? t.bleed : 0
  // la pedina non ha fondo, e il suo retro è il fronte specchiato (contorno compreso)
  const standee = isStandee(t)
  const mirror = standee && side === 'back'
  // retro uguale al fronte: gli stessi livelli, non specchiati
  const layers = side === 'front' || standee || backIsFront(t) ? t.front : t.back
  const flip = mirror ? `translate(${t.width} 0) scale(-1 1)` : undefined
  const outline = mirror ? { ...t, shapeFlipH: !t.shapeFlipH } : t
  const vw = t.width + 2 * b
  const vh = t.height + 2 * b
  const box = pasteboard ?? { x: -b, y: -b, w: vw, h: vh }
  // 'cut' toglie solo gli angoli arrotondati: un cerchio o un esagono restano tali
  const plainRect = (t.shape ?? 'rect') === 'rect'
  return (
    <svg
      width={box.w * scale}
      height={box.h * scale}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      <defs>
        <clipPath id={`${uid}-card`}>
          {mode === 'bleed' ? (
            <rect x={-b} y={-b} width={vw} height={vh} />
          ) : mode === 'cut' && plainRect ? (
            <rect width={t.width} height={t.height} />
          ) : (
            <CardOutline template={outline} />
          )}
        </clipPath>
        {pasteboard && (
          // il componente è trasparente dove non c'è niente: nell'editor sotto si vede una scacchiera
          <pattern id={`${uid}-checker`} width={4} height={4} patternUnits="userSpaceOnUse">
            <rect width={4} height={4} fill="#FFFFFF" />
            <rect width={2} height={2} fill="#E4E4E4" />
            <rect x={2} y={2} width={2} height={2} fill="#E4E4E4" />
          </pattern>
        )}
        {pasteboard && (
          <filter id={`${uid}-lift`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx={0} dy={0.6} stdDeviation={1} floodOpacity={0.3} />
          </filter>
        )}
      </defs>
      {pasteboard && (
        <>
          <g opacity={0.35} transform={flip}>
            <LayerList layers={layers} uid={`${uid}p`} />
          </g>
          {mode === 'bleed' ? (
            <rect
              x={-b}
              y={-b}
              width={vw}
              height={vh}
              fill={`url(#${uid}-checker)`}
              filter={`url(#${uid}-lift)`}
            />
          ) : (
            <CardOutline
              template={outline}
              fill={`url(#${uid}-checker)`}
              filter={`url(#${uid}-lift)`}
            />
          )}
        </>
      )}
      <g clipPath={`url(#${uid}-card)`}>
        <g transform={flip}>
          {dieOf(t) === 'd4' && side === 'front' ? (
            <D4Face template={t} uid={uid} editing={!!pasteboard} />
          ) : (
            <LayerList layers={layers} uid={uid} />
          )}
        </g>
      </g>
      {mode === 'bleed' && guides && (
        <CardOutline
          template={outline}
          scale={scale}
          fill="none"
          stroke="#E5484D"
          strokeWidth={0.2}
          strokeDasharray="1 0.7"
        />
      )}
    </svg>
  )
}

/**
 * Faccia di d4: il template è lo spicchio del vertice in alto, e la faccia ne mette tre girati
 * attorno al centro, ognuno con i dati della riga che ha quel vertice. Nell'editor gli spicchi
 * in basso sono più chiari e lo spicchio in alto ha il suo contorno
 */
function D4Face({
  template: t,
  uid,
  editing
}: {
  template: Template
  uid: string
  editing: boolean
}): React.JSX.Element {
  const { points, center } = d4Wedge(t.width, t.height)
  const [cx, cy] = center
  // lo spicchio si allarga dal centro quanto basta a coprire l'abbondanza
  const k = 1 + (t.bleed + 1) / (t.height / 3)
  const wide = points.map(([x, y]) => `${cx + (x - cx) * k},${cy + (y - cy) * k}`).join(' ')
  const lists = [t.front, t.wedges?.[0] ?? t.front, t.wedges?.[1] ?? t.front]
  return (
    <>
      <defs>
        <clipPath id={`${uid}-wedge`}>
          <polygon points={wide} />
        </clipPath>
      </defs>
      {lists.map((layers, i) => (
        <g
          key={i}
          transform={i ? `rotate(${D4_TURNS[i]} ${cx} ${cy})` : undefined}
          opacity={editing && i ? 0.45 : undefined}
        >
          <g clipPath={`url(#${uid}-wedge)`}>
            <LayerList layers={layers} uid={`${uid}w${i}`} />
          </g>
        </g>
      ))}
      {editing && (
        <polygon
          points={points.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke="#3E63DD"
          strokeWidth={0.2}
          strokeDasharray="0.8 0.6"
        />
      )}
    </>
  )
}

/**
 * Contorno della carta rifilata: rettangolo con gli angoli arrotondati, ellisse, esagono o
 * tracciato. Con inset il contorno si restringe (area sicura) o, negativo, si allarga.
 */
export function CardOutline({
  template: t,
  inset = 0,
  scale = 1,
  ...paint
}: {
  template: Template
  inset?: number
  /** Pixel per mm: serve al contorno di un tracciato, che non scala con la carta */
  scale?: number
} & React.SVGProps<SVGPathElement>): React.JSX.Element {
  // la forma si disegna nel suo riquadro, poi la trasformazione la gira e la specchia
  const frame = shapeFrame(
    t,
    inset,
    inset,
    Math.max(0, t.width - 2 * inset),
    Math.max(0, t.height - 2 * inset)
  )
  const { x, y, w, h, transform } = frame
  // un poligono (esagono, faccia di dado, tracciato di soli segmenti) rientra della stessa
  // distanza su ogni lato: rimpicciolito, un triangolo avrebbe margini diversi tra base e punta
  if (inset) {
    const full = shapeFrame(t, 0, 0, t.width, t.height)
    const unit =
      t.shape === 'hexagon' ? null : t.shape === 'path' ? pathPolygon(t.shapePath) : undefined
    const poly =
      t.shape === 'hexagon'
        ? hexagonPoints(full.x, full.y, full.w, full.h).map((p): [number, number] => [p.x, p.y])
        : unit?.map(([px, py]): [number, number] => [full.x + px * full.w, full.y + py * full.h])
    if (poly)
      return (
        <path
          d={`M${insetPolygon(poly, inset)
            .map(([px, py]) => `${px} ${py}`)
            .join('L')}Z`}
          transform={full.transform}
          {...paint}
        />
      )
  }
  switch (t.shape ?? 'rect') {
    case 'ellipse':
      return (
        <ellipse
          cx={x + w / 2}
          cy={y + h / 2}
          rx={w / 2}
          ry={h / 2}
          transform={transform}
          {...(paint as React.SVGProps<SVGEllipseElement>)}
        />
      )
    case 'hexagon':
      return (
        <path
          d={`M${hexagonPoints(x, y, w, h)
            .map((p) => `${p.x} ${p.y}`)
            .join('L')}Z`}
          transform={transform}
          {...paint}
        />
      )
    case 'path':
      if (t.shapePath?.trim())
        return (
          <path
            d={t.shapePath}
            transform={`${transform ?? ''} translate(${x} ${y}) scale(${w} ${h})`.trim()}
            {...paint}
            // il tracciato è in coordinate 0-1: il tratto si misura in pixel dello schermo
            vectorEffect="non-scaling-stroke"
            strokeWidth={
              paint.strokeWidth !== undefined ? Number(paint.strokeWidth) * scale : undefined
            }
            strokeDasharray={
              typeof paint.strokeDasharray === 'string'
                ? paint.strokeDasharray
                    .split(/[\s,]+/)
                    .map((v) => Number(v) * scale)
                    .join(' ')
                : undefined
            }
          />
        )
      break
  }
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={Math.max(0, t.cornerRadius - inset)}
      transform={transform}
      {...(paint as React.SVGProps<SVGRectElement>)}
    />
  )
}

/** Il primo livello dell'elenco è quello in cima, come nel pannello livelli */
/**
 * Altezza del contenuto dei testi seguiti da una cornice (model/fitText.ts), in mm, per testo e
 * larghezza: le carte mostrate di nuovo (al tavolo, nella griglia) partono già dalla misura giusta
 */
const contentMemory = new Map<string, number>()

export function LayerList({
  layers: saved,
  uid
}: {
  layers: Layer[]
  uid: string
}): React.JSX.Element {
  const [measured, setMeasured] = useState<Record<string, number>>({})
  // le altezze dei testi: quelle misurate qui, se no quelle ricordate (alla larghezza che il
  // testo ha nella cornice, che non dipende dall'altezza)
  const heights = useMemo(() => {
    const first = applyFitText(saved, {})
    const out: Record<string, number> = {}
    for (const l of first.layers) {
      if (!first.measure.has(l.id) || l.type !== 'text') continue
      const h = measured[l.id] ?? contentMemory.get(measureKey(l))
      if (h !== undefined) out[l.id] = h
    }
    return out
  }, [saved, measured])
  const { layers, measure } = useMemo(() => applyFitText(saved, heights), [saved, heights])
  const onBox = useContext(FittedBoxContext)
  useEffect(() => {
    if (!onBox) return
    const was = new Map(saved.map((l) => [l.id, l]))
    for (const l of layers) {
      const o = was.get(l.id)
      if (!o || l.type === 'value' || l.type === 'snap') continue
      const moved = o !== l && (o.x !== l.x || o.y !== l.y || o.w !== l.w || o.h !== l.h)
      onBox(l.id, moved ? { x: l.x, y: l.y, w: l.w, h: l.h } : null)
    }
  }, [onBox, saved, layers])
  const report = useCallback((id: string, key: string, mm: number): void => {
    if (contentMemory.size > 4000) contentMemory.clear()
    contentMemory.set(key, mm)
    setMeasured((m) =>
      m[id] !== undefined && Math.abs(m[id] - mm) < 0.01 ? m : { ...m, [id]: mm }
    )
  }, [])
  return (
    <>
      {[...layers].reverse().map((l) => (
        <LayerView
          key={l.id}
          layer={l}
          uid={uid}
          wrap={l.type === 'text' && l.blocks ? wrapObstacles(layers, l) : undefined}
          onContent={measure.has(l.id) ? report : undefined}
        />
      ))}
    </>
  )
}

function LayerView({
  layer: l,
  uid,
  wrap,
  onContent
}: {
  layer: Layer
  uid: string
  /** I livelli sopra che il testo con le funzioni avanzate evita */
  wrap?: WrapObstacle[]
  /** Per un testo seguito da una cornice: riceve l'altezza del suo contenuto in mm */
  onContent?: ContentReport
}): React.JSX.Element | null {
  if (!l.visible || l.type === 'value' || l.type === 'snap') return null
  const id = `${uid}-${l.id}`
  const { x: ax, y: ay } = anchorPoint(l)
  const fx = !!(l.shadow || l.innerShadow || l.bevel)
  return (
    <g
      transform={l.rotation ? `rotate(${l.rotation} ${ax} ${ay})` : undefined}
      opacity={l.opacity < 1 ? l.opacity : undefined}
      filter={fx ? `url(#${id}-fx)` : undefined}
      style={l.blend !== 'normal' ? { mixBlendMode: l.blend } : undefined}
    >
      {fx && (
        <defs>
          <LayerEffects id={`${id}-fx`} layer={l} />
        </defs>
      )}
      {l.fade && <FadeMask id={`${id}-fade`} layer={l} fade={l.fade} />}
      <g mask={l.fade ? `url(#${id}-fade)` : undefined}>
        <g transform={l.type === 'image' ? undefined : flipTransform(l)}>
          {l.type === 'shape' && <ShapeView layer={l} id={id} />}
          {l.type === 'grid' && <GridView layer={l} id={id} uid={uid} />}
          {l.type === 'image' && <ImageView layer={l} id={id} />}
          {l.type === 'text' &&
            (l.blocks ? (
              // i componenti disegnati dentro il testo (schemi, anatomie, figure) non sono quelli
              // da controllare: senza la misura del testo che esce costano molto meno
              <OverflowCheckContext.Provider value={false}>
                <DocTextLayer layer={l} wrap={wrap} />
              </OverflowCheckContext.Provider>
            ) : l.curve ? (
              richCurve(l.text) ? (
                <CurvedMarkupView layer={l} id={id} />
              ) : (
                <CurvedTextView layer={l} id={id} />
              )
            ) : (
              <TextView layer={l} id={id} onContent={onContent} />
            ))}
          {l.type === 'group' && <GroupView layer={l} id={id} uid={uid} />}
        </g>
      </g>
    </g>
  )
}

/**
 * Gli effetti del livello in un solo filtro: rilievo e ombra interna sopra il livello, dentro i
 * suoi bordi; l'ombra sotto, fuori. Il rilievo sono due ombre interne: chiara dalla parte della
 * luce, scura dall'altra
 */
function LayerEffects({ id, layer: l }: { id: string; layer: LayerBase }): React.JSX.Element {
  const inner = (
    key: string,
    color: string,
    blur: number,
    dx: number,
    dy: number,
    opacity = 1
  ): React.JSX.Element[] => [
    <feOffset key={`${key}o`} in="SourceAlpha" dx={dx} dy={dy} result={`${key}-off`} />,
    <feGaussianBlur
      key={`${key}b`}
      in={`${key}-off`}
      stdDeviation={blur / 2}
      result={`${key}-blur`}
    />,
    <feComposite
      key={`${key}c`}
      in="SourceAlpha"
      in2={`${key}-blur`}
      operator="out"
      result={`${key}-edge`}
    />,
    <feFlood key={`${key}f`} floodColor={color} floodOpacity={opacity} result={`${key}-color`} />,
    <feComposite
      key={`${key}i`}
      in={`${key}-color`}
      in2={`${key}-edge`}
      operator="in"
      result={key}
    />
  ]
  const parts: React.JSX.Element[] = []
  const over: string[] = []
  if (l.bevel) {
    const a = (l.bevel.angle * Math.PI) / 180
    // la luce viene da angle (120 = in alto a sinistra): un'ombra interna bianca spostata in
    // direzione opposta alla luce schiarisce i bordi illuminati, una nera scurisce gli altri
    const dx = -Math.cos(a) * l.bevel.size
    const dy = Math.sin(a) * l.bevel.size
    parts.push(...inner('fx-hl', '#FFFFFF', l.bevel.size, dx, dy, l.bevel.strength))
    parts.push(...inner('fx-sh', '#000000', l.bevel.size, -dx, -dy, l.bevel.strength))
    over.push('fx-hl', 'fx-sh')
  }
  if (l.innerShadow) {
    const s = l.innerShadow
    parts.push(...inner('fx-in', s.color, s.blur, s.dx, s.dy))
    over.push('fx-in')
  }
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      {parts}
      <feMerge result="fx-all">
        <feMergeNode in="SourceGraphic" />
        {over.map((k) => (
          <feMergeNode key={k} in={k} />
        ))}
      </feMerge>
      {l.shadow && (l.shadow.strength ?? 1) === 1 && (
        <feDropShadow
          in="fx-all"
          dx={l.shadow.dx}
          dy={l.shadow.dy}
          stdDeviation={l.shadow.blur / 2}
          floodColor={l.shadow.color}
        />
      )}
      {/* con l'intensità la sagoma sfocata si moltiplica: più scura senza allargarsi */}
      {l.shadow && (l.shadow.strength ?? 1) !== 1 && (
        <>
          <feGaussianBlur in="fx-all" stdDeviation={l.shadow.blur / 2} />
          <feOffset dx={l.shadow.dx} dy={l.shadow.dy} />
          <feComponentTransfer result="fx-sd-a">
            <feFuncA type="linear" slope={l.shadow.strength} />
          </feComponentTransfer>
          <feFlood floodColor={l.shadow.color} />
          <feComposite in2="fx-sd-a" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="fx-all" />
          </feMerge>
        </>
      )}
    </filter>
  )
}

function strokeProps(
  s: Stroke | null,
  fontSizeMm?: number
): {
  stroke?: string
  strokeWidth?: number
  strokeDasharray?: string
  strokeLinecap?: 'round'
  strokeLinejoin?: 'round'
} {
  if (!s) return {}
  const w = strokeWidth(s, fontSizeMm)
  return { stroke: s.color, strokeWidth: w, ...dash(s, w), ...roundEnds(s) }
}

/** Estremità e angoli tondi del contorno */
const roundEnds = (s: Stroke): { strokeLinecap?: 'round'; strokeLinejoin?: 'round' } =>
  s.round ? { strokeLinecap: 'round', strokeLinejoin: 'round' } : {}

/** Trattini lunghi tre volte lo spessore; i punti sono trattini nulli con le estremità tonde */
function dash(s: Stroke, w: number): { strokeDasharray?: string; strokeLinecap?: 'round' } {
  if (s.dash === 'dashed') return { strokeDasharray: `${3 * w} ${2 * w}` }
  if (s.dash === 'dotted') return { strokeDasharray: `0 ${2 * w}`, strokeLinecap: 'round' }
  return {}
}

function strokeWidth(s: Stroke, fontSizeMm = 0): number {
  return typeof s.width === 'string' ? (parseFloat(s.width) / 100) * fontSizeMm : s.width
}

/**
 * Maschera della dissolvenza, nel riquadro del livello: bianco opaco mostra, trasparente
 * nasconde. Ciò che esce dal riquadro (ombre, contorni) prende l'opacità del bordo più vicino.
 */
function FadeMask({
  id,
  layer: l,
  fade: f
}: {
  id: string
  layer: LayerBase
  fade: Fade
}): React.JSX.Element {
  const stops = (
    <>
      <stop offset={f.start} stopColor="#FFFFFF" stopOpacity={f.from} />
      <stop offset={f.end} stopColor="#FFFFFF" stopOpacity={f.to} />
    </>
  )
  const pad = Math.max(l.w, l.h)
  return (
    <defs>
      {f.kind === 'linear' ? (
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" {...linearEnds(f.angle, l)}>
          {stops}
        </linearGradient>
      ) : (
        <radialGradient
          id={`${id}-g`}
          gradientUnits="userSpaceOnUse"
          cx={l.x + l.w / 2}
          cy={l.y + l.h / 2}
          r={Math.hypot(l.w, l.h) / 2}
        >
          {stops}
        </radialGradient>
      )}
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x={l.x - pad}
        y={l.y - pad}
        width={l.w + 2 * pad}
        height={l.h + 2 * pad}
      >
        <rect
          x={l.x - pad}
          y={l.y - pad}
          width={l.w + 2 * pad}
          height={l.h + 2 * pad}
          fill={`url(#${id}-g)`}
        />
      </mask>
    </defs>
  )
}

/** Sfumatura di un riempimento, nel riquadro dato */
function GradientDef({
  id,
  gradient: g,
  box
}: {
  id: string
  gradient: Gradient
  box: { x: number; y: number; w: number; h: number }
}): React.JSX.Element {
  const stops = smoothStops(g.stops).map((s, i) => (
    <stop
      key={i}
      offset={s.at}
      stopColor={s.color}
      stopOpacity={s.opacity < 1 ? s.opacity : undefined}
    />
  ))
  return (
    <defs>
      {g.kind === 'linear' ? (
        <linearGradient id={id} gradientUnits="userSpaceOnUse" {...linearEnds(g.angle, box)}>
          {stops}
        </linearGradient>
      ) : (
        <radialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          cx={box.x + box.w / 2}
          cy={box.y + box.h / 2}
          r={Math.hypot(box.w, box.h) / 2}
        >
          {stops}
        </radialGradient>
      )}
    </defs>
  )
}

const roundedCache = new WeakMap<ShapeLayer, string | null>()
/** Il tracciato arrotondato di una forma `path`, calcolato una volta per livello */
function roundedD(l: ShapeLayer): string | null {
  if (!(l.radius > 0) && !l.corners) return null
  if (!roundedCache.has(l)) roundedCache.set(l, roundedPathD(l))
  return roundedCache.get(l)!
}

function ShapeView({ layer: l, id }: { layer: ShapeLayer; id: string }): React.JSX.Element {
  const gradient = isGradient(l.fill) ? parseGradient(l.fill) : null
  // il tracciato è in coordinate 0-1: la sfumatura si calcola nello stesso spazio
  const def = gradient && (
    <GradientDef
      id={`${id}-fill`}
      gradient={gradient}
      box={l.shape === 'path' && !l.combined && !roundedD(l) ? { x: 0, y: 0, w: 1, h: 1 } : l}
    />
  )
  const fill = gradient ? `url(#${id}-fill)` : (l.fill ?? 'none')
  // il contorno sfumato, nello stesso spazio del riempimento
  const line = strokePaint(
    l.stroke,
    `${id}-stroke`,
    l.shape === 'path' && !l.combined && !roundedD(l) ? { x: 0, y: 0, w: 1, h: 1 } : l
  )
  return (
    <>
      {def}
      {line.def}
      <ShapeBody layer={l} fill={fill} stroke={line.stroke} />
    </>
  )
}

/**
 * Il contorno sfumato di un testo o di un'immagine: il filtro allarga la sagoma e la riempie con
 * un rettangolo sfumato (feImage). La sfumatura va sul riquadro `box`; il rettangolo lo supera di
 * `pad`, dove il contorno esce dal riquadro, con i colori dei due capi
 */
function outlinePaint(
  color: string,
  id: string,
  box: { x: number; y: number; w: number; h: number },
  pad: number
): {
  def: React.JSX.Element | null
  paint?: { id: string; x: number; y: number; w: number; h: number }
} {
  const g = isGradient(color) ? parseGradient(color) : null
  if (!g) return { def: null }
  const rect = { x: box.x - pad, y: box.y - pad, w: box.w + 2 * pad, h: box.h + 2 * pad }
  return {
    paint: { id: `${id}-r`, ...rect },
    def: (
      <>
        <GradientDef id={`${id}-g`} gradient={g} box={box} />
        <defs>
          <rect
            id={`${id}-r`}
            x={rect.x}
            y={rect.y}
            width={rect.w}
            height={rect.h}
            fill={`url(#${id}-g)`}
          />
        </defs>
      </>
    )
  }
}

/** Il primo colore di una sfumatura, o il colore com'è */
function solidOf(color: string): string {
  const g = isGradient(color) ? parseGradient(color) : null
  return g ? g.stops[0].color : color
}

/** Il colore di un testo sfumato in CSS: le lettere mostrano la sfumatura del riquadro */
function textPaint(color: string): React.CSSProperties {
  const g = isGradient(color) ? parseGradient(color) : null
  if (!g) return { color }
  return {
    // icone e segni che usano il colore del testo prendono il primo colore
    color: g.stops[0].color,
    backgroundImage: smoothCss(g.kind, g.angle, g.stops),
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  }
}

/** Il colore del contorno: a tinta unita resta com'è, sfumato diventa un url() con la sua sfumatura */
function strokePaint(
  s: Stroke | null,
  id: string,
  box: { x: number; y: number; w: number; h: number }
): { stroke?: string; def: React.JSX.Element | null } {
  if (!s || !isGradient(s.color)) return { def: null }
  const { fill, def } = paintOf(s.color, id, box)
  return { stroke: fill, def }
}

export function ShapeBody({
  layer: l,
  fill,
  stroke
}: {
  layer: ShapeLayer
  fill: string
  /** Il contorno sfumato (url della sfumatura), al posto del colore del contorno */
  stroke?: string
}): React.JSX.Element {
  const paint = { fill, ...strokeProps(l.stroke), ...(stroke && { stroke }) }
  switch (l.shape) {
    case 'ellipse':
      return <ellipse cx={l.x + l.w / 2} cy={l.y + l.h / 2} rx={l.w / 2} ry={l.h / 2} {...paint} />
    case 'polygon':
    case 'star':
      return (
        <path
          d={roundedPolygonPath(polygonVertices(l), l.radius)}
          strokeLinejoin="round"
          {...paint}
        />
      )
    case 'line': {
      const ink = {
        ...strokeProps(
          l.stroke ?? { color: isGradient(l.fill) ? '#000' : (l.fill ?? '#000'), width: 0.3 }
        ),
        ...(stroke && { stroke })
      }
      const cy = l.y + l.h / 2
      // curva: una quadratica con il centro a `bend` mm dalla retta
      const { from, control: c, to } = lineCurve(l)
      if (l.bend)
        return (
          <path d={`M${from.x},${from.y} Q${c.x},${c.y} ${to.x},${to.y}`} fill="none" {...ink} />
        )
      return <line x1={l.x} y1={cy} x2={l.x + l.w} y2={cy} {...ink} />
    }
    case 'path': {
      // il risultato di un gruppo combinato è già in mm
      if (l.combined) return <path d={l.combined} strokeLinejoin="round" {...paint} />
      // angoli arrotondati: il tracciato si ricalcola in mm
      const rounded = roundedD(l)
      if (rounded) return <path d={rounded} strokeLinejoin="round" {...paint} />
      // il tracciato è in coordinate 0-1: lo spessore si riporta in mm dividendo per la scala
      const sw = l.stroke ? l.stroke.width : 0
      const k = (l.w + l.h) / 2
      return (
        <path
          d={l.path}
          transform={`translate(${l.x} ${l.y}) scale(${l.w} ${l.h})`}
          fill={fill}
          stroke={stroke ?? l.stroke?.color}
          strokeWidth={typeof sw === 'number' ? sw / k : undefined}
          {...(l.stroke ? roundEnds(l.stroke) : {})}
          {...(l.stroke && typeof sw === 'number' ? dash(l.stroke, sw / k) : {})}
        />
      )
    }
    default:
      return <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={l.radius} {...paint} />
  }
}

/** Riempimento, a tinta unita o sfumato sul riquadro del livello */
function paintOf(
  color: string | null,
  id: string,
  box: { x: number; y: number; w: number; h: number }
): { fill: string; def: React.JSX.Element | null } {
  const gradient = color && isGradient(color) ? parseGradient(color) : null
  if (!gradient) return { fill: color ?? 'none', def: null }
  return { fill: `url(#${id})`, def: <GradientDef id={id} gradient={gradient} box={box} /> }
}

/** Griglia di caselle: lo sfondo col bordo, poi le caselle; vedi model/grid.ts */
/**
 * Griglia di caselle: lo sfondo col bordo, le caselle, poi il contenuto di ogni casella (il
 * gruppo scelto, legato alla casella e spostato dalla prima casella alla sua)
 */
/**
 * Le caselle raggruppate per aspetto, un tracciato per gruppo: senza regole un gruppo solo.
 * Le caselle nascoste non si disegnano; un raggio diverso ridisegna le sue caselle
 */
function cellGroups(l: GridLayer, cells: string[]): { look: CellLook; d: string }[] {
  const plain: CellLook = { fill: l.fill, stroke: l.stroke, radius: l.radius, hidden: false }
  if (!l.looks) return [{ look: plain, d: cells.join('') }]
  const byRadius = new Map<number, string[]>([[l.radius, cells]])
  const shaped = (radius: number): string[] => {
    let c = byRadius.get(radius)
    if (!c) byRadius.set(radius, (c = gridGeometry({ ...l, radius }).cells))
    return c
  }
  const groups = new Map<string, { look: CellLook; d: string }>()
  cells.forEach((_, i) => {
    const look = l.looks?.[i] ?? plain
    if (look.hidden) return
    const key = JSON.stringify([look.fill, look.stroke, look.radius])
    const g = groups.get(key) ?? { look, d: '' }
    g.d += shaped(look.radius)[i] ?? ''
    groups.set(key, g)
  })
  return [...groups.values()]
}

function GridView({
  layer: l,
  id,
  uid
}: {
  layer: GridLayer
  id: string
  uid: string
}): React.JSX.Element {
  const { cells, bounds: b, centers } = gridGeometry(l)
  const first = centers[0]
  // tutto si disegna spostato nell'angolo del livello: sfumature e ritaglio partono da 0, 0
  const box = { x: 0, y: 0, w: l.w, h: l.h }
  const back = paintOf(l.background, `${id}-bg`, box)
  const r = Math.max(0, Math.min(l.backgroundRadius, b.w / 2, b.h / 2))
  const groups = cellGroups(l, cells)
  const paints = groups.map((g, k) => paintOf(g.look.fill, `${id}-fill${k || ''}`, box))
  // i contorni sfumati: il bordo della griglia e quello delle caselle, sul riquadro del livello
  const border = strokePaint(l.border, `${id}-border`, box)
  const lines = groups.map((g, k) => strokePaint(g.look.stroke, `${id}-stroke${k || ''}`, box))
  return (
    <>
      {back.def}
      {border.def}
      {lines.map((p, k) => (
        <Fragment key={k}>{p.def}</Fragment>
      ))}
      {paints.map((p, k) => (
        <Fragment key={k}>{p.def}</Fragment>
      ))}
      {l.clip && (
        <defs>
          <clipPath id={`${id}-clip`}>
            <rect x={l.x} y={l.y} width={l.w} height={l.h} />
          </clipPath>
        </defs>
      )}
      <g clipPath={l.clip ? `url(#${id}-clip)` : undefined}>
        <g transform={`translate(${l.x} ${l.y})`}>
          {(l.background || l.border) && (
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={r || undefined}
              fill={back.fill}
              {...strokeProps(l.border)}
              {...(border.stroke && { stroke: border.stroke })}
            />
          )}
          {groups.map(
            ({ look, d }, k) =>
              (look.fill || look.stroke) && (
                <path
                  key={k}
                  d={d}
                  fill={paints[k].fill}
                  strokeLinejoin="round"
                  {...strokeProps(look.stroke)}
                  {...(lines[k].stroke && { stroke: lines[k].stroke })}
                />
              )
          )}
        </g>
        {first &&
          l.cells?.map((content, i) => {
            const c = centers[i]
            if (!c) return null
            const cut = l.clipCells && cells[i] ? `${id}-cell${i}` : null
            return (
              <g key={i} clipPath={cut ? `url(#${cut})` : undefined}>
                {cut && (
                  <defs>
                    <clipPath id={cut}>
                      <path d={cells[i]} transform={`translate(${l.x} ${l.y})`} />
                    </clipPath>
                  </defs>
                )}
                <g transform={`translate(${c.x - first.x} ${c.y - first.y})`}>
                  <LayerView layer={content} uid={`${uid}-${l.id}-c${i}`} />
                </g>
              </g>
            )
          })}
      </g>
    </>
  )
}

const PRESERVE: Record<ImageLayer['fit'], string> = {
  cover: 'xMidYMid slice',
  overflow: 'xMidYMid slice',
  contain: 'xMidYMid meet',
  stretch: 'none',
  original: 'xMidYMid meet',
  tile: 'xMidYMid meet'
}

/** Ingrandisce o riduce il riquadro dell'immagine intorno al centro */
function zoomRect<B extends { x: number; y: number; w: number; h: number }>(
  r: B,
  zoom: number
): { x: number; y: number; w: number; h: number } {
  if (zoom === 1 || !(zoom > 0)) return r
  const w = r.w * zoom
  const h = r.h * zoom
  return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }
}

function ImageView({ layer, id }: { layer: ImageLayer; id: string }): React.JSX.Element | null {
  const variables = useContext(VariablesContext)
  // un componente del progetto (card:Set/3), già legato ai dati della sua riga
  if (layer.component) return <ComponentView layer={layer} id={id} />
  if (isCardSource(layer.src)) return <Placeholder layer={layer} label={layer.src.trim()} />
  // un'icona composta: i suoi livelli nel riquadro del livello
  if (imageVariable(layer.src.split(':')[0], variables)?.layers)
    return (
      <LayeredImage
        src={layer.src}
        x={layer.x}
        y={layer.y}
        w={layer.w}
        h={layer.h}
        cover={layer.fit === 'cover'}
      />
    )
  // con la texture lo sfondo della variabile si ripete con ogni piastrella (ImageBody)
  if (layer.fit === 'tile') return <ImageBody layer={layer} id={id} />
  // con lo sfondo di una variabile l'immagine sta nel quadrato interno, sopra la forma
  const l = layer.backdrop ? { ...layer, ...backdropInner(layer, layer.backdrop) } : layer
  const view = <ImageBody layer={l} id={id} />
  if (!layer.backdrop) return view
  return (
    <g>
      <SvgBackdrop box={layer} backdrop={layer.backdrop} />
      {view}
    </g>
  )
}

/** Come si adatta la carta al riquadro: preserveAspectRatio dell'SVG che la contiene */
function componentAspect(l: ImageLayer): string {
  if (l.fit === 'stretch') return 'none'
  const a = l.align
  const x = a.endsWith('left') ? 'xMin' : a.endsWith('right') ? 'xMax' : 'xMid'
  const y = a.startsWith('top') ? 'YMin' : a.startsWith('bottom') ? 'YMax' : 'YMid'
  return `${x}${y} ${l.fit === 'cover' || l.fit === 'overflow' ? 'slice' : 'meet'}`
}

/**
 * Un componente del progetto dentro il riquadro del livello: la carta rifilata, con la sua forma,
 * adattata come un'immagine (di base intera, centrata)
 */
function ComponentView({ layer: l, id }: { layer: ImageLayer; id: string }): React.JSX.Element {
  const { template: t, side } = l.component!
  const standee = isStandee(t)
  const mirror = standee && side === 'back'
  const layers = side === 'front' || standee || backIsFront(t) ? t.front : t.back
  const outline = mirror ? { ...t, shapeFlipH: !t.shapeFlipH } : t
  return (
    <svg
      x={l.x}
      y={l.y}
      width={l.w}
      height={l.h}
      viewBox={`0 0 ${t.width} ${t.height}`}
      preserveAspectRatio={componentAspect(l)}
      overflow={l.fit === 'overflow' ? 'visible' : 'hidden'}
    >
      <defs>
        <clipPath id={`${id}-card`}>
          <CardOutline template={outline} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-card)`}>
        <g transform={mirror ? `translate(${t.width} 0) scale(-1 1)` : undefined}>
          <LayerList layers={layers} uid={`${id}c`} />
        </g>
      </g>
    </svg>
  )
}

/** mm di sovrapposizione tra le parti di una cornice a 9 sezioni */
const SLICE_OVERLAP = 0.05

function ImageBody({ layer: l, id }: { layer: ImageLayer; id: string }): React.JSX.Element | null {
  const assets = useContext(AssetsContext)
  const { t } = useI18n()
  const showEmpty = useContext(ShowEmptyContext)
  const res = resolveAsset(l.src, assets)
  const url = res.ok ? assetUrl(res.path) : null
  const natural = useImageSize(url)
  // il ritaglio prende una parte dell'immagine, che poi si adatta come se fosse l'immagine intera
  const crop = natural ? cropRect(l.crop) : null
  const size =
    natural && crop ? { ...natural, w: natural.w * crop.w, h: natural.h * crop.h } : natural
  if (!res.ok) {
    if (res.reason === 'empty' && showEmpty) return <Placeholder layer={l} label={l.name} />
    if (l.missing === 'hide' || res.reason === 'empty') return null
    // nel template il nome viene spesso da un campo: si mostra il campo, non un errore
    if (/\{[^}]+\}/.test(l.src)) return <Placeholder layer={l} label={l.src} />
    const key = res.reason === 'ambiguous' ? 'asset.ambiguous' : 'asset.missing'
    return <Placeholder layer={l} label={t(key, { name: l.src })} />
  }
  // un'immagine collegata da internet che non si scarica: come un file che manca
  if (!natural && url && isRemoteImage(l.src) && imageFailed(url)) {
    if (l.missing === 'hide') return null
    return (
      <Placeholder
        layer={l}
        label={t('asset.unreachable', {
          name:
            l.src
              .trim()
              .replace(/[?#].*$/, '')
              .split('/')
              .pop() ?? ''
        })}
      />
    )
  }
  // senza le dimensioni il ritaglio non si può applicare: meglio niente che l'immagine intera
  if ((l.crop || l.slice) && !natural) return null
  // l'immagine ruotata si adatta al riquadro con l'ingombro che ha da ruotata
  const angle = l.imageRotation % 360
  const rad = (angle * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  const turned =
    size && angle
      ? { ...size, w: size.w * cos + size.h * sin, h: size.w * sin + size.h * cos }
      : size
  // finché non si conoscono le dimensioni si lascia fare a preserveAspectRatio
  // "riempi" ruotato: l'immagine deve contenere il riquadro, cioè coprire l'ingombro del
  // riquadro ruotato all'indietro; "adatta" usa invece l'ingombro dell'immagine ruotata
  const fitted =
    turned && size && angle && (l.fit === 'cover' || l.fit === 'overflow')
      ? fitRect(
          l,
          {
            ...turned,
            mmPerUnit: Math.max((l.w * cos + l.h * sin) / size.w, (l.w * sin + l.h * cos) / size.h)
          },
          'original',
          l.align
        )
      : turned
        ? fitRect(l, turned, l.fit, l.align)
        : l
  const z = zoomRect(fitted, l.zoom)
  const r = { ...z, x: z.x + l.offsetX, y: z.y + l.offsetY }
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  // dentro l'ingombro ruotato l'immagine ha le sue proporzioni (tranne con "deforma")
  const k = size && turned && l.fit !== 'stretch' ? r.w / turned.w : 0
  const iw = k ? size!.w * k : r.w
  const ih = k ? size!.h * k : r.h
  const rect = angle
    ? { x: cx - iw / 2, y: cy - ih / 2, width: iw, height: ih }
    : { x: r.x, y: r.y, width: r.w, height: r.h }
  const turn = angle && !l.slice ? `rotate(${angle} ${cx} ${cy})` : undefined
  const flip =
    l.flipH || l.flipV
      ? `translate(${l.flipH ? 2 * l.x + l.w : 0} ${l.flipV ? 2 * l.y + l.h : 0}) scale(${l.flipH ? -1 : 1} ${l.flipV ? -1 : 1})`
      : undefined
  // un codice QR resta nero su bianco, altrimenti non si legge: niente tinta né regolazioni
  const adjusted =
    !isQrImage(l.src) &&
    (l.grayscale || l.brightness !== 1 || l.contrast !== 1 || l.saturation !== 1 || !!l.tint)
  // id diverso da quello degli effetti del livello (-fx): con lo stesso id un filtro solo valeva
  // per tutti e due, e Chromium perdeva la tinta delle immagini con ombra o rilievo
  const filter = adjusted ? `url(#${id}-adj)` : undefined
  const tile = l.fit === 'tile' && size
  const outline = l.stroke ? strokeWidth(l.stroke) : 0
  const ring = l.stroke ? outlinePaint(l.stroke.color, `${id}-ring`, l, outline) : { def: null }
  // ogni piastrella è la variabile intera, come nel testo: lo sfondo riempie la piastrella e
  // l'immagine si restringe del margine dello sfondo, intorno al centro
  const tileBackdrop = tile ? l.backdrop : undefined
  const pad = tileBackdrop ? tileBackdrop.pad : 0
  const place = tile
    ? { x: r.w * pad, y: r.h * pad, width: r.w * (1 - 2 * pad), height: r.h * (1 - 2 * pad) }
    : rect
  // con lo sfondo la tinta e le regolazioni valgono solo per l'immagine, non per la forma
  const tileFilter = tile && tileBackdrop ? filter : undefined
  const outerFilter = tile && tileBackdrop ? undefined : filter
  // le piastrelle che coprono il riquadro, se non sono troppe (altrimenti il pattern)
  const origins = tile ? tileOrigins(l, { x: r.x, y: r.y, w: r.w, h: r.h }, angle, cx, cy) : null
  // con la sola tinta (niente scala di grigi né regolazioni) le piastrelle usano una PNG già
  // colorata al posto del filtro
  const tintOnly =
    !!origins &&
    !!filter &&
    !!l.tint &&
    !isGradient(l.tint) &&
    !crop &&
    !l.grayscale &&
    l.brightness === 1 &&
    l.contrast === 1 &&
    l.saturation === 1
  const image =
    l.slice && natural && !tile ? (
      // cornice a 9 sezioni: ogni parte è un svg annidato col suo pezzo d'immagine come viewBox
      <g filter={filter}>
        {sliceCells(
          l,
          crop
            ? {
                x: crop.x * natural.w,
                y: crop.y * natural.h,
                w: crop.w * natural.w,
                h: crop.h * natural.h
              }
            : { x: 0, y: 0, w: natural.w, h: natural.h },
          l.slice
        ).map((c, i) => (
          <svg
            key={i}
            x={c.dst.x}
            y={c.dst.y}
            // le parti si sovrappongono di un soffio, altrimenti l'antialiasing lascia una riga chiara
            width={c.dst.w + (c.dst.x + c.dst.w < l.x + l.w - 1e-6 ? SLICE_OVERLAP : 0)}
            height={c.dst.h + (c.dst.y + c.dst.h < l.y + l.h - 1e-6 ? SLICE_OVERLAP : 0)}
            viewBox={`${c.src.x} ${c.src.y} ${c.src.w} ${c.src.h}`}
            preserveAspectRatio="none"
            overflow="hidden"
          >
            <image
              href={assetUrl(res.path)}
              width={natural.w}
              height={natural.h}
              preserveAspectRatio="none"
            />
          </svg>
        ))}
      </g>
    ) : crop && natural ? (
      // la parte ritagliata è il viewBox di un svg annidato che contiene l'immagine intera
      <g filter={tile ? (origins ? undefined : tileFilter) : filter}>
        <svg
          {...place}
          viewBox={`${crop.x * natural.w} ${crop.y * natural.h} ${crop.w * natural.w} ${crop.h * natural.h}`}
          preserveAspectRatio="none"
          overflow="hidden"
        >
          <image
            href={assetUrl(res.path)}
            width={natural.w}
            height={natural.h}
            preserveAspectRatio="none"
          />
        </svg>
      </g>
    ) : (
      <image
        href={assetUrl(res.path)}
        {...place}
        preserveAspectRatio={size ? 'none' : PRESERVE[l.fit]}
        filter={tile ? (origins ? undefined : tileFilter) : filter}
      />
    )
  return (
    <>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={l.radius} />
        </clipPath>
        {adjusted && <ImageFilter id={`${id}-adj`} layer={l} />}
        {tile && !origins && (
          // la piastrella parte dalla posizione dell'immagine allineata e si ripete in ogni verso
          <pattern
            id={`${id}-tile`}
            patternUnits="userSpaceOnUse"
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            patternTransform={turn}
          >
            {tileBackdrop && (
              <SvgBackdrop box={{ x: 0, y: 0, w: r.w, h: r.h }} backdrop={tileBackdrop} />
            )}
            {image}
          </pattern>
        )}
      </defs>
      {/* il contorno segue la sagoma di ciò che si vede (la trasparenza della PNG o della SVG),
          come quello del testo; su un'immagine opaca la sagoma è il rettangolo dell'immagine */}
      {ring.def}
      {outline > 0 && l.stroke && (
        <defs>
          <filter
            id={`${id}-outline`}
            filterUnits="userSpaceOnUse"
            x={l.x - l.w / 2 - outline}
            y={l.y - l.h / 2 - outline}
            width={2 * l.w + 2 * outline}
            height={2 * l.h + 2 * outline}
          >
            <TextOutline
              r={outline}
              color={l.stroke.color}
              soft={outline * 0.3}
              paint={ring.paint}
            />
          </filter>
        </defs>
      )}
      <g filter={outline > 0 ? `url(#${id}-outline)` : undefined}>
        {/* "lascia uscire": la parte fuori dal riquadro resta visibile (la carta ritaglia comunque) */}
        <g clipPath={l.fit === 'overflow' ? undefined : `url(#${id}-clip)`}>
          {tile && origins ? (
            // gli sfondi sotto, le immagini sopra, ogni piastrella con i suoi elementi
            <g transform={flip}>
              <g transform={turn}>
                {tileBackdrop &&
                  origins.map((o, i) => (
                    <g key={i} transform={`translate(${o.x} ${o.y})`}>
                      <SvgBackdrop box={{ x: 0, y: 0, w: r.w, h: r.h }} backdrop={tileBackdrop} />
                    </g>
                  ))}
                <TileImages
                  origins={origins}
                  url={assetUrl(res.path)}
                  tint={tintOnly ? l.tint : null}
                  place={place}
                  image={image}
                  filter={filter}
                />
              </g>
            </g>
          ) : tile ? (
            <rect
              x={l.x}
              y={l.y}
              width={l.w}
              height={l.h}
              fill={`url(#${id}-tile)`}
              transform={flip}
              filter={outerFilter}
            />
          ) : (
            <g transform={flip}>
              <g transform={turn}>{image}</g>
            </g>
          )}
        </g>
      </g>
    </>
  )
}

/**
 * Le immagini delle piastrelle. Con la sola tinta ognuna è la stessa PNG già colorata (nel PDF
 * entra una volta); altrimenti le regolazioni valgono una volta sola per tutte, perché un filtro
 * per piastrella nel PDF diventerebbe un'immagine per piastrella.
 */
function TileImages({
  origins,
  url,
  tint,
  place,
  image,
  filter
}: {
  origins: { x: number; y: number }[]
  url: string
  tint: string | null
  place: { x: number; y: number; width: number; height: number }
  image: React.JSX.Element
  filter: string | undefined
}): React.JSX.Element {
  const tinted = useTintedImage(url, tint, place.width, place.height)
  if (tinted)
    return (
      <>
        {origins.map((o, i) => (
          <image
            key={i}
            href={tinted}
            x={o.x + place.x}
            y={o.y + place.y}
            width={place.width}
            height={place.height}
            preserveAspectRatio="none"
          />
        ))}
      </>
    )
  return (
    <g filter={filter}>
      {origins.map((o, i) => (
        <g key={i} transform={`translate(${o.x} ${o.y})`}>
          {image}
        </g>
      ))}
    </g>
  )
}

/**
 * Regolazioni dell'immagine e tinta, in quest'ordine: saturazione (zero per la scala di
 * grigi), luminosità e contrasto, poi la tinta che ricolora mantenendo la trasparenza. La tinta
 * si stende sopra l'immagine: piena la ricolora del tutto, semitrasparente (#00000033) la
 * scurisce o la colora solo in parte, e l'immagine resta opaca.
 */
/** Una sfumatura come immagine SVG (data URL) quadrata, da stendere su un riquadro */
function gradientImage(color: string): string | null {
  const g = parseGradient(color)
  if (!g) return null
  const stops = smoothStops(g.stops)
    .map((x) => `<stop offset="${x.at}" stop-color="${x.color}" stop-opacity="${x.opacity}"/>`)
    .join('')
  const e = linearEnds(g.angle, { x: 0, y: 0, w: 100, h: 100 })
  const def =
    g.kind === 'linear'
      ? `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}">${stops}</linearGradient>`
      : `<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="${Math.hypot(100, 100) / 2}">${stops}</radialGradient>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" preserveAspectRatio="none"><defs>${def}</defs><rect width="100" height="100" fill="url(#g)"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function ImageFilter({ id, layer: l }: { id: string; layer: ImageLayer }): React.JSX.Element {
  const sat = l.grayscale ? 0 : l.saturation
  const slope = l.brightness * l.contrast
  const intercept = 0.5 - 0.5 * l.contrast
  // una tinta sfumata: un'immagine della sfumatura stesa sull'immagine, in unità del suo
  // riquadro (l'immagine può stare in un svg annidato con unità sue)
  const tintImage = l.tint && isGradient(l.tint) ? gradientImage(l.tint) : null
  return (
    <>
      <filter
        id={id}
        colorInterpolationFilters="sRGB"
        primitiveUnits={tintImage ? 'objectBoundingBox' : undefined}
      >
        {sat !== 1 && <feColorMatrix type="saturate" values={String(sat)} result="adjusted" />}
        {(l.brightness !== 1 || l.contrast !== 1) && (
          <feComponentTransfer result="adjusted">
            <feFuncR type="linear" slope={slope} intercept={intercept} />
            <feFuncG type="linear" slope={slope} intercept={intercept} />
            <feFuncB type="linear" slope={slope} intercept={intercept} />
          </feComponentTransfer>
        )}
        {l.tint && (
          <>
            {tintImage ? (
              <feImage
                href={tintImage}
                x={0}
                y={0}
                width={1}
                height={1}
                preserveAspectRatio="none"
              />
            ) : (
              <feFlood floodColor={l.tint} />
            )}
            <feComposite in2="SourceAlpha" operator="in" />
            <feComposite
              in2={
                sat !== 1 || l.brightness !== 1 || l.contrast !== 1 ? 'adjusted' : 'SourceGraphic'
              }
              operator="over"
            />
          </>
        )}
      </filter>
    </>
  )
}

function Placeholder({ layer: l, label }: { layer: LayerBase; label: string }): React.JSX.Element {
  return (
    <g>
      <rect
        x={l.x}
        y={l.y}
        width={l.w}
        height={l.h}
        fill="#E9E4DA"
        stroke="#B3A994"
        strokeWidth={0.2}
        strokeDasharray="1 0.6"
      />
      <text
        x={l.x + l.w / 2}
        y={l.y + l.h / 2}
        fontSize={Math.min(2.4, l.h / 3)}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#6B6255"
        fontFamily="monospace"
      >
        {label}
      </text>
    </g>
  )
}

const VALIGN: Record<TextLayer['valign'], string> = {
  top: 'flex-start',
  middle: 'center',
  bottom: 'flex-end'
}

/**
 * Il contenuto disegnato (testo e immagini) esce dall'area del riquadro? scrollHeight conta
 * l'altezza di riga intera: un'icona grande in una riga alta "esce" anche se si vede tutta.
 * Qui si guardano i rettangoli dei caratteri e delle immagini, riportati nelle coordinate del
 * foreignObject; con rotazioni non multiple di 90° sono un po' più larghi del vero.
 */
function inkOverflows(fo: SVGForeignObjectElement, box: HTMLElement, inner: HTMLElement): boolean {
  const ctm = fo.getScreenCTM()
  if (!ctm) return true
  const back = ctm.inverse()
  const cs = getComputedStyle(box)
  const left = parseFloat(cs.paddingLeft) - 1.5
  const top = parseFloat(cs.paddingTop) - 1.5
  const right = box.clientWidth - parseFloat(cs.paddingRight) + 1.5
  const bottom = box.clientHeight - parseFloat(cs.paddingBottom) + 1.5
  const outside = (r: DOMRect): boolean => {
    if (!r.width && !r.height) return false
    for (const [x, y] of [
      [r.left, r.top],
      [r.right, r.top],
      [r.left, r.bottom],
      [r.right, r.bottom]
    ]) {
      const q = new DOMPoint(x, y).matrixTransform(back)
      if (q.x < left || q.x > right || q.y < top || q.y > bottom) return true
    }
    return false
  }
  const range = document.createRange()
  const walk = document.createTreeWalker(inner, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent?.trim()) continue
      range.selectNodeContents(n)
      for (const r of range.getClientRects()) if (outside(r)) return true
    } else if (
      (n as Element).childNodes.length === 0 &&
      outside((n as Element).getBoundingClientRect())
    )
      return true
  }
  return false
}

/**
 * Il testo non si può ancora misurare: un'immagine nel riquadro si sta caricando (fino ad allora
 * è larga zero), un'icona colorata non conosce ancora le proporzioni, o un font si sta caricando
 * (fino ad allora il testo usa quello di riserva). Va chiamata dopo aver letto le misure del
 * riquadro: è l'impaginazione a chiedere al browser i font che servono.
 */
function measurePending(el: HTMLElement): boolean {
  for (const img of el.querySelectorAll('img')) if (!img.complete) return true
  if (el.querySelector('[data-gc-pending]')) return true
  return document.fonts.status === 'loading'
}

/**
 * Testo curvo: una riga sola lungo un arco che attraversa il riquadro (curve > 0 a ponte, < 0 a
 * coppa). Il markup si legge come testo semplice: niente icone, grassetti o a capo. Con shrink e
 * grow il corpo si adatta alla lunghezza dell'arco; con truncate il testo si stringe sull'arco.
 */
function CurvedTextView({ layer: l, id }: { layer: TextLayer; id: string }): React.JSX.Element {
  const showEmpty = useContext(ShowEmptyContext)
  const empty = showEmpty && !l.text.trim()
  const textRef = useRef<SVGTextElement>(null)
  const raw = empty ? l.name : plainText(l.text).replace(/\s*\n\s*/g, ' ')
  const text =
    l.transform === 'upper'
      ? raw.toUpperCase()
      : l.transform === 'lower'
        ? raw.toLowerCase()
        : l.transform === 'capitalize'
          ? raw.replace(/(^|\s)(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())
          : raw
  const s = TEXT_SCALE
  const [pad0, pad1, pad2, pad3] = l.paddingSides ?? [l.padding, l.padding, l.padding, l.padding]
  /** il corpo trovato misurando, per la chiave del testo che si misura */
  const [fitted, setFitted] = useState<{ key: string; size: number; over: boolean } | null>(null)
  const [arrivals, setArrivals] = useState(0)
  useLayoutEffect(() => {
    const again = (): void => setArrivals((n) => n + 1)
    document.fonts.addEventListener('loadingdone', again)
    return () => document.fonts.removeEventListener('loadingdone', again)
  }, [])
  const key = `${arrivals}|${text}|${l.size}|${l.w}|${l.h}|${l.font}|${l.weight}|${l.italic}|${l.letterSpacing}|${l.features}|${l.curve}|${l.fit}|${l.minSize}|${l.maxSize}|${pad0}|${pad1}|${pad2}|${pad3}`
  const base = l.fit === 'grow' ? Math.max(l.minSize, l.maxSize) : l.size
  const size = fitted && fitted.key === key ? fitted.size : base
  const sizeMm = size * PT_TO_MM
  // l'arco si calcola già nelle unità del disegno (decimi di mm): i flag dell'arco restano 0 e 1
  const scaled = curveArc({
    x: pad3 * TEXT_SCALE,
    y: pad0 * TEXT_SCALE,
    w: Math.max(0.1, l.w - pad1 - pad3) * TEXT_SCALE,
    h: Math.max(0.1, l.h - pad0 - pad2) * TEXT_SCALE,
    curve: l.curve,
    size: sizeMm * TEXT_SCALE,
    valign: l.valign
  })
  const arc = { d: scaled.d, length: scaled.length / TEXT_SCALE }
  useLayoutEffect(() => {
    const el = textRef.current
    if (!el || (fitted && fitted.key === key)) return
    if (document.fonts.status === 'loading') return
    // la lunghezza del testo al corpo con cui è disegnato, in decimi di mm
    const long = el.getComputedTextLength() / s
    const room = arc.length
    let next = base
    if (long > 0 && (l.fit === 'shrink' || l.fit === 'grow')) {
      const want = (base * room) / long
      next =
        l.fit === 'shrink'
          ? Math.max(l.minSize, Math.min(base, Math.floor(want * 2) / 2))
          : Math.max(Math.min(l.minSize, l.maxSize), Math.min(base, Math.floor(want * 2) / 2))
    }
    const over = long * (next / base) > room + 0.2
    setFitted({ key, size: next, over: !empty && over })
  }, [key, base, arc.length, l.fit, l.minSize, l.maxSize, fitted, empty, s])
  const over = !!(fitted && fitted.key === key && fitted.over)
  const outline = l.stroke ? strokeWidth(l.stroke, sizeMm) * s : 0
  const fill = paintOf(l.color, `${id}-fill`, { x: 0, y: 0, w: l.w * s, h: l.h * s })
  const ring = l.stroke
    ? outlinePaint(l.stroke.color, `${id}-ring`, { x: 0, y: 0, w: l.w * s, h: l.h * s }, outline)
    : { def: null }
  const pathId = `${id}-curve`
  const anchor =
    l.align === 'center' || l.align === 'justify' ? 'middle' : l.align === 'right' ? 'end' : 'start'
  const offset = anchor === 'middle' ? '50%' : anchor === 'end' ? '100%' : '0%'
  return (
    <g
      transform={`translate(${l.x} ${l.y}) scale(${1 / s})`}
      data-text={l.name}
      data-pt={size}
      data-overflow={over ? l.name : undefined}
      data-overflow-fixed={over && l.fit !== 'shrink' && l.fit !== 'grow' ? '' : undefined}
      filter={outline > 0 ? `url(#${id}-outline)` : undefined}
    >
      <defs>
        <path id={pathId} d={arc.d} />
        {fill.def}
        {ring.def}
        {outline > 0 && l.stroke && (
          <filter
            id={`${id}-outline`}
            filterUnits="userSpaceOnUse"
            x={-outline - (l.w * s) / 2}
            y={-outline - (l.h * s) / 2}
            width={2 * l.w * s + 2 * outline}
            height={2 * l.h * s + 2 * outline}
          >
            <TextOutline r={outline} color={l.stroke.color} paint={ring.paint} />
          </filter>
        )}
      </defs>
      <text
        ref={textRef}
        fontFamily={`'${l.font}', sans-serif`}
        fontWeight={l.weight}
        fontStyle={l.italic ? 'italic' : 'normal'}
        fontSize={sizeMm * s}
        letterSpacing={`${(l.letterSpacing / 1000) * sizeMm * s}`}
        style={
          l.features || l.transform === 'smallcaps'
            ? {
                ...featureStyle(l.features),
                ...(l.transform === 'smallcaps' ? { fontVariantCaps: 'small-caps' as const } : {})
              }
            : undefined
        }
        fill={fill.fill}
        opacity={empty ? 0.35 : undefined}
        textDecoration={
          [l.underline && 'underline', l.strike && 'line-through'].filter(Boolean).join(' ') ||
          undefined
        }
        {...(l.fit === 'truncate' && over
          ? { textLength: arc.length * s, lengthAdjust: 'spacingAndGlyphs' }
          : {})}
      >
        <textPath href={`#${pathId}`} startOffset={offset} textAnchor={anchor}>
          {text}
        </textPath>
      </text>
    </g>
  )
}

/**
 * Testo curvo con stili e icone: la riga si misura dritta, in HTML come gli altri testi, poi ogni
 * lettera e ogni icona si mette al suo posto lungo l'arco, girata come l'arco in quel punto.
 */
function CurvedMarkupView({ layer: l, id }: { layer: TextLayer; id: string }): React.JSX.Element {
  const s = TEXT_SCALE
  const pieces = useMemo(
    () => curvePieces(l.text, l.transform === 'smallcaps' ? 'none' : l.transform),
    [l.text, l.transform]
  )
  const measureRef = useRef<HTMLDivElement>(null)
  const [pad0, pad1, pad2, pad3] = l.paddingSides ?? [l.padding, l.padding, l.padding, l.padding]
  /** Posizioni misurate (in unità del disegno, al corpo base) per la chiave dei pezzi */
  const [metrics, setMetrics] = useState<{
    key: string
    x: number[]
    w: number[]
    width: number
    baseline: number
    height: number
  } | null>(null)
  const [arrivals, setArrivals] = useState(0)
  useLayoutEffect(() => {
    const again = (): void => setArrivals((n) => n + 1)
    const el = measureRef.current
    const image = (e: Event): void => {
      if (e.target instanceof HTMLImageElement) again()
    }
    el?.addEventListener('load', image, true)
    el?.addEventListener('error', image, true)
    document.fonts.addEventListener('loadingdone', again)
    return () => {
      el?.removeEventListener('load', image, true)
      el?.removeEventListener('error', image, true)
      document.fonts.removeEventListener('loadingdone', again)
    }
  }, [])
  const base = l.fit === 'grow' ? Math.max(l.minSize, l.maxSize) : l.size
  const baseMm = base * PT_TO_MM
  const key = `${arrivals}|${l.text}|${l.transform}|${base}|${l.font}|${l.weight}|${l.italic}|${l.letterSpacing}|${l.features}`
  useLayoutEffect(() => {
    const el = measureRef.current
    if (!el || (metrics && metrics.key === key)) return
    if (document.fonts.status === 'loading') return
    const spans = [...el.querySelectorAll<HTMLElement>('[data-piece]')]
    const mark = el.querySelector<HTMLElement>('[data-baseline]')
    setMetrics({
      key,
      x: spans.map((p) => p.offsetLeft),
      w: spans.map((p) => p.offsetWidth),
      width: el.scrollWidth,
      baseline: mark ? mark.offsetTop : baseMm * s * 0.8,
      height: el.offsetHeight
    })
  })
  const ready = metrics && metrics.key === key ? metrics : null
  // l'arco al corpo base; con shrink e grow il corpo cambia in proporzione alla riga misurata
  const room = Math.max(0.1, l.w - pad1 - pad3) * s
  let f = 1
  if (ready && ready.width > 0 && (l.fit === 'shrink' || l.fit === 'grow')) {
    const want = (base * room) / ready.width
    const next =
      l.fit === 'shrink'
        ? Math.max(l.minSize, Math.min(base, Math.floor(want * 2) / 2))
        : Math.max(Math.min(l.minSize, l.maxSize), Math.min(base, Math.floor(want * 2) / 2))
    f = next / base
  }
  const size = base * f
  const sizeMm = size * PT_TO_MM
  const arc = curveArc({
    x: pad3 * s,
    y: pad0 * s,
    w: room,
    h: Math.max(0.1, l.h - pad0 - pad2) * s,
    curve: l.curve,
    size: sizeMm * s,
    valign: l.valign
  })
  const lineW = ready ? ready.width * f : 0
  const over = !!ready && lineW > arc.length + 2
  // con «tronca» le lettere si avvicinano finché la riga sta sull'arco
  const squeeze = over && l.fit === 'truncate' ? arc.length / lineW : 1
  const usedW = lineW * squeeze
  const start =
    l.align === 'center' || l.align === 'justify'
      ? -usedW / 2
      : l.align === 'right'
        ? arc.length / 2 - usedW
        : -arc.length / 2
  const outline = l.stroke ? strokeWidth(l.stroke, sizeMm) * s : 0
  const ring = l.stroke
    ? outlinePaint(l.stroke.color, `${id}-ring`, { x: 0, y: 0, w: l.w * s, h: l.h * s }, outline)
    : { def: null }
  const font: React.CSSProperties = {
    fontFamily: `'${l.font}', sans-serif`,
    fontWeight: l.weight,
    fontStyle: l.italic ? 'italic' : 'normal',
    fontSize: baseMm * s,
    lineHeight: 1.2,
    letterSpacing: `${l.letterSpacing / 1000}em`,
    ...featureStyle(l.features),
    ...(l.transform === 'smallcaps' ? { fontVariantCaps: 'small-caps' as const } : {}),
    ['--gc-ls' as string]: `${(l.letterSpacing / 1000) * baseMm * s}px`,
    // sull'arco ogni pezzo è un riquadro a sé: una sfumatura ripartirebbe a ogni pezzo, quindi
    // la scritta prende il primo colore
    color: solidOf(l.color),
    textDecorationLine:
      [l.underline && 'underline', l.strike && 'line-through'].filter(Boolean).join(' ') ||
      undefined,
    whiteSpace: 'pre'
  }
  /** La riga dritta; con `only` si vede solo quel pezzo (-1: tutti, per misurare) */
  const line = (only: number, ref?: React.Ref<HTMLDivElement>): React.JSX.Element => (
    <div ref={ref} style={{ ...font, display: 'inline-block', width: 'max-content' }}>
      <span data-baseline="" style={{ display: 'inline-block', width: 0, height: 0 }} />
      {pieces.map((p, i) => (
        <span
          key={i}
          data-piece=""
          style={only >= 0 && only !== i ? { visibility: 'hidden' } : undefined}
        >
          <InlineList list={[p.node]} unit={s} ratio={1} />
        </span>
      ))}
    </div>
  )
  const w = l.w * s
  const h = l.h * s
  return (
    <g
      transform={`translate(${l.x} ${l.y}) scale(${1 / s})`}
      data-text={l.name}
      data-pt={size}
      data-overflow={over && l.fit !== 'truncate' ? l.name : undefined}
      data-overflow-fixed={over && l.fit !== 'shrink' && l.fit !== 'grow' ? '' : undefined}
      filter={outline > 0 ? `url(#${id}-outline)` : undefined}
    >
      {ring.def}
      {outline > 0 && l.stroke && (
        <defs>
          <filter
            id={`${id}-outline`}
            filterUnits="userSpaceOnUse"
            x={-outline - w / 2}
            y={-outline - h / 2}
            width={2 * w + 2 * outline}
            height={2 * h + 2 * outline}
          >
            <TextOutline r={outline} color={l.stroke.color} paint={ring.paint} />
          </filter>
        </defs>
      )}
      {/* la riga dritta, invisibile: dà la larghezza e la posizione di ogni pezzo */}
      <foreignObject width={1} height={1} overflow="hidden" visibility="hidden">
        {line(-1, measureRef)}
      </foreignObject>
      {ready &&
        pieces.map((p, i) => {
          const pw = ready.w[i] ?? 0
          if (!pw && !p.ref) return null
          const u = start + (ready.x[i] + pw / 2) * f * squeeze
          const at = arcPoint({ x: pad3 * s, w: room, base: arc.base, sag: arc.sag }, u)
          // tutta la riga, con visibile solo questo pezzo: stessa linea di base della misura
          return (
            <g
              key={i}
              transform={`translate(${at.x} ${at.y}) rotate(${at.angle}) scale(${f}) translate(${-(ready.x[i] + pw / 2)} ${-ready.baseline})`}
            >
              <foreignObject width={ready.width} height={ready.height} overflow="visible">
                {line(i)}
              </foreignObject>
            </g>
          )
        })}
    </g>
  )
}

/** Il corpo trovato per ogni testo che si adatta al riquadro, al tavolo */
const fitMemory = new Map<string, { size: number; lo?: number; hi?: number; done?: boolean }>()

/** Riceve l'altezza del contenuto di un testo (id, chiave della misura, mm) */
type ContentReport = (id: string, key: string, mm: number) => void

/**
 * Ciò da cui dipende l'altezza del contenuto di un testo, tranne l'altezza del riquadro: con lo
 * stesso testo, la stessa larghezza e gli stessi caratteri il contenuto è alto uguale
 */
function measureKey(l: TextLayer): string {
  return `${l.text}|${l.size}|${l.w}|${l.font}|${l.weight}|${l.italic}|${l.lineHeight}|${l.padding}|${l.paddingSides}|${l.indent}|${l.wrap}|${l.balance}|${l.letterSpacing}|${l.features}|${l.transform}|${l.align}|${l.paragraphSpacing}|${l.style}`
}

function TextView({
  layer: l,
  id,
  onContent
}: {
  layer: TextLayer
  id: string
  onContent?: ContentReport
}): React.JSX.Element {
  const showEmpty = useContext(ShowEmptyContext)
  const empty = showEmpty && !l.text.trim()
  const boxRef = useRef<HTMLDivElement>(null)
  const [fitted, setFitted] = useState<{
    key: string
    size: number
    /** Con grow: il corpo più grande che sta e il più piccolo che non sta; done a ricerca finita */
    lo?: number
    hi?: number
    done?: boolean
  } | null>(null)
  // Immagini nel testo e font, finché non sono caricati, danno misure sbagliate: le immagini sono
  // larghe zero e il font di riserva ha un'altra larghezza. Misurare prima darebbe un corpo
  // troppo grande (grow) o troppo poco ridotto (shrink), e succedeva alla prima carta disegnata.
  // L'adattamento aspetta che sia tutto caricato e riparte a ogni immagine o font che arriva.
  const [arrivals, setArrivals] = useState(0)
  const waiting = useRef(false)
  const arrived = useCallback((): void => {
    if (!waiting.current) return
    waiting.current = false
    setArrivals((n) => n + 1)
  }, [])
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return
    const image = (e: Event): void => {
      if (e.target instanceof HTMLImageElement) arrived()
    }
    // load ed error non risalgono: si ascoltano nella fase di cattura
    el.addEventListener('load', image, true)
    el.addEventListener('error', image, true)
    document.fonts.addEventListener('loadingdone', arrived)
    document.fonts.addEventListener('loadingerror', arrived)
    return () => {
      el.removeEventListener('load', image, true)
      el.removeEventListener('error', image, true)
      document.fonts.removeEventListener('loadingdone', arrived)
      document.fonts.removeEventListener('loadingerror', arrived)
    }
  }, [arrived])
  const fitBase = `${l.text}|${l.size}|${l.w}|${l.h}|${l.font}|${l.weight}|${l.italic}|${l.lineHeight}|${l.fit}|${l.minSize}|${l.maxSize}|${l.padding}|${l.paddingSides}|${l.indent}|${l.wrap}|${l.balance}|${l.letterSpacing}|${l.features}|${l.transform}|${l.align}|${l.stroke?.width ?? ''}`
  const fitKey = `${arrivals}|${fitBase}`
  // al tavolo le stesse carte si mostrano e si nascondono di continuo: il corpo trovato si ricorda
  const remember = !useContext(OverflowCheckContext)
  // un testo seguito da una cornice si misura al suo corpo: non parte da un corpo già ridotto
  const known = remember && l.fit !== 'none' && !onContent ? fitMemory.get(fitBase) : undefined
  const growMin = Math.max(0.5, Math.min(l.minSize, l.maxSize))
  const growMax = Math.max(l.minSize, l.maxSize)
  const current =
    fitted && fitted.key === fitKey ? fitted : known ? { ...known, key: fitKey } : null
  useEffect(() => {
    if (!remember || !fitted?.done || fitted.key !== fitKey) return
    if (fitMemory.size > 4000) fitMemory.clear()
    fitMemory.set(fitBase, fitted)
  }, [remember, fitted, fitKey, fitBase])
  // con grow si prova prima il corpo massimo: un titolo corto lo raggiunge subito
  const size = current ? current.size : l.fit === 'grow' ? growMax : l.size
  const growDone = l.fit === 'grow' && !!current?.done

  // "riduci per stare nel riquadro": il corpo più grande, sceso di mezzo punto alla volta dal
  // corpo del livello, che sta nel riquadro, senza andare sotto il minimo. Si cerca a metà tra
  // i passi (lo = ultimo passo che non sta, hi = primo che sta): scendere di un passo per volta
  // faceva un aggiornamento per passo, e un corpo di 113 pt in un riquadro stretto ne chiedeva
  // più di duecento di fila, oltre il limite di React (errore #185, pagina bianca).
  const shrinkSteps = Math.max(0, Math.floor((l.size - l.minSize) / 0.5 + 1e-9))
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el || l.fit !== 'shrink' || current?.done) return
    const overflows =
      el.scrollHeight > el.clientHeight + 0.5 || el.scrollWidth > el.clientWidth + 0.5
    if (measurePending(el)) {
      waiting.current = true
      return
    }
    const step = Math.round((l.size - size) / 0.5)
    const lo = overflows ? step : (current?.lo ?? -1)
    const hi = overflows ? (current?.hi ?? shrinkSteps + 1) : step
    if (hi - lo <= 1) {
      const last = Math.min(hi, shrinkSteps)
      setFitted({ key: fitKey, size: l.size - last * 0.5, lo, hi, done: true })
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    setFitted({ key: fitKey, size: l.size - mid * 0.5, lo, hi })
  }, [fitKey, size, l.fit, l.size, shrinkSteps, current])

  // "ingrandisci o riduci per riempire il riquadro": ricerca a metà tra il corpo minimo e il
  // massimo, al mezzo punto; il testo prende il corpo più grande che sta nel riquadro
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el || l.fit !== 'grow' || current?.done) return
    const overflows =
      el.scrollHeight > el.clientHeight + 0.5 || el.scrollWidth > el.clientWidth + 0.5
    if (measurePending(el)) {
      waiting.current = true
      return
    }
    const lo = overflows ? (current?.lo ?? growMin) : size
    const hi = overflows ? size : (current?.hi ?? growMax + 0.5)
    if (!overflows && size >= growMax) {
      setFitted({ key: fitKey, size, lo, hi, done: true })
      return
    }
    if (overflows && size <= growMin) {
      setFitted({ key: fitKey, size: growMin, lo: growMin, hi: growMin, done: true })
      return
    }
    if (hi - lo <= 0.5) {
      setFitted({ key: fitKey, size: lo, lo, hi, done: true })
      return
    }
    // il mezzo, al mezzo punto, sempre strettamente tra i due estremi
    const mid = Math.min(hi - 0.25, Math.max(lo + 0.25, Math.round(lo + hi) / 2))
    setFitted({ key: fitKey, size: mid, lo, hi })
  }, [fitKey, size, l.fit, growMin, growMax, current])

  // l'altezza del contenuto, per la cornice che segue il testo: al corpo del livello (non a quello
  // ridotto, che cambierebbe di nuovo la cornice) e a font e immagini caricati
  const reportKey = onContent ? measureKey(l) : ''
  const measureContent = useCallback((): void => {
    const el = boxRef.current
    const inner = el?.firstElementChild as HTMLElement | null
    if (!el || !inner || !onContent || size !== l.size || measurePending(el)) return
    const cs = getComputedStyle(el)
    const px = inner.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
    // un decimo di mm in più: arrotondamenti dell'impaginazione non fanno uscire l'ultima riga
    onContent(l.id, reportKey, Math.ceil(px) / TEXT_SCALE + 0.1)
  }, [onContent, size, l.size, l.id, reportKey])
  useLayoutEffect(() => {
    measureContent()
  })
  useLayoutEffect(() => {
    const inner = boxRef.current?.firstElementChild
    if (!inner || !onContent) return
    const ro = new ResizeObserver(() => measureContent())
    ro.observe(inner)
    return () => ro.disconnect()
  }, [onContent, measureContent])

  // testo che non sta nel riquadro, anche dopo averlo ridotto: lo segnala data-overflow, che
  // la griglia e il controllo dei testi leggono; si rimisura quando cambiano font e immagini
  const [over, setOver] = useState(false)
  const checkOverflow = !remember
  useLayoutEffect(() => {
    const el = boxRef.current
    const inner = el?.firstElementChild as HTMLElement | null
    if (!el || !inner || !checkOverflow) return
    const measure = (): void => {
      const cs = getComputedStyle(el)
      const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const overflows =
        (inner.scrollHeight > h + 1.5 || inner.scrollWidth > w + 1.5) &&
        inkOverflows(el.parentElement as unknown as SVGForeignObjectElement, el, inner)
      setOver(
        !empty &&
          overflows &&
          (l.fit === 'shrink'
            ? size - 0.5 < l.minSize
            : l.fit === 'grow'
              ? growDone && size <= growMin
              : true)
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(inner)
    ro.observe(el)
    return () => ro.disconnect()
  }, [fitKey, size, l.fit, l.minSize, empty, growDone, growMin, checkOverflow])

  const sizeMm = size * PT_TO_MM
  const s = TEXT_SCALE
  // Il contorno del livello è un filtro che allarga la sagoma delle lettere, non
  // -webkit-text-stroke: quello ha gli spigoli a punta (una punta lunga nelle curve strette) e,
  // spesso, viene tagliato dal bordo del riquadro. Il filtro disegna attorno al testo già
  // disegnato, anche fuori dal riquadro, con gli angoli arrotondati.
  const outline = l.stroke ? strokeWidth(l.stroke, sizeMm) * s : 0
  const ring = l.stroke
    ? outlinePaint(l.stroke.color, `${id}-ring`, { x: 0, y: 0, w: l.w * s, h: l.h * s }, outline)
    : { def: null }
  const w = l.w * s
  const h = l.h * s
  return (
    <g
      transform={`translate(${l.x} ${l.y}) scale(${1 / s})`}
      data-text={l.name}
      data-pt={size}
      data-overflow={over ? l.name : undefined}
      data-overflow-fixed={over && l.fit !== 'shrink' && l.fit !== 'grow' ? '' : undefined}
      filter={outline > 0 ? `url(#${id}-outline)` : undefined}
    >
      {ring.def}
      {outline > 0 && l.stroke && (
        <defs>
          <filter
            id={`${id}-outline`}
            filterUnits="userSpaceOnUse"
            x={-outline - w / 2}
            y={-outline - h / 2}
            width={2 * w + 2 * outline}
            height={2 * h + 2 * outline}
          >
            <TextOutline r={outline} color={l.stroke.color} paint={ring.paint} />
          </filter>
        </defs>
      )}
      <foreignObject
        width={l.w * s}
        height={l.h * s}
        overflow={l.fit === 'none' ? 'visible' : 'hidden'}
      >
        <div
          ref={boxRef}
          style={{
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            padding: l.paddingSides
              ? l.paddingSides.map((p) => `${p * s}px`).join(' ')
              : l.padding * s,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: VALIGN[l.valign],
            // misura per i riquadri del markup più grandi del livello (MarkupText, bg=)
            containerType: 'size',
            // "esce dal riquadro" lascia vedere il testo in eccesso, le altre modalità lo tagliano
            overflow: l.fit === 'none' ? 'visible' : 'hidden',
            fontFamily: `'${l.font}', sans-serif`,
            fontWeight: l.weight,
            fontStyle: l.italic ? 'italic' : 'normal',
            fontSize: sizeMm * s,
            lineHeight: l.lineHeight,
            letterSpacing: `${l.letterSpacing / 1000}em`,
            ...featureStyle(l.features),
            ...(l.transform === 'smallcaps' ? { fontVariantCaps: 'small-caps' as const } : {}),
            // le immagini nel testo non seguono letter-spacing: la ricevono come margine
            ['--gc-ls' as string]: `${(l.letterSpacing / 1000) * sizeMm * s}px`,
            ...textPaint(l.color),
            textAlign: l.align,
            textTransform:
              l.transform === 'upper'
                ? 'uppercase'
                : l.transform === 'lower'
                  ? 'lowercase'
                  : l.transform === 'smallcaps'
                    ? 'none'
                    : l.transform,
            textIndent: l.indent ? l.indent * s : undefined,
            textDecorationLine:
              [l.underline && 'underline', l.strike && 'line-through'].filter(Boolean).join(' ') ||
              undefined,
            whiteSpace: l.wrap ? 'pre-wrap' : 'pre',
            overflowWrap: l.wrap ? 'break-word' : 'normal',
            // righe di lunghezza simile: 4 icone in un riquadro da 3 vanno 2+2
            ...(l.wrap && l.balance ? ({ textWrap: 'balance' } as React.CSSProperties) : null)
          }}
        >
          <div style={empty ? { opacity: 0.35, fontStyle: 'italic' } : undefined}>
            {empty ? (
              <p style={{ margin: 0 }}>{l.name}</p>
            ) : (
              <InlineImageReadyContext.Provider value={arrived}>
                <OverflowCheckContext.Provider value={false}>
                  <MarkupText
                    text={l.text}
                    unit={s}
                    ratio={size / l.size}
                    paragraphSpacing={l.paragraphSpacing}
                  />
                </OverflowCheckContext.Provider>
              </InlineImageReadyContext.Provider>
            )}
          </div>
        </div>
      </foreignObject>
    </g>
  )
}

/**
 * Con "ritaglia" il livello in fondo al gruppo fa da maschera: non si disegna e i livelli
 * sopra si vedono solo dentro la sua forma.
 */
/** Metà del lato dell'area della maschera di un gruppo, in mm: abbastanza per ogni componente */
const MASK_REACH = 10000

/**
 * Maschera fatta con un livello che contiene HTML (testi). Il livello si disegna invisibile, così
 * il browser lo impagina; la maschera ne è una copia con i foreignObject convertiti in SVG, rifatta
 * a ogni cambiamento dell'impaginazione (font caricati, testo adattato al riquadro).
 */
function LiveMask({
  id,
  box,
  layer,
  uid
}: {
  id: string
  box: React.SVGProps<SVGMaskElement>
  layer: Layer
  uid: string
}): React.JSX.Element {
  const live = useRef<SVGGElement>(null)
  const target = useRef<SVGMaskElement>(null)
  useLayoutEffect(() => {
    const src = live.current
    const dst = target.current
    if (!src || !dst) return
    const copy = (): void => {
      const clone = src.cloneNode(true) as SVGGElement
      clone.removeAttribute('opacity')
      const fos = [...src.querySelectorAll('foreignObject')]
      ;[...clone.querySelectorAll('foreignObject')].forEach((fo, i) =>
        fo.replaceWith(convertForeignObject(fos[i]))
      )
      // gli id della copia non devono ripetere quelli della copia invisibile
      const ids = [...clone.querySelectorAll('[id]')].map((el) => el.id)
      for (const el of [clone, ...clone.querySelectorAll('*')]) {
        if (el.id) el.id += '-m'
        for (const a of [...el.attributes])
          if (a.value.includes('url(#'))
            el.setAttribute(
              a.name,
              a.value.replace(/url\(#([^)]+)\)/g, (m, ref: string) =>
                ids.includes(ref) ? `url(#${ref}-m)` : m
              )
            )
      }
      dst.replaceChildren(clone)
    }
    const watch = { subtree: true, childList: true, attributes: true, characterData: true }
    const observer = new MutationObserver(() => {
      observer.disconnect()
      copy()
      // le misure tolgono e rimettono le trasformazioni: non sono cambiamenti da seguire
      observer.takeRecords()
      observer.observe(src, watch)
    })
    copy()
    observer.takeRecords()
    observer.observe(src, watch)
    let alive = true
    void document.fonts.ready.then(() => alive && copy())
    return () => {
      alive = false
      observer.disconnect()
    }
  }, [layer])
  return (
    <>
      <mask ref={target} id={id} {...box} />
      <g ref={live} opacity={0} aria-hidden>
        <LayerView layer={layer} uid={uid} />
      </g>
    </>
  )
}

function GroupView({
  layer: group,
  id,
  uid
}: {
  layer: GroupLayer
  id: string
  uid: string
}): React.JSX.Element {
  const l = arrangeGroup(group)
  if (l.combine !== 'none') {
    // le forme diventano una sola, con l'aspetto della base; gli altri livelli stanno sopra
    const shape = combinedShape(l)
    return (
      <>
        {shape && <LayerView layer={shape} uid={uid} />}
        <LayerList layers={l.children.filter((c) => !isCombinable(c))} uid={uid} />
      </>
    )
  }
  const mask = l.clip ? l.children[l.children.length - 1] : undefined
  if (!mask || group.children.length < 2) return <LayerList layers={l.children} uid={uid} />
  const content = <LayerList layers={l.children.slice(0, -1)} uid={uid} />
  if (mask.type !== 'shape' || mask.shape === 'line') {
    // immagini, testi e il resto: conta quello che si vede del livello, la trasparenza nasconde.
    // Il livello si disegna com'è (adattamento, rotazione, opacità), senza ombra e fusione
    const shown: Layer = {
      ...mask,
      visible: true,
      shadow: null,
      innerShadow: null,
      bevel: null,
      blend: 'normal'
    }
    const box = {
      maskUnits: 'userSpaceOnUse',
      x: -MASK_REACH,
      y: -MASK_REACH,
      width: MASK_REACH * 2,
      height: MASK_REACH * 2,
      style: { maskType: 'alpha' }
    } as const
    // Chromium non disegna i foreignObject dentro una maschera: i testi passano da una copia
    // invisibile, convertita in elementi SVG come nell'esportazione in SVG
    const html = shown.type === 'text' || shown.type === 'grid' || shown.type === 'group'
    return (
      <>
        {html ? (
          // fuori da <defs>: la copia invisibile deve essere impaginata
          <LiveMask id={`${id}-mask`} box={box} layer={shown} uid={`${uid}-mask`} />
        ) : (
          <defs>
            <mask id={`${id}-mask`} {...box}>
              <LayerView layer={shown} uid={`${uid}-mask`} />
            </mask>
          </defs>
        )}
        <g mask={`url(#${id}-mask)`}>{content}</g>
      </>
    )
  }
  const a = anchorPoint(mask)
  return (
    <>
      <defs>
        {/* dentro clipPath non sono ammessi i <g>: la rotazione va sul clipPath */}
        <clipPath
          id={`${id}-clip`}
          transform={
            [
              mask.rotation ? `rotate(${mask.rotation} ${a.x} ${a.y})` : '',
              flipTransform(mask) ?? ''
            ]
              .join(' ')
              .trim() || undefined
          }
        >
          <ShapeBody layer={mask} fill="#000" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>{content}</g>
    </>
  )
}
