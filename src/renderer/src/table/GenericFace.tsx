import { genericOf, type TableCard } from '../../../shared/table'
import type { LoadedSet } from '../../../shared/project'
import type { Template } from '../../../shared/model/template'
import type { ProjectMeta } from '../../../shared/model/system'
import { CardFace } from '../render/SetupDiagram'
import { cardSource } from './start'

// I pezzi generici del tavolo, quelli che non stanno nel progetto: pedine, meeple, cubetti,
// dischetti, dadi con i numeri e segnalini con un contatore. Si disegnano qui, in un riquadro
// w × h in mm, con l'angolo in alto a sinistra in 0,0.

/** Chiaro o scuro: il colore del testo sopra un colore */
function inkOn(color: string): string {
  const m = /^#([0-9a-f]{6})$/i.exec(color)
  if (!m)
    return ['white', 'yellow', 'beige', 'ivory', 'lightgray', 'silver'].includes(
      color.toLowerCase()
    )
      ? '#1d1d1f'
      : '#ffffff'
  const n = parseInt(m[1], 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150
    ? '#1d1d1f'
    : '#ffffff'
}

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
          {(() => {
            const fit = noteLines(label || '✎', w - 2, h - 1.5)
            const lh = fit.size * 1.15
            const top = h / 2 - ((fit.lines.length - 1) * lh) / 2
            return (
              <text
                x={w / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fit.size}
                fill={inkOn(g.color || '#fff8d6')}
                opacity={label ? 1 : 0.45}
              >
                {fit.lines.map((l, k) => (
                  <tspan key={k} x={w / 2} y={top + k * lh}>
                    {l}
                  </tspan>
                ))}
              </text>
            )
          })()}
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

/** Una carta del progetto o un pezzo generico */
export function TableFace({
  card,
  faceUp,
  w,
  h,
  sets,
  templates,
  project,
  value,
  label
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
}): React.JSX.Element | null {
  if (genericOf(card)) return <GenericFace card={card} w={w} h={h} value={value} label={label} />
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

/** Larghezza media di un carattere, in multipli della dimensione del testo */
const CHAR_W = 0.56

/** Le righe di un testo che va a capo tra le parole */
function wrap(text: string, max: number): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      // una parola troppo lunga si spezza
      let rest = word
      while (rest.length > max) {
        if (line) out.push(line)
        line = ''
        out.push(rest.slice(0, max))
        rest = rest.slice(max)
      }
      if (!line) line = rest
      else if (line.length + 1 + rest.length <= max) line += ' ' + rest
      else {
        out.push(line)
        line = rest
      }
    }
    out.push(line)
  }
  return out
}

/**
 * Il testo di un segnalino di testo nella misura w × h (mm): va a capo e si stringe finché ci sta,
 * con un testo al massimo di 6 mm
 */
function noteLines(text: string, w: number, h: number): { size: number; lines: string[] } {
  let lines = [text]
  for (let size = Math.min(6, h * 0.6); size > 1; size *= 0.92) {
    lines = wrap(text, Math.max(1, Math.floor(w / (size * CHAR_W))))
    if (lines.length * size * 1.15 <= h) return { size, lines }
  }
  return { size: 1, lines }
}
