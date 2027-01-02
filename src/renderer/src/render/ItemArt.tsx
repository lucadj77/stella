// La figura di un materiale del «Contenuto della scatola» che non è un set: le forme dei pezzi
// generici del tavolo (riusate da GenericFace), i dadi, il sacchetto, e in più matite, pennarelli e
// paraventi disegnati qui. `other` mostra l'immagine scelta, o una scatoletta se non ce n'è.
import { GenericFace } from '../table/GenericFace'
import { ITEM_COLOR, ITEM_SIZE, type ContentsItem } from '../../../shared/model/boxContents'

const EDGE = { stroke: '#000000', strokeOpacity: 0.45, strokeWidth: 0.35 }

/** Una tinta più chiara (k > 0) o più scura (k < 0) del colore */
function shade(hex: string, k: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(
    hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex
  )
  if (!m) return hex
  const n = parseInt(m[1], 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))
  )
  return '#' + ch.map((c) => c.toString(16).padStart(2, '0')).join('')
}

/** Una matita in piedi, la punta in alto: w × h in mm */
function Pencil({ w, h, color }: { w: number; h: number; color: string }): React.JSX.Element {
  const tip = h * 0.13
  const lead = h * 0.045
  const band = h * 0.035
  const eraser = h * 0.06
  const body = h - tip - band - eraser
  return (
    <g {...EDGE}>
      <polygon points={`${w / 2},0.3 ${w - 0.3},${tip} 0.3,${tip}`} fill="#ecc89d" />
      <polygon
        points={`${w / 2},0.3 ${w / 2 + (w / 2) * (lead / tip)},${lead} ${w / 2 - (w / 2) * (lead / tip)},${lead}`}
        fill="#3a3a3a"
        strokeOpacity={0}
      />
      <rect x={0.3} y={tip} width={w - 0.6} height={body} fill={color} />
      <rect
        x={w / 3}
        y={tip}
        width={w / 3}
        height={body}
        fill={shade(color, 0.25)}
        strokeOpacity={0}
      />
      <rect x={0.3} y={tip + body} width={w - 0.6} height={band} fill="#b8bcc2" />
      <rect
        x={0.3}
        y={tip + body + band}
        width={w - 0.6}
        height={eraser - 0.3}
        rx={0.8}
        fill="#ef9fa6"
      />
    </g>
  )
}

/** Un pennarello in piedi con il cappuccio in alto: w × h in mm */
function Marker({ w, h, color }: { w: number; h: number; color: string }): React.JSX.Element {
  const cap = h * 0.3
  const end = h * 0.05
  const clip = w * 0.22
  return (
    <g {...EDGE}>
      <rect x={0.3} y={cap} width={w - 0.6} height={h - cap - end} rx={1} fill="#f4f4f4" />
      <rect
        x={0.3}
        y={cap + (h - cap) * 0.35}
        width={w - 0.6}
        height={(h - cap) * 0.25}
        fill={color}
        strokeOpacity={0.2}
      />
      <rect x={0.6} y={h - end - 0.3} width={w - 1.2} height={end} rx={1} fill={color} />
      <rect x={0.3} y={0.3} width={w - 0.6} height={cap} rx={w * 0.3} fill={color} />
      <rect
        x={w - clip - 0.3}
        y={cap * 0.18}
        width={clip}
        height={cap * 0.9}
        rx={clip / 2}
        fill={shade(color, -0.25)}
      />
    </g>
  )
}

/** Un paravento a tre ante, in piedi, visto di fronte: w × h in mm */
function Screen({ w, h, color }: { w: number; h: number; color: string }): React.JSX.Element {
  const side = w * 0.27
  const mid = w - side * 2
  const drop = h * 0.08
  return (
    <g {...EDGE} strokeLinejoin="round">
      <polygon
        points={`0.3,${drop} ${side},0.3 ${side},${h - 0.3} 0.3,${h - drop}`}
        fill={shade(color, -0.18)}
      />
      <polygon
        points={`${w - 0.3},${drop} ${w - side},0.3 ${w - side},${h - 0.3} ${w - 0.3},${h - drop}`}
        fill={shade(color, -0.18)}
      />
      <rect x={side} y={0.3} width={mid} height={h - 0.6} fill={color} />
      <rect
        x={side + mid * 0.1}
        y={h * 0.1}
        width={mid * 0.8}
        height={h * 0.8}
        rx={1.5}
        fill={shade(color, 0.35)}
        strokeOpacity={0.2}
      />
    </g>
  )
}

/** Una scatoletta con un punto di domanda, per un materiale senza immagine */
function Unknown({ w, h, color }: { w: number; h: number; color: string }): React.JSX.Element {
  return (
    <g>
      <rect
        x={0.3}
        y={0.3}
        width={w - 0.6}
        height={h - 0.6}
        rx={3}
        fill={color}
        {...EDGE}
        strokeDasharray="1.5 1"
      />
      <text
        x={w / 2}
        y={h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={h * 0.45}
        fontWeight={700}
        fill="#00000066"
      >
        ?
      </text>
    </g>
  )
}

/**
 * La figura di un materiale, larga `width` mm; `unit` sono i pixel per mm. `image` è l'indirizzo
 * già risolto dell'immagine di `other`: l'immagine si adatta al riquadro senza deformarsi
 */
export default function ItemArt({
  item,
  width,
  unit,
  image,
  color: chosen
}: {
  item: ContentsItem
  width: number
  unit: number
  image?: string | null
  /** Il colore di questa figura; se no il primo del materiale */
  color?: string
}): React.JSX.Element {
  const [bw, bh] = ITEM_SIZE[item.kind]
  const w = width
  const h = (width * bh) / bw
  const color = chosen || item.colors[0] || ITEM_COLOR[item.kind]
  const die = /^d(\d+)$/.exec(item.kind)
  let art: React.JSX.Element
  if (item.kind === 'pencil') art = <Pencil w={w} h={h} color={color} />
  else if (item.kind === 'marker') art = <Marker w={w} h={h} color={color} />
  else if (item.kind === 'screen') art = <Screen w={w} h={h} color={color} />
  else if (item.kind === 'other')
    art = image ? (
      <image href={image} x={0} y={0} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
    ) : (
      <Unknown w={w} h={h} color={color} />
    )
  else
    art = (
      <GenericFace
        card={{ set: `@${item.kind}:${color}`, row: die ? Number(die[1]) : 0 }}
        w={w}
        h={h}
      />
    )
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={w * unit}
      height={h * unit}
      viewBox={`0 0 ${w} ${h}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {art}
    </svg>
  )
}
