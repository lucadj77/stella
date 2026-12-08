// La griglia di un'area del tavolo, come la griglia di Tabletop Simulator: i pezzi lasciati
// nell'area si allineano ai centri delle caselle, alle linee (gli incroci o i vertici) o a entrambi.
// Le misure sono in mm, dall'angolo in alto a sinistra dell'area.

export interface SnapGrid {
  /** Larghezza della casella; per gli esagoni la distanza tra due lati opposti */
  w: number
  /** Altezza della casella; per gli esagoni la distanza tra due vertici opposti */
  h: number
  /** Esagoni (a punta in su; con `flat` a lato in su) invece di quadrati */
  hex: boolean
  flat: boolean
  /** Spostamento della griglia dall'angolo dell'area */
  ox: number
  oy: number
  /** Dove si allinea il centro del pezzo */
  snap: 'center' | 'lines' | 'both'
  /** Le linee si disegnano sul tavolo */
  show: boolean
  color?: string
}

export const newSnapGrid = (): SnapGrid => ({
  w: 25,
  h: 25,
  hex: false,
  flat: false,
  ox: 0,
  oy: 0,
  snap: 'center',
  show: true
})

/** L'altezza di un esagono regolare largo w (tra i lati) */
export const hexHeight = (w: number): number => Math.round(((w * 2) / Math.sqrt(3)) * 10) / 10

interface Pt {
  x: number
  y: number
}

/** Per gli esagoni a lato in su si lavora scambiando x e y */
const swap = (p: Pt): Pt => ({ x: p.y, y: p.x })

/** Centri degli esagoni a punta in su vicini al punto (coordinate della griglia, senza offset) */
function hexCenters(w: number, h: number, p: Pt): Pt[] {
  const dy = h * 0.75
  const r0 = Math.floor(p.y / dy)
  const out: Pt[] = []
  for (let r = r0 - 1; r <= r0 + 2; r++) {
    const shift = Math.abs(r) % 2 === 1 ? w / 2 : 0
    const c0 = Math.floor((p.x - shift) / w)
    for (let c = c0 - 1; c <= c0 + 2; c++) out.push({ x: c * w + shift + w / 2, y: r * dy + h / 2 })
  }
  return out
}

/** I sei vertici di un esagono a punta in su */
const hexCorners = (c: Pt, w: number, h: number): Pt[] => [
  { x: c.x, y: c.y - h / 2 },
  { x: c.x + w / 2, y: c.y - h / 4 },
  { x: c.x + w / 2, y: c.y + h / 4 },
  { x: c.x, y: c.y + h / 2 },
  { x: c.x - w / 2, y: c.y + h / 4 },
  { x: c.x - w / 2, y: c.y - h / 4 }
]

const nearest = (list: Pt[], p: Pt): Pt =>
  list.reduce((a, b) =>
    Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a
  )

const round = (n: number): number => Math.round(n * 100) / 100

/** Il punto della griglia dove va il centro di un pezzo lasciato in `p` (coordinate dell'area) */
export function snapToGrid(g: SnapGrid, p: Pt): Pt {
  if (g.w <= 0 || g.h <= 0) return p
  const local = { x: p.x - g.ox, y: p.y - g.oy }
  let out: Pt
  if (g.hex) {
    const q = g.flat ? swap(local) : local
    const centers = hexCenters(g.w, g.h, q)
    const c = nearest(centers, q)
    const pick =
      g.snap === 'center'
        ? c
        : nearest(
            [
              ...(g.snap === 'both' ? centers : []),
              ...centers.flatMap((x) => hexCorners(x, g.w, g.h))
            ],
            q
          )
    out = g.flat ? swap(pick) : pick
  } else {
    const center = {
      x: (Math.floor(local.x / g.w) + 0.5) * g.w,
      y: (Math.floor(local.y / g.h) + 0.5) * g.h
    }
    const corner = { x: Math.round(local.x / g.w) * g.w, y: Math.round(local.y / g.h) * g.h }
    out =
      g.snap === 'center' ? center : g.snap === 'lines' ? corner : nearest([center, corner], local)
  }
  return { x: round(out.x + g.ox), y: round(out.y + g.oy) }
}

/** Il disegno delle linee della griglia dentro il riquadro (coordinate dell'area), come path SVG */
export function gridPath(g: SnapGrid, box: { x: number; y: number; w: number; h: number }): string {
  if (g.w < 2 || g.h < 2) return ''
  const parts: string[] = []
  const f = (n: number): string => String(round(n))
  if (!g.hex) {
    const x0 = g.ox + Math.ceil((box.x - g.ox) / g.w) * g.w
    for (let x = x0; x <= box.x + box.w; x += g.w)
      parts.push(`M${f(x)} ${f(box.y)}V${f(box.y + box.h)}`)
    const y0 = g.oy + Math.ceil((box.y - g.oy) / g.h) * g.h
    for (let y = y0; y <= box.y + box.h; y += g.h)
      parts.push(`M${f(box.x)} ${f(y)}H${f(box.x + box.w)}`)
    return parts.join('')
  }
  // esagoni: ogni esagono il cui centro cade nel riquadro (allargato di una casella)
  const b = g.flat ? { x: box.y, y: box.x, w: box.h, h: box.w } : box
  const o = g.flat ? { x: g.oy, y: g.ox } : { x: g.ox, y: g.oy }
  const dy = g.h * 0.75
  const r0 = Math.floor((b.y - o.y) / dy) - 1
  const r1 = Math.ceil((b.y + b.h - o.y) / dy) + 1
  for (let r = r0; r <= r1; r++) {
    const shift = Math.abs(r) % 2 === 1 ? g.w / 2 : 0
    const c0 = Math.floor((b.x - o.x - shift) / g.w) - 1
    const c1 = Math.ceil((b.x + b.w - o.x - shift) / g.w) + 1
    for (let c = c0; c <= c1; c++) {
      const center = { x: o.x + c * g.w + shift + g.w / 2, y: o.y + r * dy + g.h / 2 }
      const pts = hexCorners(center, g.w, g.h).map((p) => (g.flat ? swap(p) : p))
      parts.push(`M${pts.map((p) => `${f(p.x)} ${f(p.y)}`).join('L')}Z`)
    }
  }
  return parts.join('')
}
