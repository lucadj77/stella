import {
  Fragment,
  memo,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties
} from 'react'
import { resolveAsset } from '../../../shared/model/assets'
import {
  BLOCK_STYLE,
  isBox,
  mergeAttrs,
  parseInline,
  parseMarkup,
  resolveStyles,
  type Attrs,
  type Block,
  type Inline
} from '../../../shared/model/markup'
import {
  imageVariable,
  mergeImageSettings,
  palette,
  resolveColor,
  type ImageSettings
} from '../../../shared/model/variables'
import {
  AssetsContext,
  IconPlaceholderContext,
  InlineFigureContext,
  InlineImageReadyContext,
  StylesContext,
  VariablesContext,
  assetUrl
} from './assets'
import { useImageSize } from './imageSize'
import LayeredIcon from './LayeredIcon'
import { isLayeredIcon, splitCall } from '../../../shared/model/iconLayers'
import { imageBackdrop, shapePath } from '../../../shared/model/shapes'
import { TextOutline } from './outline'
import { softOf } from './outlineFilter'
import { textStyle, type Scale } from './textStyle'

// Disegna il markup del testo (docs/specifica.md, 2.1) come HTML dentro il foreignObject del
// livello. Le misure sono nel sistema scalato del livello: `unit` pixel per millimetro.

export default function MarkupText({
  text,
  unit,
  ratio,
  paragraphSpacing
}: {
  text: string
  unit: number
  ratio: number
  /** mm */
  paragraphSpacing: number
}): React.JSX.Element {
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const { blocks } = parseMarkup(text)
  const k = { unit, ratio, pal, vars: variables }
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView
          key={i}
          block={b}
          k={k}
          styles={styles}
          marginTop={i ? paragraphSpacing * unit : 0}
        />
      ))}
    </>
  )
}

/**
 * Una riga di markup senza paragrafi, in HTML normale: il testo di un titolo, di una voce o di
 * una cella dei documenti. `unit` sono i pixel per millimetro.
 */
export const MarkupInline = memo(function MarkupInline({
  text,
  unit
}: {
  text: string
  unit: number
}): React.JSX.Element {
  // in un documento lungo ogni paragrafo sta su ogni pagina del testo che continua: quelli
  // che non cambiano non si analizzano né si ridisegnano a ogni lettera scritta altrove
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  const children = useMemo(() => parseInline(text).children, [text])
  const k = useMemo(() => ({ unit, ratio: 1, pal, vars: variables }), [unit, pal, variables])
  return <Inlines list={children} k={k} styles={styles} />
})

/**
 * Una lista di elementi del markup già analizzati, in HTML: i pezzi del testo curvo (una lettera
 * o un'icona con i suoi stili). `unit` sono i pixel per millimetro.
 */
export function InlineList({
  list,
  unit,
  ratio
}: {
  list: Inline[]
  unit: number
  ratio: number
}): React.JSX.Element {
  const styles = useContext(StylesContext)
  const variables = useContext(VariablesContext)
  const pal = useMemo(() => palette(variables), [variables])
  return <Inlines list={list} k={{ unit, ratio, pal, vars: variables }} styles={styles} />
}

function BlockView({
  block: b,
  k,
  styles,
  marginTop
}: {
  block: Block
  k: Scale
  styles: Record<string, string>
  marginTop: number
}): React.JSX.Element {
  if (b.kind === 'rule') {
    // una linea SVG e non un bordo con opacità: WebKit sposterebbe il livello dell'opacità
    const t = 0.25 * k.unit
    return (
      <svg
        style={{
          ...OWN_SVG,
          display: 'block',
          width: '100%',
          height: t,
          margin: `${marginTop || 0.35 * k.unit * 4}px 0 ${0.35 * k.unit * 4}px`
        }}
      >
        <rect width="100%" height={t} fill="currentColor" opacity={0.45} />
      </svg>
    )
  }
  const kindStyle = BLOCK_STYLE[b.kind]
  const attrs = resolveStyles(
    kindStyle ? mergeAttrs({ styles: [kindStyle] }, b.attrs) : b.attrs,
    styles
  )
  const marker = b.kind === 'bullet' ? '•' : b.kind === 'number' ? `${b.number}.` : null
  const style: CSSProperties = {
    margin: 0,
    marginTop,
    ...textStyle(attrs, k),
    textAlign: attrs.align,
    ...(attrs.balance ? ({ textWrap: 'balance' } as CSSProperties) : null),
    ...(marker ? { paddingLeft: '1.2em', textIndent: '-1.2em' } : null)
  }
  return (
    <p style={style}>
      {marker && (
        <span style={{ display: 'inline-block', width: '1.2em', textIndent: 0 }}>{marker}</span>
      )}
      {b.children.length ? <Inlines list={b.children} k={k} styles={styles} /> : ' '}
    </p>
  )
}

function Inlines({
  list,
  k,
  styles
}: {
  list: Inline[]
  k: Scale
  styles: Record<string, string>
}): React.JSX.Element {
  const figure = useContext(InlineFigureContext)
  return (
    <>
      {list.map((n, i) => {
        switch (n.t) {
          case 'text':
            return n.text
          case 'br':
            return <br key={i} />
          case 'ref': {
            const fig = figure?.(n.name)
            if (fig !== undefined) return <Fragment key={i}>{fig}</Fragment>
            return (
              <Ref
                key={i}
                name={n.name}
                count={n.count}
                raw={n.raw}
                image={n.image}
                unit={k.unit}
              />
            )
          }
          default:
            return (
              <SpanView key={i} attrs={resolveStyles(n.attrs, styles)} k={k} styles={styles}>
                {n.children}
              </SpanView>
            )
        }
      })}
    </>
  )
}

function SpanView({
  attrs: a,
  k,
  styles,
  children
}: {
  attrs: Attrs
  k: Scale
  styles: Record<string, string>
  children: Inline[]
}): React.JSX.Element {
  const inner = <Inlines list={children} k={k} styles={styles} />
  // fuori da un riquadro text-raise sposta il testo come raise
  if (!isBox(a))
    return (
      <span style={textStyle({ ...a, raise: (a.raise ?? 0) + (a.textRaise ?? 0) }, k)}>
        {inner}
      </span>
    )

  // riquadro: la dimensione va sul contenitore, così le misure in em valgono per entrambi;
  // il colore va sul testo, così lo sfondo prende di base il colore del testo intorno
  const { color, highlight, textRaise, raise, ...rest } = a
  const outer = textStyle({ ...rest, styles: [] }, k)
  // lo spostamento del riquadro sta su un contenitore: il riquadro ha già il suo allineamento
  const lift = (box: React.JSX.Element): React.JSX.Element =>
    raise ? <span style={textStyle({ styles: [], raise }, k)}>{box}</span> : box
  const textOnly = textStyle({ styles: [], color, highlight, raise: textRaise }, k)
  const [pv, ph] = a.pad ?? (a.bg ? [0, 0.4] : [0.2, 0.6])
  const fill = resolveColor(a.fill, k.pal)
  const radius =
    a.radius === 'round' ? '999px' : a.radius !== undefined ? `${a.radius * k.unit}px` : undefined
  const border = a.border
    ? `${a.border.width * k.unit}px solid ${resolveColor(a.border.color, k.pal)}`
    : undefined

  if (!a.bg)
    return lift(
      <span
        style={{
          ...outer,
          display: 'inline-block',
          padding: `${pv * k.unit}px ${ph * k.unit}px`,
          border,
          borderRadius: radius,
          background: fill,
          lineHeight: 1.15,
          textIndent: 0
        }}
      >
        <span style={textOnly}>{inner}</span>
      </span>
    )

  const size = a.bgSize
    ? a.bgSize.endsWith('%')
      ? `${parseFloat(a.bgSize) / 100}em`
      : `${parseFloat(a.bgSize) * k.unit}px`
    : '1.45em'
  return lift(
    <span
      style={{
        ...outer,
        display: 'inline-grid',
        placeItems: 'center',
        minWidth: size,
        height: size,
        // più grande del livello di testo: i margini negativi gli lasciano lo stesso posto del
        // livello, così cresce in ugual misura dai due lati invece di uscire a destra e in basso.
        // 100cq* è il riquadro del livello (container-type in CardSvg); altrove non c'è un
        // contenitore e vale la finestra, quindi il margine resta 0
        margin: `min(0px, (100cqh - ${size}) / 2) min(0px, (100cqw - ${size}) / 2)`,
        padding: `${pv * k.unit}px ${ph * k.unit}px`,
        boxSizing: 'border-box',
        verticalAlign: 'middle',
        lineHeight: 1,
        textIndent: 0,
        background: fill,
        borderRadius: radius
      }}
    >
      {/* la forma e il testo nella stessa cella della griglia: la forma copre anche il margine
          interno, il testo viene dopo e sta sopra */}
      <span style={{ ...BACK_LAYER, margin: `${-pv * k.unit}px ${-ph * k.unit}px` }}>
        <Background
          name={a.bg}
          color={resolveColor(a.bgColor, k.pal)}
          border={a.border && { ...a.border, color: resolveColor(a.border.color, k.pal) }}
          unit={k.unit}
        />
      </span>
      <span style={{ gridArea: '1 / 1', ...textOnly }}>{inner}</span>
    </span>
  )
}

/**
 * Margini di un'immagine nel testo: un po' di spazio, più la spaziatura del testo divisa sui due
 * lati. Tutta a destra, l'ultima icona sporgerebbe e una riga centrata finirebbe spostata.
 */
const INLINE_MARGIN = '0 calc(0.04em + var(--gc-ls, 0px) / 2)'

// WebKit (Safari, iPad, iPhone) disegna fuori posto, o non disegna, gli elementi HTML che dentro un
// foreignObject diventano livelli a sé: maschere CSS, opacità, trasformazioni, filtri CSS,
// posizioni relative o assolute (bug WebKit 23113). Le immagini nel testo e gli sfondi dei
// riquadri sono quindi SVG in linea, che WebKit disegna bene, e gli strati si sovrappongono con la
// griglia invece che con le posizioni.

/**
 * Gli SVG nel testo non prendono le regole dell'app per gli SVG delle carte (`.card-cell svg` dà
 * un'ombra, `.table-stage svg` li allarga): un filtro CSS li farebbe anche sparire in WebKit
 */
const OWN_SVG: CSSProperties = { filter: 'none', maxWidth: 'none', maxHeight: 'none' }

/** Uno strato che occupa tutta la cella della griglia del contenitore, sotto il testo */
const BACK_LAYER: CSSProperties = {
  gridArea: '1 / 1',
  justifySelf: 'stretch',
  alignSelf: 'stretch',
  display: 'block'
}

/**
 * Un SVG grande quanto il suo contenitore. Larghezza e altezza 0 con il minimo al 100%: così non
 * conta quando il contenitore misura il contenuto, e poi lo riempie
 */
const FILL_SVG: CSSProperties = {
  ...OWN_SVG,
  display: 'block',
  width: 0,
  height: 0,
  minWidth: '100%',
  minHeight: '100%',
  overflow: 'visible'
}

/** Un id valido negli attributi url(#…) */
const svgId = (prefix: string, id: string): string => prefix + id.replace(/[^a-zA-Z0-9_-]/g, '')

/** Un colore senza trasparenza: #rgb, #rrggbb, un nome, o con l'alfa al massimo */
function opaque(color: string): boolean {
  const c = color.trim().toLowerCase()
  const hex = /^#([0-9a-f]{4}|[0-9a-f]{8})$/.exec(c)
  if (hex) return hex[1].length === 4 ? hex[1][3] === 'f' : hex[1].slice(6) === 'ff'
  const fn = /^(?:rgba?|hsla?)\(([^)]*)\)$/.exec(c)
  if (fn) {
    const parts = fn[1].split(/[\s,/]+/).filter(Boolean)
    if (parts.length < 4) return true
    const a = parts[3]
    return (a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a)) >= 1
  }
  return c !== 'transparent'
}

/**
 * Un'immagine ricolorata: il colore passa attraverso la sagoma dell'immagine (maschera sul canale
 * alfa; l'esportazione in SVG la converte da sé per i programmi che non leggono mask-type). Una
 * tinta piena la ricolora del tutto; semitrasparente la colora solo in parte.
 */
function TintedImage({
  id,
  url,
  tint,
  x = 0,
  y = 0,
  width = '100%',
  height = '100%'
}: {
  id: string
  url: string
  tint: string
  x?: number | string
  y?: number | string
  width?: number | string
  height?: number | string
}): React.JSX.Element {
  // una tinta trasparente lascia vedere l'immagine sotto, come la tinta dei livelli immagine
  const see = !opaque(tint)
  return (
    <>
      {see && (
        <image
          href={url}
          x={x}
          y={y}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMid meet"
        />
      )}
      <mask id={id} style={{ maskType: 'alpha' }}>
        <image
          href={url}
          x={x}
          y={y}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMid meet"
        />
      </mask>
      <rect x={x} y={y} width={width} height={height} fill={tint} mask={`url(#${id})`} />
    </>
  )
}

/**
 * Sfondo di un riquadro o di un'icona: una forma predefinita o un'immagine degli asset,
 * colorabile, come SVG. Nel testo riempie il contenitore (style); dentro un altro SVG si danno x,
 * y, larghezza e altezza.
 */
function Background({
  name,
  color,
  border,
  unit,
  style,
  box
}: {
  name: string
  color?: string
  border?: { color: string; width: number }
  unit: number
  style?: CSSProperties
  box?: { x: number; y: number; w: number; h: number }
}): React.JSX.Element {
  const assets = useContext(AssetsContext)
  const variables = useContext(VariablesContext)
  const id = svgId('gc-bg', useId())
  const place = box
    ? { x: box.x, y: box.y, width: box.w, height: box.h }
    : { style: { ...FILL_SVG, ...style } }
  const shape = shapePath(name)
  if (shape)
    return (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible" {...place}>
        <path
          d={shape}
          fill={color ?? 'currentColor'}
          stroke={border?.color}
          strokeWidth={border ? border.width * unit : undefined}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  // una variabile immagine prevale su un file con lo stesso nome, e porta la sua tinta
  const v = imageVariable(name, variables)
  const tint = color ?? (v?.tint ? resolveColor(v.tint, palette(variables)) : undefined)
  const res = resolveAsset(v?.src ?? name, assets)
  if (!res.ok)
    return (
      <svg overflow="visible" {...place}>
        <title>{name}</title>
        <rect
          width="100%"
          height="100%"
          fill="none"
          stroke="#E5484D"
          strokeDasharray="3 2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  const url = assetUrl(res.path)
  return (
    <svg overflow="visible" {...place}>
      {/* con un colore l'immagine fa da maschera: ricolora le icone monocromatiche */}
      {tint ? (
        <TintedImage id={id} url={url} tint={tint} />
      ) : (
        <image href={url} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" />
      )}
    </svg>
  )
}

/** {nome} rimasto dopo i campi: un'immagine degli asset, ripetuta; altrimenti un errore */
function Ref({
  name,
  count,
  raw,
  image,
  unit
}: {
  name: string
  count: number
  raw: string
  /** Attributi scritti nel testo, che prevalgono su quelli della variabile */
  image?: ImageSettings
  /** Pixel per millimetro, per il contorno in mm */
  unit: number
}): React.JSX.Element {
  const assets = useContext(AssetsContext)
  const variables = useContext(VariablesContext)
  const placeholder = useContext(IconPlaceholderContext)
  // {costo:3}: un'icona composta con i suoi argomenti
  const call = splitCall(name)
  const layered = imageVariable(call.name, variables)
  const v = isLayeredIcon(layered) ? layered : imageVariable(name, variables)
  const res = name && !isLayeredIcon(v) ? resolveAsset(v?.src ?? name, assets) : null
  const set = mergeImageSettings(v, image)
  const backdrop = imageBackdrop(v, variables)
  // l'immagine semplice resta un <img>; tinta, rotazione, opacità, contorno e sfondo hanno
  // bisogno di un SVG, e l'SVG delle proporzioni dell'immagine
  const asSvg = !!(
    set.tint ||
    set.rotate ||
    set.flip ||
    (set.opacity !== undefined && set.opacity < 1) ||
    set.stroke ||
    backdrop
  )
  const size = useImageSize(res?.ok && asSvg ? assetUrl(res.path) : null)
  const ready = useContext(InlineImageReadyContext)
  const sized = !!size
  useLayoutEffect(() => {
    if (sized) ready()
  }, [sized, ready])
  const pending = res?.ok && asSvg && !size ? true : undefined
  const scale = set.scale ?? 1
  const height = 1.15 * scale
  if (isLayeredIcon(v)) {
    return (
      <>
        {Array.from({ length: count }, (_, i) => (
          <LayeredIcon
            key={i}
            name={call.name}
            v={v}
            rest={call.rest}
            height={height}
            placeholder={placeholder ?? undefined}
            style={{
              verticalAlign: `${-0.22 * scale + (set.raise ?? 0) / 100}em`,
              margin: INLINE_MARGIN
            }}
          />
        ))}
      </>
    )
  }
  if (!res?.ok)
    return v ? (
      // variabile immagine con il file mancante: un riquadro al posto dell'icona
      <span
        title={`${name}: ${v.src}`}
        style={{
          display: 'inline-block',
          width: `${height * 0.8}em`,
          height: `${height * 0.8}em`,
          verticalAlign: `${-0.12 * scale}em`,
          margin: INLINE_MARGIN,
          border: '0.06em dashed #E5484D',
          borderRadius: '0.15em',
          boxSizing: 'border-box'
        }}
      />
    ) : (
      <span style={{ textDecoration: 'underline wavy #E5484D', textDecorationSkipInk: 'none' }}>
        {raw}
      </span>
    )
  const url = assetUrl(res.path)
  const style: CSSProperties = {
    height: `${height}em`,
    verticalAlign: `${-0.22 * scale + (set.raise ?? 0) / 100}em`,
    margin: INLINE_MARGIN
  }
  if (!asSvg)
    return (
      <>
        {Array.from({ length: count }, (_, i) => (
          <img key={i} src={url} alt="" data-gc-icon="" style={{ ...style, width: 'auto' }} />
        ))}
      </>
    )
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <IconSvg
          key={i}
          url={url}
          ratio={size ? size.w / size.h : 1}
          height={height}
          set={set}
          backdrop={backdrop}
          unit={unit}
          style={style}
          pending={pending}
        />
      ))}
    </>
  )
}

/**
 * Un'immagine nel testo come SVG: alta 100 unità, larga secondo le proporzioni (con lo sfondo
 * della variabile è un quadrato con l'immagine al centro). Tinta, rotazione, ribaltamento,
 * opacità e contorno stanno dentro l'SVG.
 */
function IconSvg({
  url,
  ratio,
  height,
  set,
  backdrop,
  unit,
  style,
  pending
}: {
  url: string
  /** larghezza / altezza dell'immagine */
  ratio: number
  /** Altezza in em */
  height: number
  set: ImageSettings
  backdrop: ReturnType<typeof imageBackdrop>
  unit: number
  style: CSSProperties
  pending?: boolean
}): React.JSX.Element {
  const variables = useContext(VariablesContext)
  const pal = palette(variables)
  const uid = useId()
  const ref = useRef<SVGSVGElement>(null)
  // il contorno va riportato alle unità dell'SVG (100 = altezza dell'icona): serve l'altezza in px
  const [px, setPx] = useState(0)
  const outlined = !!set.stroke
  useLayoutEffect(() => {
    if (outlined && ref.current)
      setPx(parseFloat(getComputedStyle(ref.current).fontSize) * height || 0)
  }, [outlined, height])
  const tint = set.tint ? resolveColor(set.tint, pal) : null
  const W = backdrop ? 100 : 100 * ratio
  // l'immagine: tutto il riquadro, o il centro del quadrato dello sfondo
  const inner = backdrop ? 100 * (1 - 2 * backdrop.pad) : 100
  const iw = backdrop ? Math.min(inner, inner * ratio) : W
  const ih = backdrop ? Math.min(inner, inner / ratio) : 100
  const ix = (W - iw) / 2
  const iy = (100 - ih) / 2
  const sx = set.flip?.includes('h') ? -1 : 1
  const sy = set.flip?.includes('v') ? -1 : 1
  const turn = [
    set.rotate ? `rotate(${set.rotate} ${W / 2} 50)` : '',
    sx < 0 || sy < 0 ? `translate(${W / 2} 50) scale(${sx} ${sy}) translate(${-W / 2} -50)` : ''
  ]
    .filter(Boolean)
    .join(' ')
  const picture = tint ? (
    <TintedImage
      id={svgId('gc-it', uid)}
      url={url}
      tint={tint}
      x={ix}
      y={iy}
      width={iw}
      height={ih}
    />
  ) : (
    <image href={url} x={ix} y={iy} width={iw} height={ih} preserveAspectRatio="xMidYMid meet" />
  )
  // contorno: in % dell'altezza dell'icona (100 unità) o in mm
  const stroke = set.stroke
  const rPx =
    !stroke || !px
      ? 0
      : typeof stroke.width === 'string'
        ? (parseFloat(stroke.width) / 100) * px
        : stroke.width * unit
  const r = px ? (rPx * 100) / px : 0
  const outlineId = svgId('gc-io', uid)
  return (
    <svg
      ref={ref}
      data-gc-icon=""
      data-gc-pending={pending}
      viewBox={`0 0 ${W} 100`}
      overflow="visible"
      style={{ ...OWN_SVG, display: 'inline', ...style, width: `${(height * W) / 100}em` }}
    >
      {r > 0 && stroke && (
        <filter
          id={outlineId}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
          primitiveUnits="userSpaceOnUse"
        >
          <TextOutline
            r={r}
            color={resolveColor(stroke.color, pal)}
            soft={(softOf(rPx) * 100) / px}
          />
        </filter>
      )}
      <g
        opacity={set.opacity !== undefined && set.opacity < 1 ? set.opacity : undefined}
        filter={r > 0 ? `url(#${outlineId})` : undefined}
      >
        {backdrop && (
          <Background
            name={backdrop.shape ?? backdrop.src ?? ''}
            color={backdrop.color ? resolveColor(backdrop.color, pal) : undefined}
            unit={1}
            box={{ x: 0, y: 0, w: 100, h: 100 }}
          />
        )}
        <g transform={turn || undefined}>{picture}</g>
      </g>
    </svg>
  )
}
