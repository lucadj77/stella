import { genericOf, type TableCard } from '../../../shared/table'
import { WrapText } from './WrapText'
import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import { CardFace } from '../render/SetupDiagram'
import { cardSource } from './start'
import { useContext, useMemo } from 'react'
import { FaceImageContext } from './faceImage'
import { SHARP_FACTOR, useBakedFace } from './faceBitmaps'
import Edged from '../render/Edged'
import { inkOn } from './ink'
import { useBoundCard } from '../render/useBoundCard'
import { anatomyCardSource } from '../../../shared/model/document'
import { applyWrites } from '../../../shared/model/writeCells'
import CardSvg from '../render/CardSvg'

// I pezzi generici del tavolo, quelli che non stanno nel progetto: pedine, meeple, cubetti,
// dischetti, dadi con i numeri e segnalini con un contatore. Si disegnano qui, in un riquadro
// w × h in mm, con l'angolo in alto a sinistra in 0,0.

const EDGE = { stroke: '#000000', strokeOpacity: 0.45, strokeWidth: 0.35 }

/** Il contorno di un dado generico, per numero di facce */
function diePath(sides: number, w: number, h: number): React.JSX.Element {
  const p = (pts: [number, number][]): string => pts.map(([x, y]) => `${x * w},${y * h}`).join(' ')
  switch (sides) {
    case 4:
      return (
        <polygon
          points={p([
            [0.5, 0.04],
            [0.97, 0.93],
            [0.03, 0.93]
          ])}
        />
      )
    case 8:
      return (
        <polygon
          points={p([
            [0.5, 0.02],
            [0.98, 0.5],
            [0.5, 0.98],
            [0.02, 0.5]
          ])}
        />
      )
    case 10:
      return (
        <polygon
          points={p([
            [0.5, 0.02],
            [0.97, 0.45],
            [0.5, 0.98],
            [0.03, 0.45]
          ])}
        />
      )
    case 12:
      return (
        <polygon
          points={p([
            [0.5, 0.03],
            [0.97, 0.37],
            [0.79, 0.95],
            [0.21, 0.95],
            [0.03, 0.37]
          ])}
        />
      )
    case 20:
      return (
        <polygon
          points={p([
            [0.5, 0.02],
            [0.93, 0.26],
            [0.93, 0.74],
            [0.5, 0.98],
            [0.07, 0.74],
            [0.07, 0.26]
          ])}
        />
      )
    default:
      return <rect x={0.4} y={0.4} width={w - 0.8} height={h - 0.8} rx={w * 0.18} />
  }
}

/** Un pezzo generico disegnato; `value` è il numero di un segnalino */
export function GenericFace({
  card,
  w,
  h,
  value,
  label
}: {
  card: TableCard
  w: number
  h: number
  value?: number
  label?: string
}): React.JSX.Element | null {
  const g = genericOf(card)
  if (!g) return null
  const color = g.color || '#d9d9d9'
  const ink = inkOn(color)
  const die = /^d(\d+)$/.exec(g.shape)
  if (die) {
    const sides = Number(die[1])
    return (
      <g>
        <g fill={color} {...EDGE}>
          {diePath(sides, w, h)}
        </g>
        <text
          x={w / 2}
          y={sides === 4 ? h * 0.72 : h / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={sides === 4 ? h * 0.36 : h * 0.48}
          fontWeight={700}
          fill={ink}
        >
          {card.row}
        </text>
      </g>
    )
  }
  switch (g.shape) {
    case 'counter':
      return (
        <g>
          <rect
            x={0.3}
            y={0.3}
            width={w - 0.6}
            height={h - 0.6}
            rx={2.5}
            fill={g.color || '#ffffff'}
            {...EDGE}
          />
          {label && (
            <text
              x={w / 2}
              y={3.6}
              textAnchor="middle"
              fontSize={3}
              fill={inkOn(g.color || '#ffffff')}
            >
              {label}
            </text>
          )}
          <text
            x={w / 2}
            y={label ? h * 0.62 : h / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={h * 0.5}
            fontWeight={700}
            fill={inkOn(g.color || '#ffffff')}
          >
            {value ?? 0}
          </text>
        </g>
      )
    case 'note':
      // un cartellino su cui si scrive: il testo si stringe per starci
      return (
        <g>
          <rect
            x={0.3}
            y={0.3}
            width={w - 0.6}
            height={h - 0.6}
            rx={1.5}
            fill={g.color || '#fff8d6'}
            {...EDGE}
          />
          <WrapText
            text={label || '✎'}
            cx={w / 2}
            cy={h / 2}
            w={w - 2}
            h={h - 1.5}
            fill={inkOn(g.color || '#fff8d6')}
            opacity={label ? 1 : 0.45}
          />
        </g>
      )
    case 'bag':
      // un sacchetto chiuso da un laccio
      return (
        <g fill={color} {...EDGE}>
          <path
            transform={`scale(${w / 100} ${h / 100})`}
            strokeWidth={1.2}
            d="M36 26 C30 18 28 8 36 6 C42 4 46 10 50 10 C54 10 58 4 64 6 C72 8 70 18 64 26 C84 36 96 60 92 80 C89 94 76 98 50 98 C24 98 11 94 8 80 C4 60 16 36 36 26 Z"
          />
          <path
            transform={`scale(${w / 100} ${h / 100})`}
            d="M34 27 C44 31 56 31 66 27"
            fill="none"
            strokeOpacity={0.7}
            strokeWidth={3}
          />
        </g>
      )
    case 'cube':
      return (
        <g {...EDGE}>
          <rect x={0.3} y={0.3} width={w - 0.6} height={h - 0.6} rx={1.2} fill={color} />
          <rect
            x={w * 0.18}
            y={h * 0.18}
            width={w * 0.64}
            height={h * 0.64}
            rx={0.8}
            fill="#ffffff"
            fillOpacity={0.18}
            strokeOpacity={0.2}
          />
        </g>
      )
    case 'disc':
      return (
        <g {...EDGE}>
          <circle cx={w / 2} cy={h / 2} r={w / 2 - 0.3} fill={color} />
          <circle cx={w / 2} cy={h / 2} r={w * 0.34} fill="none" strokeOpacity={0.25} />
        </g>
      )
    case 'pawn':
      return (
        <g fill={color} {...EDGE}>
          <path
            d={`M ${w * 0.08} ${h - 0.4} L ${w * 0.92} ${h - 0.4} L ${w * 0.66} ${h * 0.42} L ${w * 0.34} ${h * 0.42} Z`}
          />
          <circle cx={w / 2} cy={h * 0.26} r={w * 0.26} />
        </g>
      )
    case 'meeple':
      // la sagoma di una persona stilizzata: testa, braccia aperte, gambe
      return (
        <path
          fill={color}
          {...EDGE}
          transform={`scale(${w / 100} ${h / 100})`}
          d="M50 4 C61 4 68 12 68 22 C68 28 65 32 62 35 L90 44 C97 46 99 54 94 59 C90 63 84 62 78 60 L70 58 L80 92 C81 96 78 98 74 98 L58 98 L50 78 L42 98 L26 98 C22 98 19 96 20 92 L30 58 L22 60 C16 62 10 63 6 59 C1 54 3 46 10 44 L38 35 C35 32 32 28 32 22 C32 12 39 4 50 4 Z"
        />
      )
    default:
      return <rect x={0.3} y={0.3} width={w - 0.6} height={h - 0.6} rx={2} fill={color} {...EDGE} />
  }
}

/**
 * Una carta del progetto o un pezzo generico. La carta è la sua immagine già pronta (si veda
 * faceBitmaps); `sharp` sono i pixel per mm che servono sullo schermo: se l'immagine non basta, o
 * non c'è ancora, la carta si disegna dal vivo
 */
export function TableFace(
  props: Parameters<typeof PlainFace>[0] & {
    /** I testi scritti sul tavolo in questa carta, con chiave `card:<id>:<casella>` */
    writes?: Record<string, string>
    /** L'id del pezzo, che apre le chiavi di `writes` */
    id?: string
  }
): React.JSX.Element | null {
  const { writes, id, ...rest } = props
  if (!writes || !id || genericOf(rest.card)) return <PlainFace {...rest} />
  return <WrittenFace {...rest} writes={writes} id={id} />
}

/**
 * Una carta con testi scritti sul tavolo: se uno prende il posto di un testo della carta, la carta
 * si disegna dal vivo con il testo nuovo; altrimenti è la carta di sempre
 */
function WrittenFace({
  writes,
  id,
  ...rest
}: Parameters<typeof PlainFace>[0] & {
  writes: Record<string, string>
  id: string
}): React.JSX.Element | null {
  const bound = useBoundCard(
    anatomyCardSource(cardSource(rest.card, rest.faceUp)),
    rest.sets,
    rest.templates,
    rest.project
  )
  const edited = useMemo(() => {
    const t = bound?.template
    if (!t) return null
    const head = `card:${id}:`
    const written: Record<string, string> = {}
    for (const [k, v] of Object.entries(writes))
      if (k.startsWith(head)) written[k.slice(head.length)] = v
    const front = applyWrites(t.front, written)
    const back = applyWrites(t.back, written)
    return front === t.front && back === t.back ? null : { ...t, front, back }
  }, [bound, writes, id])
  if (!edited || !bound) return <PlainFace {...rest} />
  return (
    <Edged unit={1}>
      <CardSvg template={edited} side={bound.ref.side} scale={rest.w / edited.width} />
    </Edged>
  )
}

function PlainFace({
  card,
  faceUp,
  w,
  h,
  sets,
  templates,
  project,
  value,
  label,
  sharp = 0
}: {
  card: TableCard
  faceUp: boolean
  w: number
  h: number
  sets: LoadedSet[]
  templates: Template[]
  project: ProjectMeta
  value?: number
  label?: string
  sharp?: number
}): React.JSX.Element | null {
  const faceImage = useContext(FaceImageContext)
  const generic = !!genericOf(card)
  const baked = useBakedFace(generic || faceImage ? null : card, faceUp)
  if (generic) return <GenericFace card={card} w={w} h={h} value={value} label={label} />
  if (faceImage)
    return (
      <Edged unit={1}>
        <image
          href={faceImage(cardSource(card, faceUp))}
          width={w}
          height={h}
          preserveAspectRatio="none"
        />
      </Edged>
    )
  // l'anteprima grande (sharp infinito) non aspetta: si disegna subito dal vivo
  if (baked === undefined && sharp !== Infinity)
    return <rect className="table-face-wait" width={w} height={h} rx={Math.min(w, h) * 0.04} />
  if (baked && sharp <= baked.res * (baked.w / w) * SHARP_FACTOR) {
    // l'immagine ha già il suo filo, nel margine attorno alla carta
    const k = w / baked.w
    return (
      <image
        href={baked.url}
        x={-baked.m * k}
        y={-baked.m * k}
        width={(baked.w + 2 * baked.m) * k}
        height={(baked.h + 2 * baked.m) * k}
        preserveAspectRatio="none"
      />
    )
  }
  return (
    <CardFace
      card={cardSource(card, faceUp)}
      w={w}
      h={h}
      sets={sets}
      templates={templates}
      project={project}
      scale={1}
    />
  )
}
