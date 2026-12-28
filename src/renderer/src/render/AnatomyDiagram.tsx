import { useState } from 'react'
import type { ProjectMeta } from '../../../shared/model/system'
import type { LoadedSet } from '../../../shared/project'
import type { Side, Template } from '../../../shared/model/template'
import {
  anatomyCardSource,
  calloutFace,
  layerBounds,
  type Anatomy
} from '../../../shared/model/document'
import CardSvg from './CardSvg'
import Edged from './Edged'
import { MarkupInline } from './MarkupText'
import { useBoundCard } from './useBoundCard'

// Anatomia di una carta nei documenti (```anatomy): la carta disegnata dal progetto e, ai lati,
// le etichette collegate da una linea ai livelli che spiegano; con `sides: both` fronte e retro. È un unico SVG, misurato in mm,
// così l'esportazione lo tratta come una carta (HTML, PDF e PNG nel Markdown).

/** Larghezza della colonna delle etichette, in mm: la massima e la minima */
const LABEL_W = 42
const LABEL_MIN = 26
/** Spazio tra le etichette e la carta */
const GAP = 7
/** Spazio tra fronte e retro */
const CARD_GAP = 6
/** Larghezza minima della carta quando si riduce per stare nella pagina */
const CARD_MIN = 30
const LINE = 1.25
/** Ingrandimento dei testi delle etichette dentro il foreignObject */
const ZOOM = 10
/** Spazio minimo tra due etichette */
const SPACING = 1.5
const INK = '#3a3a3c'
/** Alone sotto linee e punti, per staccarli dalle parti scure delle carte */
const HALO = '#ffffff'

/**
 * Righe stimate di un'etichetta, andando a capo tra le parole come farà il browser: serve a non
 * sovrapporre le etichette prima di averle disegnate. La stima abbonda un poco.
 */
function lines(text: string, width: number, font: number): number {
  const char = font * 0.52
  let n = 0
  for (const para of text.replace(/\{[^}]*\}/g, 'MM').split(/\n|<br\s*\/?>/i)) {
    let used = 0
    n++
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const w = word.replace(/[*_]/g, '').length * char
      if (used && used + char + w > width) {
        n++
        used = w
      } else used += (used ? char : 0) + w
    }
  }
  return n
}

interface Placed {
  label: string
  /** Indice dell'etichetta in anatomy.callouts */
  index: number
  /** Punto indicato sulla carta, in mm del disegno */
  ax: number
  ay: number
  /** Altezza voluta del centro dell'etichetta: quella del punto o quella scelta (labelY) */
  ty: number
  /** Altezza scelta da chi scrive (labelY): l'etichetta non si sposta */
  fixed: boolean
  /** Alto dell'etichetta */
  y: number
  h: number
}

/**
 * Mette le etichette di un lato all'altezza dei loro punti, spostandole se si sovrappongono tra
 * loro. Quelle con un'altezza scelta (fixed) restano dove sono e non spostano le altre: così
 * trascinarne una non fa saltare le vicine.
 */
function stack(items: Omit<Placed, 'y'>[], top: number, bottom: number): Placed[] {
  const fixed = items.filter((it) => it.fixed).map((it) => ({ ...it, y: it.ty - it.h / 2 }))
  const out = items
    .filter((it) => !it.fixed)
    .sort((a, b) => a.ty - b.ty)
    .map((it) => ({ ...it, y: it.ty - it.h / 2 }))
  for (let i = 0; i < out.length; i++)
    out[i].y = Math.max(out[i].y, i ? out[i - 1].y + out[i - 1].h + SPACING : top)
  // se escono in fondo si risale, senza superare l'alto; se non ci stanno, scendono sotto la carta
  bottom = Math.max(bottom, top + out.reduce((n, p) => n + p.h + SPACING, -SPACING))
  for (let i = out.length - 1; i >= 0; i--) {
    const limit = i === out.length - 1 ? bottom : out[i + 1].y - SPACING
    out[i].y = Math.max(top, Math.min(out[i].y, limit - out[i].h))
  }
  return [...fixed, ...out]
}

export default function AnatomyDiagram({
  anatomy,
  sets,
  templates,
  project,
  unit,
  maxWidth,
  font,
  onMovePoint,
  dragHint = '',
  onEditLabel,
  editHint = '',
  onMoveLabel,
  layerAt,
  onPickLayer,
  pickHint = ''
}: {
  anatomy: Anatomy
  sets: LoadedSet[]
  templates: Template[]
  project?: string | ProjectMeta
  /** Pixel per mm */
  unit: number
  /** Larghezza del testo della pagina in mm: carta ed etichette si riducono per starci */
  maxWidth: number
  /** Corpo delle etichette in mm */
  font: number
  /**
   * Con questa funzione i punti si trascinano (nella finestra dell'anatomia): `at` in frazioni
   * dell'area del livello, undefined per tornare al punto di base (doppio clic)
   */
  onMovePoint?(index: number, at: { x: number; y: number } | undefined): void
  /** Suggerimento sui punti trascinabili */
  dragHint?: string
  /** Doppio clic su un'etichetta: l'indice in anatomy.callouts e il suo testo sullo schermo */
  onEditLabel?(index: number, el: HTMLElement): void
  editHint?: string
  /** Etichetta trascinata in su o in giù: labelY, undefined se torna all'altezza del punto */
  onMoveLabel?(index: number, y: number | undefined): void
  /** Il riquadro (mm della carta) dell'elemento sotto un punto della faccia, da evidenziare */
  layerAt?(face: Side, x: number, y: number): { x: number; y: number; w: number; h: number } | null
  /** Clic su un elemento della carta: il punto in mm della faccia */
  onPickLayer?(face: Side, x: number, y: number): void
  pickHint?: string
}): React.JSX.Element | null {
  const [hover, setHover] = useState<{
    face: Side
    b: { x: number; y: number; w: number; h: number }
  } | null>(null)
  const card = useBoundCard(anatomyCardSource(anatomy.card), sets, templates, project)
  if (!card) return null
  const t = card.template
  // con fronte e retro le due facce stanno affiancate: le etichette del fronte a sinistra, quelle
  // del retro a destra; con una faccia sola ogni etichetta sta dalla parte del suo livello
  const faces: Side[] = anatomy.both ? ['front', 'back'] : [card.ref.side]
  const found = anatomy.callouts
    .map((c, index) => {
      const face = calloutFace(anatomy, c, card.ref.side)
      return {
        c,
        index,
        face,
        b: layerBounds(face === 'front' ? t.front : t.back, c.layer, c.cell)
      }
    })
    .filter((x) => x.b !== null)
  const sideOf = (c: (typeof found)[number]): 'left' | 'right' =>
    anatomy.both
      ? c.face === 'front'
        ? 'left'
        : 'right'
      : (c.c.side ?? (c.b!.x + c.b!.w / 2 < t.width / 2 ? 'left' : 'right'))
  const columns = new Set(found.map(sideOf)).size
  const gaps = (faces.length - 1) * CARD_GAP
  // di base si stringono prima le etichette, poi le carte (se la larghezza non è scritta); con la
  // larghezza delle etichette scelta (`labels:`) si stringono prima le carte
  let width = card.ref.width ?? t.width
  let labelW = anatomy.labels ?? LABEL_W
  const room = (): number => (maxWidth - gaps - columns * (labelW + GAP)) / faces.length
  const shrinkLabels = (): void => {
    if (width > room())
      // si stringono e basta: una larghezza scelta più piccola del minimo resta quella scelta
      labelW = Math.max(
        Math.min(LABEL_MIN, labelW),
        (maxWidth - gaps - width * faces.length) / Math.max(1, columns) - GAP
      )
  }
  const shrinkCards = (): void => {
    if (width > room() && !card.ref.width) width = Math.max(CARD_MIN, room())
  }
  if (anatomy.labels) {
    shrinkCards()
    shrinkLabels()
  } else {
    shrinkLabels()
    shrinkCards()
  }
  const s = width / t.width
  const height = t.height * s

  const hasLeft = found.some((f) => sideOf(f) === 'left')
  const left = hasLeft ? labelW + GAP : 0
  /** Inizio di ciascuna faccia nel disegno */
  const faceX = (face: Side): number => left + faces.indexOf(face) * (width + CARD_GAP)
  const cardsEnd = left + faces.length * width + gaps

  const sides: Record<'left' | 'right', Omit<Placed, 'y'>[]> = { left: [], right: [] }
  for (const f of found) {
    const b = f.b!
    const side = sideOf(f)
    // il punto scelto con `at`, o dentro il livello vicino al bordo dalla parte dell'etichetta
    const inset = Math.min(2.5, (b.w * s) / 2)
    const at = f.c.at
    const ax = at
      ? faceX(f.face) + (b.x + at.x * b.w) * s
      : faceX(f.face) + (side === 'left' ? b.x * s + inset : (b.x + b.w) * s - inset)
    const ay = (at ? b.y + at.y * b.h : b.y + b.h / 2) * s
    const h = lines(f.c.label, labelW, font) * font * LINE
    const ty = f.c.labelY !== undefined ? f.c.labelY * t.height * s : ay
    sides[side].push({
      label: f.c.label,
      index: f.index,
      ax,
      ay,
      ty,
      h,
      fixed: f.c.labelY !== undefined
    })
  }
  const right = sides.right.length ? labelW + GAP : 0
  const placedL = stack(sides.left, 0, height)
  const placedR = stack(sides.right, 0, height)
  // un'etichetta alzata sopra la carta allarga il disegno in alto
  const above = Math.max(0, ...[...placedL, ...placedR].map((p) => -p.y))
  const total = above + Math.max(height, ...[...placedL, ...placedR].map((p) => p.y + p.h))
  const w = cardsEnd + right

  /** Il punto del mouse in mm della faccia (dritta, senza la riduzione del disegno) */
  const facePoint = (
    e: React.MouseEvent<SVGElement>,
    face: Side
  ): { x: number; y: number } | null => {
    const svg = e.currentTarget.ownerSVGElement
    const m = svg?.getScreenCTM()
    if (!m) return null
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: (pt.x - faceX(face)) / s, y: pt.y / s }
  }

  /** Trascinando un punto: la posizione nell'area del livello, in frazioni, al massimo mezza area fuori */
  const startDrag = (e: React.PointerEvent<SVGCircleElement>, index: number): void => {
    const f = found.find((x) => x.index === index)
    const svg = e.currentTarget.ownerSVGElement
    if (!f || !svg || !onMovePoint) return
    e.preventDefault()
    const b = f.b!
    // sulla finestra: trascinando, le etichette si riordinano e il cerchio può rinascere
    const move = (ev: PointerEvent): void => {
      const m = svg.getScreenCTM()
      if (!m) return
      const pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse())
      const clamp = (v: number): number => Math.round(Math.max(-0.5, Math.min(1.5, v)) * 100) / 100
      onMovePoint(index, {
        x: clamp(((pt.x - faceX(f.face)) / s - b.x) / Math.max(b.w, 0.01)),
        y: clamp((pt.y / s - b.y) / Math.max(b.h, 0.01))
      })
    }
    const up = (): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  /**
   * Trascinando un'etichetta in su o in giù: si sposta di quanto si muove il mouse, partendo da
   * dov'è disegnata, e prende quell'altezza (label N%). Le altre restano dove sono.
   */
  const startLabelDrag = (e: React.PointerEvent<HTMLElement>, p: Placed): void => {
    const svg = e.currentTarget.closest('svg')
    if (!svg || !onMoveLabel || e.button !== 0) return
    const m0 = svg.getScreenCTM()
    if (!m0) return
    const y0 = new DOMPoint(e.clientX, e.clientY).matrixTransform(m0.inverse()).y
    const center = p.y + p.h / 2
    const cy0 = e.clientY
    let moved = false
    const move = (ev: PointerEvent): void => {
      if (!moved && Math.abs(ev.clientY - cy0) < 4) return
      moved = true
      const m = svg.getScreenCTM()
      if (!m) return
      const y = center + new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()).y - y0
      onMoveLabel(p.index, Math.round(Math.max(-0.2, Math.min(1.2, y / height)) * 1000) / 1000)
    }
    const up = (): void => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  const label = (p: Placed, side: 'left' | 'right', k: number): React.JSX.Element => {
    const x = side === 'left' ? 0 : cardsEnd + GAP
    const ex = side === 'left' ? labelW + 1 : x - 1
    const ey = p.y + Math.min(p.h, font * LINE) / 2
    const points = `${ex},${ey} ${side === 'left' ? left - GAP / 2 : cardsEnd + GAP / 2},${ey} ${p.ax},${p.ay}`
    return (
      <g key={`${side}${k}`}>
        {/* alone chiaro sotto la linea: resta visibile anche sopra le parti scure della carta */}
        <polyline
          points={points}
          fill="none"
          stroke={HALO}
          strokeOpacity={0.85}
          strokeWidth={1.1}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <polyline
          points={points}
          fill="none"
          stroke={INK}
          strokeWidth={0.3}
          strokeLinejoin="round"
        />
        <circle cx={p.ax} cy={p.ay} r={0.9} fill={INK} stroke={HALO} strokeWidth={0.45} />
        {onMovePoint && (
          <circle
            className="anatomy-handle"
            cx={p.ax}
            cy={p.ay}
            r={2.2}
            fill="transparent"
            onPointerDown={(e) => startDrag(e, p.index)}
            onDoubleClick={() => onMovePoint(p.index, undefined)}
          >
            <title>{dragHint}</title>
          </circle>
        )}
        {/* la posizione sta nel gruppo: l'esportazione in SVG converte il foreignObject da sé */}
        {/* il testo si impagina 10 volte più grande e si riduce: con un corpo di 3-4 px il
            browser lo ingrandisce fino al suo minimo e il foreignObject lo taglia */}
        <g transform={`translate(${x} ${p.y}) scale(${1 / ZOOM})`}>
          <foreignObject
            width={labelW * ZOOM}
            height={(p.h + font) * ZOOM}
            style={{ overflow: 'visible' }}
          >
            <div
              className={onEditLabel ? 'anatomy-label-text' : undefined}
              title={onEditLabel ? editHint : undefined}
              onDoubleClick={onEditLabel ? (e) => onEditLabel(p.index, e.currentTarget) : undefined}
              onPointerDown={onMoveLabel ? (e) => startLabelDrag(e, p) : undefined}
              style={{
                fontSize: font * ZOOM,
                lineHeight: LINE,
                textAlign: side === 'left' ? 'right' : 'left',
                color: 'inherit',
                // etichette su più righe di lunghezza simile
                ...({ textWrap: 'balance' } as React.CSSProperties)
              }}
            >
              <MarkupInline text={p.label} unit={ZOOM} />
            </div>
          </foreignObject>
        </g>
      </g>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w * unit}
      height={total * unit}
      viewBox={`0 ${-above} ${w} ${total}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {faces.map((face) => (
        <g key={face} transform={`translate(${faceX(face)} 0)`}>
          <Edged>
            <CardSvg template={t} side={face} scale={s} />
          </Edged>
          {onPickLayer && layerAt && (
            <>
              {hover?.face === face && (
                <rect
                  className="anatomy-pick-hover"
                  x={hover.b.x * s}
                  y={hover.b.y * s}
                  width={hover.b.w * s}
                  height={hover.b.h * s}
                  fill="none"
                  pointerEvents="none"
                />
              )}
              {/* sopra la carta: un clic su un elemento ne aggiunge l'etichetta */}
              <rect
                className="anatomy-pick"
                width={width}
                height={height}
                fill="transparent"
                onPointerMove={(e) => {
                  const p = facePoint(e, face)
                  const b = p && layerAt(face, p.x, p.y)
                  setHover(b ? { face, b } : null)
                }}
                onPointerLeave={() => setHover(null)}
                onClick={(e) => {
                  const p = facePoint(e, face)
                  if (p) onPickLayer(face, p.x, p.y)
                }}
              >
                <title>{pickHint}</title>
              </rect>
            </>
          )}
        </g>
      ))}
      {placedL.map((p, k) => label(p, 'left', k))}
      {placedR.map((p, k) => label(p, 'right', k))}
    </svg>
  )
}
