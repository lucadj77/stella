// «Scomponi in forme»: un livello immagine .svg diventa un gruppo di livelli forma (tracciati)
// con riempimento, contorno e posizione, da ritoccare uno per uno. Non è un editor vettoriale:
// si accettano i disegni semplici (forme piene e contorni, come le icone) e si rifiuta il resto
// con un motivo. Il disegno resta dove era sulla carta: adattamento, ritaglio, zoom,
// spostamento, rotazione e ribaltamento dell'immagine finiscono nelle coordinate dei tracciati.
import type { Rgba } from './colorMath'
import { parseHex, parseRgbFunction, toHex } from './colorMath'
import { anchorPoint, type Point } from './geometry'
import { cropRect } from './crop'
import { normalizeLayer, type RawLayer } from './normalize'
import type { Anchor, GroupLayer, ImageLayer } from './template'

/** Più forme di così e il gruppo diventa ingestibile: meglio un editor vettoriale */
export const MAX_SHAPES = 40

/** Perché un'immagine non si scompone */
export type SvgRefusal =
  | 'invalid'
  | 'empty'
  | 'tooMany'
  | 'text'
  | 'raster'
  | 'filter'
  | 'pattern'
  | 'clip'
  | 'mask'
  | 'nested'
  | 'tile'
  | 'slice'
  | 'field'

/** Ciò che la scomposizione ha dovuto approssimare o lasciare */
export type SvgWarning = 'gradient' | 'outline' | 'markers' | 'varies' | 'groupOpacity'

export type ExplodeResult =
  | { ok: true; group: GroupLayer; shapes: number; warnings: SvgWarning[] }
  | { ok: false; reason: SvgRefusal; count?: number }

export interface ExplodeOptions {
  /** Nomi già usati nel template: le forme nuove ne prendono altri */
  taken: Set<string>
  /** Nome di base delle forme senza id nel file */
  shapeName: string
  /** Nome della forma che ritaglia il disegno al riquadro dell'immagine */
  clipName: string
  /** Le carte scelgono altre immagini (colonna del foglio o formula): si avvisa */
  varies?: boolean
  /** Legge un colore CSS (nomi, hsl…); di base solo codici, rgb() e i nomi più comuni */
  parseColor?: (text: string) => Rgba | null
}

// ————————————————————————————————————————————————————————————— XML

export interface XmlElement {
  name: string
  attrs: Record<string, string>
  children: XmlElement[]
  /** Testo contenuto (per <style>) */
  text: string
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] === '#')
      return String.fromCodePoint(
        e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)
      )
    return ENTITIES[e] ?? m
  })
}

/** Un lettore XML minimo, quanto basta per un SVG: elementi, attributi, testo, CDATA */
export function parseXml(text: string): XmlElement | null {
  const root: XmlElement = { name: '#root', attrs: {}, children: [], text: '' }
  const stack = [root]
  let i = 0
  const n = text.length
  while (i < n) {
    const lt = text.indexOf('<', i)
    const top = stack[stack.length - 1]
    if (lt < 0) break
    if (lt > i) top.text += decode(text.slice(i, lt))
    if (text.startsWith('<!--', lt)) {
      const end = text.indexOf('-->', lt + 4)
      if (end < 0) return null
      i = end + 3
    } else if (text.startsWith('<![CDATA[', lt)) {
      const end = text.indexOf(']]>', lt + 9)
      if (end < 0) return null
      top.text += text.slice(lt + 9, end)
      i = end + 3
    } else if (text.startsWith('<?', lt)) {
      const end = text.indexOf('?>', lt + 2)
      if (end < 0) return null
      i = end + 2
    } else if (text.startsWith('<!', lt)) {
      // DOCTYPE, anche con il sottoinsieme interno tra parentesi quadre
      let depth = 0
      let j = lt + 2
      for (; j < n; j++) {
        if (text[j] === '[') depth++
        else if (text[j] === ']') depth--
        else if (text[j] === '>' && depth <= 0) break
      }
      i = j + 1
    } else if (text[lt + 1] === '/') {
      const end = text.indexOf('>', lt)
      if (end < 0) return null
      const name = text.slice(lt + 2, end).trim()
      // chiude fino all'elemento con quel nome (tollera piccoli errori)
      for (let k = stack.length - 1; k > 0; k--) {
        if (stack[k].name === name) {
          stack.length = k
          break
        }
      }
      i = end + 1
    } else {
      const m = /^<([A-Za-z_][\w:.-]*)/.exec(text.slice(lt, lt + 200))
      if (!m) return null
      const el: XmlElement = { name: m[1], attrs: {}, children: [], text: '' }
      let j = lt + m[0].length
      const attr = /\s*([A-Za-z_][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')|\s*(\/?>)/y
      let closed: boolean
      for (;;) {
        attr.lastIndex = j
        const a = attr.exec(text)
        if (!a) return null
        j = attr.lastIndex
        if (a[5]) {
          closed = a[5] === '/>'
          break
        }
        el.attrs[a[1]] = decode(a[3] ?? a[4] ?? '')
      }
      top.children.push(el)
      if (!closed) stack.push(el)
      i = j
    }
  }
  return root.children.find((c) => localName(c.name) === 'svg') ?? null
}

const localName = (name: string): string => name.slice(name.indexOf(':') + 1)

// ————————————————————————————————————————————————————————————— geometria

/** Matrice affine [a b c d e f], come in SVG */
type Matrix = [number, number, number, number, number, number]

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0]

function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5]
  ]
}

const apply = (m: Matrix, p: Point): Point => ({
  x: m[0] * p.x + m[2] * p.y + m[4],
  y: m[1] * p.x + m[3] * p.y + m[5]
})

/** Di quanto la matrice ingrandisce in media (per lo spessore dei contorni) */
const scaleOf = (m: Matrix): number => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]))

const numbers = (s: string): number[] =>
  (s.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? []).map(Number)

export function parseTransform(s: string | undefined): Matrix {
  let m = IDENTITY
  if (!s) return m
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g
  for (let t = re.exec(s); t; t = re.exec(s)) {
    const v = numbers(t[2])
    let n: Matrix = IDENTITY
    switch (t[1]) {
      case 'matrix':
        if (v.length === 6) n = v as Matrix
        break
      case 'translate':
        n = [1, 0, 0, 1, v[0] ?? 0, v[1] ?? 0]
        break
      case 'scale':
        n = [v[0] ?? 1, 0, 0, v[1] ?? v[0] ?? 1, 0, 0]
        break
      case 'rotate': {
        const a = ((v[0] ?? 0) * Math.PI) / 180
        const cos = Math.cos(a)
        const sin = Math.sin(a)
        const cx = v[1] ?? 0
        const cy = v[2] ?? 0
        n = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy]
        break
      }
      case 'skewX':
        n = [1, 0, Math.tan(((v[0] ?? 0) * Math.PI) / 180), 1, 0, 0]
        break
      case 'skewY':
        n = [1, Math.tan(((v[0] ?? 0) * Math.PI) / 180), 0, 1, 0, 0]
        break
    }
    m = multiply(m, n)
  }
  return m
}

/** Un tratto: retta o curva cubica fino a p */
type Seg = { c: 'L'; p: Point } | { c: 'C'; p1: Point; p2: Point; p: Point }

interface Subpath {
  start: Point
  segs: Seg[]
  closed: boolean
}

/** Arco SVG in curve cubiche, ognuna al più di un quarto di giro */
function arcToCubics(
  from: Point,
  rx: number,
  ry: number,
  rot: number,
  large: boolean,
  sweep: boolean,
  to: Point
): Seg[] {
  if (from.x === to.x && from.y === to.y) return []
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  if (!rx || !ry) return [{ c: 'L', p: to }]
  const phi = (rot * Math.PI) / 180
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  const dx = (from.x - to.x) / 2
  const dy = (from.y - to.y) / 2
  const x1 = cos * dx + sin * dy
  const y1 = -sin * dx + cos * dy
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry)
  if (lambda > 1) {
    rx *= Math.sqrt(lambda)
    ry *= Math.sqrt(lambda)
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1
  let k = Math.sqrt(Math.max(0, num / den))
  if (large === sweep) k = -k
  const cx1 = (k * rx * y1) / ry
  const cy1 = (-k * ry * x1) / rx
  const cx = cos * cx1 - sin * cy1 + (from.x + to.x) / 2
  const cy = sin * cx1 + cos * cy1 + (from.y + to.y) / 2
  const angle = (ux: number, uy: number, vx: number, vy: number): number => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    return a
  }
  const t1 = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry)
  let dt = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry)
  if (!sweep && dt > 0) dt -= 2 * Math.PI
  if (sweep && dt < 0) dt += 2 * Math.PI
  const parts = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9))
  const step = dt / parts
  const alpha = (4 / 3) * Math.tan(step / 4)
  const point = (t: number): Point => ({
    x: cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin,
    y: cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos
  })
  const deriv = (t: number): Point => ({
    x: -rx * Math.sin(t) * cos - ry * Math.cos(t) * sin,
    y: -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos
  })
  const out: Seg[] = []
  for (let i = 0; i < parts; i++) {
    const a = t1 + i * step
    const b = a + step
    const pa = point(a)
    const pb = i === parts - 1 ? to : point(b)
    const da = deriv(a)
    const db = deriv(b)
    out.push({
      c: 'C',
      p1: { x: pa.x + alpha * da.x, y: pa.y + alpha * da.y },
      p2: { x: pb.x - alpha * db.x, y: pb.y - alpha * db.y },
      p: pb
    })
  }
  return out
}

/** Un tracciato SVG come sottotracciati di rette e cubiche in coordinate assolute */
export function parsePathData(d: string): Subpath[] {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? []
  const out: Subpath[] = []
  let cur: Subpath | null = null
  let i = 0
  let cmd = ''
  let x = 0
  let y = 0
  let last: Seg | null = null
  let lastQ: Point | null = null
  const isNum = (): boolean => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i])
  const num = (): number => Number(tokens[i++])
  // i flag degli archi si possono scrivere attaccati: "a5 5 0 011 1"
  const flag = (): number => {
    const t = tokens[i]
    if (t === undefined) return 0
    if (/^[01]$/.test(t)) {
      i++
      return +t
    }
    if (/^[01]\d/.test(t)) {
      tokens[i] = t.slice(1)
      return +t[0]
    }
    i++
    return +t ? 1 : 0
  }
  const ensure = (): Subpath => {
    if (!cur) {
      cur = { start: { x, y }, segs: [], closed: false }
      out.push(cur)
    }
    return cur
  }
  while (i < tokens.length) {
    if (!isNum()) cmd = tokens[i++]
    else if (!cmd) {
      i++
      continue
    }
    const rel = cmd !== cmd.toUpperCase()
    const c = cmd.toUpperCase()
    if (c !== 'Z' && !isNum()) break
    const pt = (): Point => {
      const px = num()
      const py = num()
      return rel ? { x: x + px, y: y + py } : { x: px, y: py }
    }
    let seg: Seg
    let q: Point | null = null
    switch (c) {
      case 'M': {
        const p = pt()
        x = p.x
        y = p.y
        cur = { start: p, segs: [], closed: false }
        out.push(cur)
        cmd = rel ? 'l' : 'L'
        last = null
        lastQ = null
        continue
      }
      case 'L':
        seg = { c: 'L', p: pt() }
        break
      case 'H': {
        const v = num()
        seg = { c: 'L', p: { x: rel ? x + v : v, y } }
        break
      }
      case 'V': {
        const v = num()
        seg = { c: 'L', p: { x, y: rel ? y + v : v } }
        break
      }
      case 'C': {
        const p1 = pt()
        const p2 = pt()
        seg = { c: 'C', p1, p2, p: pt() }
        break
      }
      case 'S': {
        const p1 = last?.c === 'C' ? { x: 2 * x - last.p2.x, y: 2 * y - last.p2.y } : { x, y }
        const p2 = pt()
        seg = { c: 'C', p1, p2, p: pt() }
        break
      }
      case 'Q':
      case 'T': {
        const ctrl =
          c === 'Q' ? pt() : lastQ ? { x: 2 * x - lastQ.x, y: 2 * y - lastQ.y } : { x, y }
        const p = pt()
        q = ctrl
        seg = {
          c: 'C',
          p1: { x: x + (2 / 3) * (ctrl.x - x), y: y + (2 / 3) * (ctrl.y - y) },
          p2: { x: p.x + (2 / 3) * (ctrl.x - p.x), y: p.y + (2 / 3) * (ctrl.y - p.y) },
          p
        }
        break
      }
      case 'A': {
        const rx = num()
        const ry = num()
        const rot = num()
        const large = flag()
        const sweep = flag()
        const p = pt()
        const segs = arcToCubics({ x, y }, rx, ry, rot, !!large, !!sweep, p)
        const sp = ensure()
        sp.segs.push(...segs)
        x = p.x
        y = p.y
        last = segs[segs.length - 1] ?? null
        lastQ = null
        continue
      }
      case 'Z': {
        const sp = ensure()
        sp.closed = true
        x = sp.start.x
        y = sp.start.y
        cur = null
        last = null
        lastQ = null
        continue
      }
      default:
        i = tokens.length
        continue
    }
    {
      ensure().segs.push(seg)
      x = seg.p.x
      y = seg.p.y
      last = seg
      lastQ = q
    }
  }
  return out
}

const KAPPA = 0.5522847498

function ellipsePath(cx: number, cy: number, rx: number, ry: number): Subpath {
  const kx = rx * KAPPA
  const ky = ry * KAPPA
  return {
    start: { x: cx + rx, y: cy },
    segs: [
      {
        c: 'C',
        p1: { x: cx + rx, y: cy + ky },
        p2: { x: cx + kx, y: cy + ry },
        p: { x: cx, y: cy + ry }
      },
      {
        c: 'C',
        p1: { x: cx - kx, y: cy + ry },
        p2: { x: cx - rx, y: cy + ky },
        p: { x: cx - rx, y: cy }
      },
      {
        c: 'C',
        p1: { x: cx - rx, y: cy - ky },
        p2: { x: cx - kx, y: cy - ry },
        p: { x: cx, y: cy - ry }
      },
      {
        c: 'C',
        p1: { x: cx + kx, y: cy - ry },
        p2: { x: cx + rx, y: cy - ky },
        p: { x: cx + rx, y: cy }
      }
    ],
    closed: true
  }
}

function rectPath(x: number, y: number, w: number, h: number, rx: number, ry: number): Subpath {
  rx = Math.min(rx, w / 2)
  ry = Math.min(ry, h / 2)
  if (!rx || !ry)
    return {
      start: { x, y },
      segs: [
        { c: 'L', p: { x: x + w, y } },
        { c: 'L', p: { x: x + w, y: y + h } },
        { c: 'L', p: { x, y: y + h } }
      ],
      closed: true
    }
  const kx = rx * (1 - KAPPA)
  const ky = ry * (1 - KAPPA)
  return {
    start: { x: x + rx, y },
    segs: [
      { c: 'L', p: { x: x + w - rx, y } },
      { c: 'C', p1: { x: x + w - kx, y }, p2: { x: x + w, y: y + ky }, p: { x: x + w, y: y + ry } },
      { c: 'L', p: { x: x + w, y: y + h - ry } },
      {
        c: 'C',
        p1: { x: x + w, y: y + h - ky },
        p2: { x: x + w - kx, y: y + h },
        p: { x: x + w - rx, y: y + h }
      },
      { c: 'L', p: { x: x + rx, y: y + h } },
      { c: 'C', p1: { x: x + kx, y: y + h }, p2: { x, y: y + h - ky }, p: { x, y: y + h - ry } },
      { c: 'L', p: { x, y: y + ry } },
      { c: 'C', p1: { x, y: y + ky }, p2: { x: x + kx, y }, p: { x: x + rx, y } }
    ],
    closed: true
  }
}

const transformPaths = (paths: Subpath[], m: Matrix): Subpath[] =>
  paths.map((sp) => ({
    start: apply(m, sp.start),
    closed: sp.closed,
    segs: sp.segs.map((s) =>
      s.c === 'L'
        ? { c: 'L', p: apply(m, s.p) }
        : { c: 'C', p1: apply(m, s.p1), p2: apply(m, s.p2), p: apply(m, s.p) }
    )
  }))

interface Bounds {
  x: number
  y: number
  w: number
  h: number
}

/** Valori di t (0-1) dove una cubica ha un estremo lungo un asse */
function cubicExtrema(a: number, b: number, c: number, d: number): number[] {
  const qa = -a + 3 * b - 3 * c + d
  const qb = 2 * (a - 2 * b + c)
  const qc = b - a
  const out: number[] = []
  if (Math.abs(qa) < 1e-12) {
    if (Math.abs(qb) > 1e-12) out.push(-qc / qb)
  } else {
    const disc = qb * qb - 4 * qa * qc
    if (disc >= 0) {
      const s = Math.sqrt(disc)
      out.push((-qb + s) / (2 * qa), (-qb - s) / (2 * qa))
    }
  }
  return out.filter((t) => t > 0 && t < 1)
}

const cubicAt = (a: number, b: number, c: number, d: number, t: number): number => {
  const u = 1 - t
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d
}

function pathBounds(paths: Subpath[]): Bounds | null {
  let x1 = Infinity
  let y1 = Infinity
  let x2 = -Infinity
  let y2 = -Infinity
  const add = (p: Point): void => {
    if (p.x < x1) x1 = p.x
    if (p.x > x2) x2 = p.x
    if (p.y < y1) y1 = p.y
    if (p.y > y2) y2 = p.y
  }
  for (const sp of paths) {
    let from = sp.start
    add(from)
    for (const s of sp.segs) {
      add(s.p)
      if (s.c === 'C') {
        for (const t of cubicExtrema(from.x, s.p1.x, s.p2.x, s.p.x))
          add({ x: cubicAt(from.x, s.p1.x, s.p2.x, s.p.x, t), y: from.y })
        for (const t of cubicExtrema(from.y, s.p1.y, s.p2.y, s.p.y))
          add({ x: from.x, y: cubicAt(from.y, s.p1.y, s.p2.y, s.p.y, t) })
      }
      from = s.p
    }
  }
  return x1 <= x2 ? { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } : null
}

/** Il sottotracciato come poligono, per area e contenimento */
function polygon(sp: Subpath): Point[] {
  const pts = [sp.start]
  let from = sp.start
  for (const s of sp.segs) {
    if (s.c === 'C')
      for (let k = 1; k < 8; k++) {
        const t = k / 8
        pts.push({
          x: cubicAt(from.x, s.p1.x, s.p2.x, s.p.x, t),
          y: cubicAt(from.y, s.p1.y, s.p2.y, s.p.y, t)
        })
      }
    pts.push(s.p)
    from = s.p
  }
  return pts
}

function signedArea(pts: Point[]): number {
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]
    const q = pts[(i + 1) % pts.length]
    a += p.x * q.y - q.x * p.y
  }
  return a / 2
}

function inside(p: Point, poly: Point[]): boolean {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c
  }
  return c
}

function reverse(sp: Subpath): Subpath {
  const pts = [sp.start, ...sp.segs.map((s) => s.p)]
  const segs: Seg[] = []
  for (let i = sp.segs.length - 1; i >= 0; i--) {
    const s = sp.segs[i]
    const to = pts[i]
    segs.push(s.c === 'L' ? { c: 'L', p: to } : { c: 'C', p1: s.p2, p2: s.p1, p: to })
  }
  return { start: pts[pts.length - 1], segs, closed: sp.closed }
}

/**
 * Le forme di Stella si riempiono con la regola nonzero: un disegno evenodd (i buchi nello
 * stesso verso del contorno) si gira, ogni sottotracciato nel verso che gli spetta secondo
 * quanti altri lo contengono
 */
function evenOddAsNonZero(paths: Subpath[]): Subpath[] {
  if (paths.length < 2) return paths
  const polys = paths.map(polygon)
  return paths.map((sp, i) => {
    const probe = polys[i][0]
    const depth = polys.filter((q, j) => j !== i && inside(probe, q)).length
    const area = signedArea(polys[i])
    const want = depth % 2 === 0 ? 1 : -1
    return Math.sign(area) === want || area === 0 ? sp : reverse(sp)
  })
}

const fmt = (n: number): string => String(Math.round(n * 1e5) / 1e5)

/** Il tracciato in coordinate 0-1 del riquadro `b` */
function pathIn(paths: Subpath[], b: Bounds): string {
  const sx = b.w ? 1 / b.w : 1
  const sy = b.h ? 1 / b.h : 1
  const p = (q: Point): string => `${fmt((q.x - b.x) * sx)},${fmt((q.y - b.y) * sy)}`
  return paths
    .map(
      (sp) =>
        `M${p(sp.start)}` +
        sp.segs
          .map((s) => (s.c === 'L' ? ` L${p(s.p)}` : ` C${p(s.p1)} ${p(s.p2)} ${p(s.p)}`))
          .join('') +
        (sp.closed ? ' Z' : '')
    )
    .join(' ')
}

// ————————————————————————————————————————————————————————————— stili

const INHERITED = [
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'color',
  'visibility',
  'marker-start',
  'marker-mid',
  'marker-end'
]
const OWN = ['opacity', 'display', 'clip-path', 'mask', 'filter', 'transform']
const PROPS = new Set([...INHERITED, ...OWN])

type Style = Record<string, string>

interface CssRule {
  test: (el: XmlElement) => boolean
  specificity: number
  order: number
  decls: Style
}

function declarations(text: string): Style {
  const out: Style = {}
  for (const part of text.split(';')) {
    const c = part.indexOf(':')
    if (c < 0) continue
    const k = part.slice(0, c).trim().toLowerCase()
    const v = part
      .slice(c + 1)
      .replace(/!important/i, '')
      .trim()
    if (k) out[k] = v
  }
  return out
}

/** Le regole dei fogli di stile interni, solo con selettori semplici (tipo, .classe, #id) */
function cssRules(text: string): CssRule[] {
  const rules: CssRule[] = []
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '')
  const re = /([^{}]+)\{([^}]*)\}/g
  let order = 0
  for (let m = re.exec(clean); m; m = re.exec(clean)) {
    const decls = declarations(m[2])
    for (const sel of m[1].split(',')) {
      const s = sel.trim()
      const parts = /^([a-zA-Z][\w-]*)?((?:[.#][\w-]+)*)$/.exec(s)
      if (!s || !parts) continue
      const tag = parts[1]
      const bits = parts[2].match(/[.#][\w-]+/g) ?? []
      const ids = bits.filter((b) => b[0] === '#').map((b) => b.slice(1))
      const classes = bits.filter((b) => b[0] === '.').map((b) => b.slice(1))
      rules.push({
        test: (el) => {
          if (tag && localName(el.name) !== tag) return false
          if (ids.some((id) => el.attrs.id !== id)) return false
          const own = (el.attrs.class ?? '').split(/\s+/)
          return classes.every((c) => own.includes(c))
        },
        specificity: ids.length * 100 + classes.length * 10 + (tag ? 1 : 0),
        order: order++,
        decls
      })
    }
  }
  return rules.sort((a, b) => a.specificity - b.specificity || a.order - b.order)
}

function ownStyle(el: XmlElement, rules: CssRule[]): Style {
  const s: Style = {}
  for (const [k, v] of Object.entries(el.attrs)) if (PROPS.has(k)) s[k] = v.trim()
  for (const r of rules) if (r.test(el)) Object.assign(s, filterProps(r.decls))
  if (el.attrs.style) Object.assign(s, filterProps(declarations(el.attrs.style)))
  return s
}

const filterProps = (s: Style): Style =>
  Object.fromEntries(Object.entries(s).filter(([k]) => PROPS.has(k)))

const NAMED: Record<string, string> = {
  black: '#000000',
  white: '#FFFFFF',
  red: '#FF0000',
  green: '#008000',
  lime: '#00FF00',
  blue: '#0000FF',
  yellow: '#FFFF00',
  orange: '#FFA500',
  purple: '#800080',
  gray: '#808080',
  grey: '#808080',
  silver: '#C0C0C0',
  maroon: '#800000',
  navy: '#000080',
  teal: '#008080',
  olive: '#808000',
  aqua: '#00FFFF',
  cyan: '#00FFFF',
  fuchsia: '#FF00FF',
  magenta: '#FF00FF',
  brown: '#A52A2A',
  pink: '#FFC0CB',
  gold: '#FFD700',
  transparent: '#00000000'
}

function basicColor(text: string): Rgba | null {
  const t = text.trim().toLowerCase()
  return parseHex(t) ?? parseRgbFunction(t) ?? (NAMED[t] ? parseHex(NAMED[t]) : null)
}

// ————————————————————————————————————————————————————————————— lettura del disegno

interface Paint {
  color: Rgba
}

interface Drawn {
  paths: Subpath[]
  /** Nome dal file (id), se c'è */
  id: string | null
  fill: Rgba | null
  stroke: { color: Rgba; width: number; dash?: 'dashed' | 'dotted'; round: boolean } | null
  opacity: number
  /** Ritaglio, già nelle coordinate del disegno; key distingue ritagli diversi */
  clip: { key: string; paths: Subpath[] } | null
}

class Refused extends Error {
  constructor(readonly reason: SvgRefusal) {
    super(reason)
  }
}

const GEOMETRY = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'])
const SKIPPED = new Set([
  'defs',
  'title',
  'desc',
  'metadata',
  'style',
  'script',
  'symbol',
  'clipPath',
  'mask',
  'linearGradient',
  'radialGradient',
  'pattern',
  'filter',
  'marker'
])

interface Context {
  ids: Map<string, XmlElement>
  rules: CssRule[]
  viewport: { w: number; h: number }
  parseColor: (text: string) => Rgba | null
  warnings: Set<SvgWarning>
  out: Drawn[]
}

function length(v: string | undefined, ref: number, ctx: Context): number {
  if (v === undefined) return 0
  const m = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)\s*(%|px|mm|cm|in|pt|pc)?\s*$/i.exec(v)
  if (!m) return 0
  const n = parseFloat(m[1])
  switch ((m[2] ?? '').toLowerCase()) {
    case '%':
      return (n / 100) * ref
    case 'mm':
      return (n * 96) / 25.4
    case 'cm':
      return (n * 96) / 2.54
    case 'in':
      return n * 96
    case 'pt':
      return (n * 96) / 72
    case 'pc':
      return n * 16
    default:
      void ctx
      return n
  }
}

/** La geometria di un elemento, nelle sue coordinate */
function geometry(el: XmlElement, ctx: Context): Subpath[] {
  const a = el.attrs
  const { w: vw, h: vh } = ctx.viewport
  const diag = Math.sqrt((vw * vw + vh * vh) / 2)
  const L = (k: string, ref: number): number => length(a[k], ref, ctx)
  switch (localName(el.name)) {
    case 'path':
      return parsePathData(a.d ?? '')
    case 'rect': {
      const w = L('width', vw)
      const h = L('height', vh)
      if (!(w > 0 && h > 0)) return []
      let rx = a.rx !== undefined ? L('rx', vw) : NaN
      let ry = a.ry !== undefined ? L('ry', vh) : NaN
      if (isNaN(rx)) rx = isNaN(ry) ? 0 : ry
      if (isNaN(ry)) ry = rx
      return [rectPath(L('x', vw), L('y', vh), w, h, rx, ry)]
    }
    case 'circle': {
      const r = L('r', diag)
      return r > 0 ? [ellipsePath(L('cx', vw), L('cy', vh), r, r)] : []
    }
    case 'ellipse': {
      const rx = L('rx', vw)
      const ry = L('ry', vh)
      return rx > 0 && ry > 0 ? [ellipsePath(L('cx', vw), L('cy', vh), rx, ry)] : []
    }
    case 'line':
      return [
        {
          start: { x: L('x1', vw), y: L('y1', vh) },
          segs: [{ c: 'L', p: { x: L('x2', vw), y: L('y2', vh) } }],
          closed: false
        }
      ]
    case 'polyline':
    case 'polygon': {
      const v = numbers(a.points ?? '')
      if (v.length < 4) return []
      const pts: Point[] = []
      for (let i = 0; i + 1 < v.length; i += 2) pts.push({ x: v[i], y: v[i + 1] })
      return [
        {
          start: pts[0],
          segs: pts.slice(1).map((p) => ({ c: 'L', p })),
          closed: localName(el.name) === 'polygon'
        }
      ]
    }
    default:
      return []
  }
}

const refId = (v: string | undefined): string | null => {
  const m = /url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/.exec(v ?? '')
  return m ? m[1] : null
}

const hrefOf = (el: XmlElement): string | null => {
  const h = el.attrs.href ?? el.attrs['xlink:href']
  return h && h.startsWith('#') ? h.slice(1) : null
}

/** Colore medio delle fermate di una sfumatura (seguendo href) */
function gradientAverage(el: XmlElement, ctx: Context, seen = new Set<string>()): Rgba | null {
  let stops = el.children.filter((c) => localName(c.name) === 'stop')
  const ref = hrefOf(el)
  if (!stops.length && ref && !seen.has(ref)) {
    seen.add(ref)
    const other = ctx.ids.get(ref)
    if (other) return gradientAverage(other, ctx, seen)
  }
  stops = stops.filter(Boolean)
  if (!stops.length) return null
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  for (const s of stops) {
    const st = { ...s.attrs, ...declarations(s.attrs.style ?? '') }
    const c = ctx.parseColor(st['stop-color'] ?? 'black') ?? { r: 0, g: 0, b: 0, a: 1 }
    const o = st['stop-opacity'] !== undefined ? clamp01(parseFloat(st['stop-opacity'])) : 1
    r += c.r
    g += c.g
    b += c.b
    a += c.a * o
  }
  const n = stops.length
  return { r: r / n, g: g / n, b: b / n, a: a / n }
}

const clamp01 = (n: number): number => (isNaN(n) ? 1 : Math.max(0, Math.min(1, n)))

function paint(value: string | undefined, style: Style, ctx: Context): Paint | null {
  const v = (value ?? '').trim()
  if (!v || v === 'none') return null
  const id = refId(v)
  if (id) {
    const el = ctx.ids.get(id)
    const kind = el ? localName(el.name) : ''
    if (kind === 'linearGradient' || kind === 'radialGradient') {
      const avg = gradientAverage(el!, ctx)
      ctx.warnings.add('gradient')
      return avg ? { color: avg } : null
    }
    if (kind === 'pattern') throw new Refused('pattern')
    // riferimento mancante: vale il colore di riserva scritto dopo, se c'è
    const fallback = v.replace(/url\([^)]*\)/, '').trim()
    return fallback ? paint(fallback, style, ctx) : null
  }
  if (v === 'currentColor' || v === 'currentcolor')
    return paint(style.color && style.color !== 'currentColor' ? style.color : 'black', style, ctx)
  const c = ctx.parseColor(v)
  return c ? { color: c } : { color: { r: 0, g: 0, b: 0, a: 1 } }
}

/** La forma che ritaglia, se il ritaglio è semplice: un solo elemento geometrico */
function clipShape(
  el: XmlElement,
  ctx: Context,
  kind: 'clip' | 'mask'
): { el: XmlElement; transform: Matrix } | null {
  if (kind === 'clip' && el.attrs.clipPathUnits === 'objectBoundingBox') throw new Refused('clip')
  if (kind === 'mask' && el.attrs.maskContentUnits === 'objectBoundingBox')
    throw new Refused('mask')
  const kids = el.children.filter(
    (c) => !SKIPPED.has(localName(c.name)) || localName(c.name) === 'use'
  )
  if (kids.length !== 1) throw new Refused(kind)
  let child = kids[0]
  let m = parseTransform(kind === 'clip' ? el.attrs.transform : undefined)
  if (localName(child.name) === 'use') {
    const target = ctx.ids.get(hrefOf(child) ?? '')
    if (!target) throw new Refused(kind)
    m = multiply(multiply(m, parseTransform(child.attrs.transform)), [
      1,
      0,
      0,
      1,
      length(child.attrs.x, 0, ctx),
      length(child.attrs.y, 0, ctx)
    ])
    child = target
  }
  if (!GEOMETRY.has(localName(child.name))) throw new Refused(kind)
  if (kind === 'mask') {
    // una maschera vale come ritaglio solo se la forma è bianca e opaca
    const st = ownStyle(child, ctx.rules)
    const fill = paint(st.fill ?? 'black', st, ctx)
    const op =
      clamp01(parseFloat(st.opacity ?? '1')) * clamp01(parseFloat(st['fill-opacity'] ?? '1'))
    const white = fill && fill.color.r > 250 && fill.color.g > 250 && fill.color.b > 250
    if (!white || fill!.color.a < 0.99 || op < 0.99) throw new Refused('mask')
  }
  return { el: child, transform: multiply(m, parseTransform(child.attrs.transform)) }
}

function walk(
  el: XmlElement,
  ctx: Context,
  m: Matrix,
  inherited: Style,
  opacity: number,
  clips: { key: string; paths: Subpath[] }[],
  depth: number
): void {
  const tag = localName(el.name)
  if (depth > 40) throw new Refused('invalid')
  if (el.name.includes(':') && !el.name.startsWith('svg:')) return
  if (SKIPPED.has(tag)) return
  if (tag === 'text' || tag === 'tspan' || tag === 'textPath') throw new Refused('text')
  if (tag === 'image' || tag === 'foreignObject') throw new Refused('raster')
  if (tag === 'svg' && depth > 0) throw new Refused('nested')
  const own = ownStyle(el, ctx.rules)
  if (own.display === 'none') return
  const style: Style = { ...inherited }
  for (const k of INHERITED) if (own[k] !== undefined && own[k] !== 'inherit') style[k] = own[k]
  if (own.filter && own.filter !== 'none') throw new Refused('filter')
  const local = tag === 'svg' ? m : multiply(m, parseTransform(own.transform ?? el.attrs.transform))
  const op = opacity * clamp01(parseFloat(own.opacity ?? '1'))
  let myClips = clips
  for (const [prop, kind] of [
    ['clip-path', 'clip'],
    ['mask', 'mask']
  ] as const) {
    const id = refId(own[prop])
    if (!id) continue
    const target = ctx.ids.get(id)
    if (!target) continue
    const shape = clipShape(target, ctx, kind)
    if (!shape) continue
    // il ritaglio sta nelle coordinate dell'elemento che lo usa (con la sua trasformazione)
    const paths = transformPaths(geometry(shape.el, ctx), multiply(local, shape.transform))
    myClips = [...myClips, { key: `${id}@${local.map(fmt).join(',')}`, paths }]
  }
  if (tag === 'use') {
    const target = ctx.ids.get(hrefOf(el) ?? '')
    if (!target) return
    const ttag = localName(target.name)
    if (ttag === 'svg' || (ttag === 'symbol' && target.attrs.viewBox)) throw new Refused('nested')
    const moved = multiply(local, [
      1,
      0,
      0,
      1,
      length(el.attrs.x, 0, ctx),
      length(el.attrs.y, 0, ctx)
    ])
    // un simbolo si disegna come un gruppo
    const node = ttag === 'symbol' ? { ...target, name: 'g' } : target
    walk(node, ctx, moved, style, op, myClips, depth + 1)
    return
  }
  if (tag === 'svg' || tag === 'g' || tag === 'a' || tag === 'switch') {
    const kids = el.children.filter((c) => !SKIPPED.has(localName(c.name)))
    // l'opacità di un gruppo con più forme che si toccano non è la stessa cosa sui singoli pezzi
    if (op < 1 && opacity === 1 && kids.length > 1 && tag !== 'svg')
      ctx.warnings.add('groupOpacity')
    for (const c of tag === 'switch' ? kids.slice(0, 1) : kids)
      walk(c, ctx, local, style, op, myClips, depth + 1)
    return
  }
  if (!GEOMETRY.has(tag)) return
  if (style.visibility === 'hidden' || style.visibility === 'collapse') return
  if (['marker-start', 'marker-mid', 'marker-end'].some((k) => refId(style[k])))
    ctx.warnings.add('markers')
  const paths = geometry(el, ctx)
  if (!paths.length || !paths.some((p) => p.segs.length)) return
  const open = tag === 'line'
  const fillPaint = open ? null : paint(style.fill ?? 'black', style, ctx)
  const strokePaint = paint(style.stroke, style, ctx)
  const fillAlpha = clamp01(parseFloat(style['fill-opacity'] ?? '1'))
  const strokeAlpha = clamp01(parseFloat(style['stroke-opacity'] ?? '1'))
  const sw = style['stroke-width'] !== undefined ? length(style['stroke-width'], 0, ctx) : 1
  const fill = fillPaint ? { ...fillPaint.color, a: fillPaint.color.a * fillAlpha } : null
  const stroke =
    strokePaint && sw > 0
      ? {
          color: { ...strokePaint.color, a: strokePaint.color.a * strokeAlpha },
          // lo spessore segue la scala della trasformazione
          width: sw * scaleOf(local),
          dash: dashOf(style['stroke-dasharray'], sw),
          round: style['stroke-linecap'] === 'round' || style['stroke-linejoin'] === 'round'
        }
      : null
  if ((!fill || fill.a === 0) && (!stroke || stroke.color.a === 0)) return
  if (op === 0) return
  let shaped = transformPaths(paths, local)
  if (style['fill-rule'] === 'evenodd' && fill) shaped = evenOddAsNonZero(shaped)
  if (myClips.length > 1) {
    // più ritagli uno dentro l'altro: vale solo se tutti tranne uno non tagliano niente
    const box = pathBounds(shaped)
    myClips = myClips.filter((c) => !box || !covers(c.paths, box))
    if (myClips.length > 1) throw new Refused('clip')
  }
  const box = pathBounds(shaped)
  const clip = myClips[0] && box && !covers(myClips[0].paths, box) ? myClips[0] : null
  ctx.out.push({
    paths: shaped,
    id: el.attrs.id ?? null,
    fill: fill && fill.a > 0 ? fill : null,
    stroke: stroke && stroke.color.a > 0 ? stroke : null,
    opacity: op,
    clip
  })
}

/**
 * I pezzi staccati di una forma: ogni sottotracciato chiuso che non sta dentro un altro (o sta
 * dentro un buco) è un pezzo, con i sottotracciati che fanno da buchi dentro di lui; un
 * sottotracciato aperto (una linea) è un pezzo a sé
 */
function islands(item: Drawn): Drawn[] {
  if (item.paths.length < 2) return [item]
  const closed = item.paths.map((sp) => sp.closed)
  const polys = item.paths.map(polygon)
  const areas = polys.map((q) => Math.abs(signedArea(q)))
  const containers = item.paths.map((_, i) =>
    closed[i]
      ? item.paths
          .map((_, j) => j)
          .filter(
            (j) => j !== i && closed[j] && areas[j] > areas[i] && inside(polys[i][0], polys[j])
          )
      : []
  )
  const depth = containers.map((c) => c.length)
  /** Il pezzo di ogni sottotracciato: se stesso se è un contorno, il contenitore più vicino se è un buco */
  const owner = item.paths.map((_, i) => {
    if (depth[i] % 2 === 0) return i
    const near = containers[i]
      .filter((j) => depth[j] === depth[i] - 1)
      .sort((a, b) => areas[a] - areas[b])[0]
    return near ?? i
  })
  const groups = new Map<number, Subpath[]>()
  item.paths.forEach((sp, i) => groups.set(owner[i], [...(groups.get(owner[i]) ?? []), sp]))
  if (groups.size < 2) return [item]
  return [...groups.values()].map((paths, n) => ({
    ...item,
    paths,
    id: item.id && n > 0 ? `${item.id}-${n + 1}` : item.id
  }))
}

/** Un ritaglio rettangolare (dritto) che contiene tutto il riquadro non taglia niente */
function covers(paths: Subpath[], box: Bounds): boolean {
  if (paths.length !== 1) return false
  const pts = polygon(paths[0])
  const b = pathBounds(paths)
  if (!b) return false
  const rectArea = b.w * b.h
  const isRect = Math.abs(Math.abs(signedArea(pts)) - rectArea) < rectArea * 1e-3
  return (
    isRect &&
    b.x <= box.x + 1e-6 &&
    b.y <= box.y + 1e-6 &&
    b.x + b.w >= box.x + box.w - 1e-6 &&
    b.y + b.h >= box.y + box.h - 1e-6
  )
}

function dashOf(v: string | undefined, width: number): 'dashed' | 'dotted' | undefined {
  if (!v || v === 'none') return undefined
  const d = numbers(v).filter((n) => n >= 0)
  if (!d.length || d.every((n) => n === 0)) return undefined
  return d[0] <= width * 1.01 ? 'dotted' : 'dashed'
}

export interface SvgDrawing {
  /** Misura naturale in pixel CSS e il viewBox che vi si adatta */
  size: { w: number; h: number }
  /** Da coordinate del disegno a pixel della misura naturale */
  toNatural: Matrix
  items: Drawn[]
  warnings: SvgWarning[]
}

/** Il disegno di un file SVG, pronto da piazzare; un rifiuto se non si può scomporre */
export function readSvg(
  text: string,
  parseColor: (text: string) => Rgba | null = basicColor
): SvgDrawing | { refused: SvgRefusal } {
  const root = parseXml(text)
  if (!root) return { refused: 'invalid' }
  const ids = new Map<string, XmlElement>()
  let css = ''
  const index = (el: XmlElement): void => {
    if (el.attrs.id) ids.set(el.attrs.id, el)
    if (localName(el.name) === 'style') css += el.text + '\n'
    el.children.forEach(index)
  }
  index(root)
  const vb = numbers(root.attrs.viewBox ?? '')
  const viewBox = vb.length === 4 && vb[2] > 0 && vb[3] > 0 ? vb : null
  const size = naturalSize(root.attrs.width, root.attrs.height, viewBox)
  if (!size) return { refused: 'invalid' }
  const box = viewBox ?? [0, 0, size.w, size.h]
  const ctx: Context = {
    ids,
    rules: cssRules(css),
    viewport: { w: box[2], h: box[3] },
    parseColor: (t) => parseColor(t) ?? basicColor(t),
    warnings: new Set(),
    out: []
  }
  try {
    walk(root, ctx, IDENTITY, {}, 1, [], 0)
  } catch (e) {
    if (e instanceof Refused) return { refused: e.reason }
    throw e
  }
  if (!ctx.out.length) return { refused: 'empty' }
  // un tracciato fatto di pezzi staccati (molte icone disegnano tutto con un solo <path>) diventa
  // una forma per pezzo, ognuno con i suoi buchi; se così si passa il limite, resta com'è
  const split = ctx.out.flatMap(islands)
  return {
    size,
    toNatural: viewBoxMatrix(box, size, root.attrs.preserveAspectRatio),
    items: split.length <= MAX_SHAPES ? split : ctx.out,
    warnings: [...ctx.warnings]
  }
}

const UNITS: Record<string, number> = {
  '': 1,
  px: 1,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  pt: 96 / 72,
  pc: 16,
  em: 16,
  rem: 16,
  ex: 8
}

/** Come svgNaturalSize del disegno sulla carta: width/height assoluti, altrimenti il viewBox */
function naturalSize(
  width: string | undefined,
  height: string | undefined,
  vb: number[] | null
): { w: number; h: number } | null {
  const len = (v: string | undefined): number | null => {
    const m = /^\s*([+]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z]*)\s*$/i.exec(v ?? '')
    if (!m) return null
    const n = parseFloat(m[1]) * (UNITS[m[2].toLowerCase()] ?? NaN)
    return n > 0 && isFinite(n) ? n : null
  }
  const box = vb ? { w: vb[2], h: vb[3] } : null
  const w = len(width)
  const h = len(height)
  if (w && h) return { w, h }
  if (box && w) return { w, h: (w * box.h) / box.w }
  if (box && h) return { w: (h * box.w) / box.h, h }
  return box
}

function viewBoxMatrix(vb: number[], size: { w: number; h: number }, par?: string): Matrix {
  const [x, y, w, h] = vb
  const p = (par ?? '').trim().split(/\s+/)
  const align = p[0] || 'xMidYMid'
  let sx = size.w / w
  let sy = size.h / h
  if (align !== 'none') {
    const s = p[1] === 'slice' ? Math.max(sx, sy) : Math.min(sx, sy)
    sx = s
    sy = s
  }
  const fx = align.includes('xMin') ? 0 : align.includes('xMax') ? 1 : 0.5
  const fy = align.includes('YMin') ? 0 : align.includes('YMax') ? 1 : 0.5
  const ox = align === 'none' ? 0 : (size.w - w * sx) * fx
  const oy = align === 'none' ? 0 : (size.h - h * sy) * fy
  return [sx, 0, 0, sy, ox - x * sx, oy - y * sy]
}

// ————————————————————————————————————————————————————————————— sulla carta

/** Riquadro dell'immagine nel livello, come lo disegna la carta (render/imageSize.ts fitRect) */
export function fitImageRect(
  box: Bounds,
  size: { w: number; h: number; mmPerUnit: number },
  fit: ImageLayer['fit'],
  align: Anchor = 'center'
): Bounds {
  if (fit === 'stretch') return { x: box.x, y: box.y, w: box.w, h: box.h }
  const s =
    fit === 'original' || fit === 'tile'
      ? size.mmPerUnit
      : fit === 'cover' || fit === 'overflow'
        ? Math.max(box.w / size.w, box.h / size.h)
        : Math.min(box.w / size.w, box.h / size.h)
  const w = size.w * s
  const h = size.h * s
  const fx = align.endsWith('left') ? 0 : align.endsWith('right') ? 1 : 0.5
  const fy = align.startsWith('top') ? 0 : align.startsWith('bottom') ? 1 : 0.5
  return { x: box.x + (box.w - w) * fx, y: box.y + (box.h - h) * fy, w, h }
}

/**
 * Da pixel della misura naturale a mm sulla carta, come li piazza il livello immagine
 * (CardSvg, ImageBody): ritaglio, adattamento, zoom, spostamento, rotazione dell'immagine,
 * ribaltamento e rotazione del livello
 */
export function imageMatrix(l: ImageLayer, natural: { w: number; h: number }): Matrix {
  const crop = cropRect(l.crop)
  const size = {
    w: natural.w * (crop ? crop.w : 1),
    h: natural.h * (crop ? crop.h : 1),
    mmPerUnit: 25.4 / 96
  }
  const angle = l.imageRotation % 360
  const rad = (angle * Math.PI) / 180
  const cos = Math.abs(Math.cos(rad))
  const sin = Math.abs(Math.sin(rad))
  const turned = angle
    ? { ...size, w: size.w * cos + size.h * sin, h: size.w * sin + size.h * cos }
    : size
  const fitted =
    angle && (l.fit === 'cover' || l.fit === 'overflow')
      ? fitImageRect(
          l,
          {
            ...turned,
            mmPerUnit: Math.max((l.w * cos + l.h * sin) / size.w, (l.w * sin + l.h * cos) / size.h)
          },
          'original',
          l.align
        )
      : fitImageRect(l, turned, l.fit, l.align)
  const zoom = l.zoom === 1 || !(l.zoom > 0) ? 1 : l.zoom
  const z = {
    x: fitted.x + (fitted.w - fitted.w * zoom) / 2,
    y: fitted.y + (fitted.h - fitted.h * zoom) / 2,
    w: fitted.w * zoom,
    h: fitted.h * zoom
  }
  const r = { ...z, x: z.x + l.offsetX, y: z.y + l.offsetY }
  const cx = r.x + r.w / 2
  const cy = r.y + r.h / 2
  const k = l.fit !== 'stretch' ? r.w / turned.w : 0
  const iw = k ? size.w * k : r.w
  const ih = k ? size.h * k : r.h
  const rect = angle ? { x: cx - iw / 2, y: cy - ih / 2, w: iw, h: ih } : r
  // la parte ritagliata dell'immagine va nel riquadro
  const ox = crop ? crop.x * natural.w : 0
  const oy = crop ? crop.y * natural.h : 0
  let m: Matrix = [
    rect.w / size.w,
    0,
    0,
    rect.h / size.h,
    rect.x - ox * (rect.w / size.w),
    rect.y - oy * (rect.h / size.h)
  ]
  if (angle) m = multiply(rotation(angle, { x: cx, y: cy }), m)
  if (l.flipH || l.flipV)
    m = multiply(
      [
        l.flipH ? -1 : 1,
        0,
        0,
        l.flipV ? -1 : 1,
        l.flipH ? 2 * l.x + l.w : 0,
        l.flipV ? 2 * l.y + l.h : 0
      ],
      m
    )
  return m
}

function rotation(deg: number, c: Point): Matrix {
  const a = (deg * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return [cos, sin, -sin, cos, c.x - cos * c.x + sin * c.y, c.y - sin * c.x - cos * c.y]
}

/** Le regolazioni dell'immagine (scala di grigi, saturazione, luminosità, contrasto) su un colore */
function adjust(c: Rgba, l: ImageLayer): Rgba {
  let { r, g, b } = c
  const sat = l.grayscale ? 0 : l.saturation
  if (sat !== 1) {
    // come feColorMatrix type="saturate"
    const R = (0.213 + 0.787 * sat) * r + (0.715 - 0.715 * sat) * g + (0.072 - 0.072 * sat) * b
    const G = (0.213 - 0.213 * sat) * r + (0.715 + 0.285 * sat) * g + (0.072 - 0.072 * sat) * b
    const B = (0.213 - 0.213 * sat) * r + (0.715 - 0.715 * sat) * g + (0.072 + 0.928 * sat) * b
    r = R
    g = G
    b = B
  }
  if (l.brightness !== 1 || l.contrast !== 1) {
    const slope = l.brightness * l.contrast
    const intercept = (0.5 - 0.5 * l.contrast) * 255
    r = r * slope + intercept
    g = g * slope + intercept
    b = b * slope + intercept
  }
  return { r, g, b, a: c.a }
}

function safeName(id: string | null): string | null {
  if (!id) return null
  const s = id
    .trim()
    .replace(/[^\p{L}\p{N}_-]+/gu, '_')
    .replace(/^_+|_+$/g, '')
  return s && !/^\d/.test(s) ? s : null
}

/**
 * Il livello immagine come gruppo di forme, al posto suo sulla carta. `text` è il contenuto del
 * file SVG. Il gruppo prende nome, visibilità, opacità, fusione ed effetti del livello
 */
export function explodeImage(l: ImageLayer, text: string, options: ExplodeOptions): ExplodeResult {
  if (/\{[^}]+\}/.test(l.src)) return { ok: false, reason: 'field' }
  if (l.fit === 'tile') return { ok: false, reason: 'tile' }
  if (l.slice) return { ok: false, reason: 'slice' }
  const drawing = readSvg(text, options.parseColor)
  if ('refused' in drawing) return { ok: false, reason: drawing.refused }
  if (drawing.items.length > MAX_SHAPES)
    return { ok: false, reason: 'tooMany', count: drawing.items.length }
  const warnings = new Set(drawing.warnings)
  if (l.stroke) warnings.add('outline')
  if (options.varies) warnings.add('varies')
  const place = multiply(imageMatrix(l, drawing.size), drawing.toNatural)
  const pivot = anchorPoint(l)
  const turn = l.rotation ? rotation(l.rotation, pivot) : IDENTITY
  const scale = scaleOf(place)
  const taken = new Set(options.taken)
  taken.delete(l.name)
  const name = (base: string): string => {
    const stem = base.replace(/_\d+$/, '')
    let n = stem
    for (let i = 2; taken.has(n); i++) n = `${stem}_${i}`
    taken.add(n)
    return n
  }
  const colour = (c: Rgba): string =>
    l.tint
      ? parseHex(l.tint)
        ? toHex({ ...parseHex(l.tint)!, a: c.a })
        : l.tint
      : toHex(adjust(c, l))

  const shape = (paths: Subpath[], extra: RawLayer): RawLayer | null => {
    const b = pathBounds(paths)
    if (!b) return null
    // con il contorno il riquadro è quadrato: lo spessore si misura sulla media dei lati
    const stroked = !!extra.stroke
    const side = Math.max(b.w, b.h)
    let box = stroked
      ? { x: b.x + (b.w - side) / 2, y: b.y + (b.h - side) / 2, w: side, h: side }
      : b
    // una retta orizzontale o verticale non ha spessore: le si dà un riquadro
    if (!box.w || !box.h) {
      const s = Math.max(box.w, box.h, 0.01)
      box = { x: box.x + (box.w - s) / 2, y: box.y + (box.h - s) / 2, w: s, h: s }
    }
    return { type: 'shape', shape: 'path', path: pathIn(paths, box), ...box, rotation: 0, ...extra }
  }

  const raws: RawLayer[] = []
  let count = 0
  let i = 0
  const items = drawing.items
  while (i < items.length) {
    // le forme consecutive con lo stesso ritaglio stanno in un gruppo ritagliato
    const clip = items[i].clip
    let j = i + 1
    while (j < items.length && clip && items[j].clip?.key === clip.key) j++
    const members = clip ? items.slice(i, j) : [items[i]]
    const shapes: RawLayer[] = []
    for (const it of members) {
      const paths = transformPaths(transformPaths(it.paths, place), turn)
      const s = shape(paths, {
        name: name(safeName(it.id) ?? options.shapeName),
        fill: it.fill ? colour(it.fill) : null,
        stroke: it.stroke
          ? {
              color: colour(it.stroke.color),
              width: Math.round(it.stroke.width * scale * 1000) / 1000,
              ...(it.stroke.dash ? { dash: it.stroke.dash } : {}),
              ...(it.stroke.round ? { round: true } : {})
            }
          : null,
        opacity: Math.round(it.opacity * 1000) / 1000
      })
      if (s) {
        shapes.push(s)
        count++
      }
    }
    if (clip && shapes.length) {
      const mask = shape(transformPaths(transformPaths(clip.paths, place), turn), {
        name: name(options.clipName),
        fill: '#000000'
      })
      raws.push(
        mask
          ? {
              type: 'group',
              name: name(options.shapeName),
              clip: true,
              children: [...shapes.reverse(), mask]
            }
          : { type: 'group', name: name(options.shapeName), children: shapes.reverse() }
      )
    } else raws.push(...shapes)
    i = clip ? j : i + 1
  }
  if (!count) return { ok: false, reason: 'empty' }

  // quello che esce dal riquadro dell'immagine non si vedeva: lo ritaglia il riquadro stesso
  const children = raws.reverse()
  const unturned = drawing.items.flatMap((it) => transformPaths(it.paths, place))
  const all = pathBounds(unturned)
  const outside =
    !!all &&
    (all.x < l.x - 1e-3 ||
      all.y < l.y - 1e-3 ||
      all.x + all.w > l.x + l.w + 1e-3 ||
      all.y + all.h > l.y + l.h + 1e-3)
  const clipBox = l.fit !== 'overflow' && (outside || l.radius > 0)
  if (clipBox)
    children.push({
      type: 'shape',
      shape: 'rect',
      name: name(options.clipName),
      x: l.x,
      y: l.y,
      w: l.w,
      h: l.h,
      radius: l.radius,
      rotation: l.rotation,
      anchor: l.anchor,
      fill: '#000000'
    })
  const raw: RawLayer = {
    type: 'group',
    id: l.id,
    name: l.name,
    visible: l.visible,
    locked: l.locked,
    opacity: l.opacity,
    blend: l.blend,
    fade: l.fade,
    shadow: l.shadow,
    innerShadow: l.innerShadow ?? null,
    bevel: l.bevel ?? null,
    constraints: l.constraints,
    ...(l.snap ? { snap: l.snap } : {}),
    clip: clipBox,
    children
  }
  const group = normalizeLayer(raw, 0) as GroupLayer
  return { ok: true, group, shapes: count, warnings: [...warnings] }
}
