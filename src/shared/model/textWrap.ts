import type { Layer, TextLayer } from './template'
import { anchorPoint, flipPoint, polygonVertices, rotateAround, type Point } from './geometry'

// Testo che gira intorno a un livello sovrapposto (LayerBase.textAround), solo nei testi con le
// funzioni avanzate (TextLayer.blocks): lì il testo è HTML, e il livello sopra diventa uno spazio
// che le righe evitano, con un float CSS e il suo shape-outside.

/** Come il testo evita il livello: il suo riquadro, o la sua forma (immagine trasparente, ellisse) */
export type WrapMode = 'box' | 'shape'

/** Margine di base fra il testo e il livello, in mm */
export const WRAP_MARGIN = 2

/** Passo con cui si descrive il contorno, in mm */
export const WRAP_STEP = 0.5

/** Un livello che il testo evita, nello spazio del testo (mm dall'angolo in alto a sinistra) */
export interface WrapObstacle {
  x: number
  y: number
  w: number
  h: number
  margin: number
  /** Lato del testo da cui il livello toglie spazio: il testo passa dall'altro */
  side: 'left' | 'right'
  /**
   * La forma da seguire, se non è il riquadro dritto: un contorno (mm dall'angolo del riquadro,
   * già ruotato), o un'immagine da leggere, con la posizione e la rotazione del livello dentro il
   * riquadro che lo contiene ruotato
   */
  shape?: 'ellipse' | { outline: [number, number][] } | { image: Layer; frame?: ImageFrame }
}

/** Un'immagine ruotata dentro il riquadro che la contiene: dove sta da dritta e dove gira (mm) */
export interface ImageFrame {
  x: number
  y: number
  ax: number
  ay: number
  rotation: number
}

/** Il contorno del livello come lo si vede, ruotato, in mm sulla carta */
function layerOutline(l: Layer, follow: boolean): Point[] {
  let pts: Point[]
  if (follow && l.type === 'shape' && (l.shape === 'polygon' || l.shape === 'star'))
    pts = polygonVertices(l)
  else if (follow && l.type === 'shape' && l.shape === 'ellipse') {
    pts = []
    for (let i = 0; i < 64; i++) {
      const a = (i * 2 * Math.PI) / 64
      pts.push({ x: l.x + (l.w / 2) * (1 + Math.cos(a)), y: l.y + (l.h / 2) * (1 + Math.sin(a)) })
    }
  } else
    pts = [
      { x: l.x, y: l.y },
      { x: l.x + l.w, y: l.y },
      { x: l.x + l.w, y: l.y + l.h },
      { x: l.x, y: l.y + l.h }
    ]
  // un poligono o una stella specchiati: i vertici si riflettono intorno al centro
  pts = pts.map((p) => flipPoint(l, p))
  if (!l.rotation) return pts
  const c = anchorPoint(l)
  return pts.map((p) => rotateAround(p, c, l.rotation))
}

/** Dove il contorno è pieno fra y0 e y1: la x più a sinistra e più a destra, o null */
export function outlineExtent(
  poly: [number, number][],
  y0: number,
  y1: number
): [number, number] | null {
  let min = Infinity
  let max = -Infinity
  const take = (x: number): void => {
    if (x < min) min = x
    if (x > max) max = x
  }
  const n = poly.length
  for (let i = 0; i < n; i++) {
    const [ax, ay] = poly[i]
    const [bx, by] = poly[(i + 1) % n]
    if (ay >= y0 && ay <= y1) take(ax)
    for (const y of [y0, y1])
      if ((ay - y) * (by - y) < 0) take(ax + ((y - ay) / (by - ay)) * (bx - ax))
  }
  return min <= max ? [min, max] : null
}

/** Spazio del testo di un livello: il riquadro senza i margini interni, in mm */
export function textArea(t: TextLayer): { x: number; y: number; w: number; h: number } {
  const [top, right, bottom, left] = t.paddingSides ?? [t.padding, t.padding, t.padding, t.padding]
  return {
    x: t.x + left,
    y: t.y + top,
    w: Math.max(1, t.w - left - right),
    h: Math.max(1, t.h - top - bottom)
  }
}

/**
 * I livelli che il testo `text` deve evitare: quelli dello stesso elenco sopra di lui (prima
 * nell'elenco), visibili, con «Il testo gira intorno» e che toccano lo spazio del testo.
 */
export function wrapObstacles(layers: Layer[], text: TextLayer): WrapObstacle[] {
  const at = layers.indexOf(text)
  if (at <= 0 || !text.blocks) return []
  const area = textArea(text)
  const out: WrapObstacle[] = []
  for (const l of layers.slice(0, at)) {
    if (!l.textAround || !l.visible || l.type === 'value' || l.type === 'snap') continue
    // un'immagine vuota non si vede e non toglie spazio
    if (l.type === 'image' && !l.component && !l.src.trim()) continue
    const margin = l.textAroundMargin ?? WRAP_MARGIN
    const follow = l.textAround === 'shape'
    const pts = layerOutline(l, follow)
    const bx = Math.min(...pts.map((p) => p.x))
    const by = Math.min(...pts.map((p) => p.y))
    const w = Math.max(...pts.map((p) => p.x)) - bx
    const h = Math.max(...pts.map((p) => p.y)) - by
    const x = bx - area.x
    const y = by - area.y
    if (x - margin >= area.w || y - margin >= area.h) continue
    if (x + w + margin <= 0 || y + h + margin <= 0) continue
    const outline = pts.map((p): [number, number] => [p.x - bx, p.y - by])
    let shape: WrapObstacle['shape']
    if (follow && l.type === 'image') {
      const a = anchorPoint(l)
      shape = l.rotation
        ? {
            image: l,
            frame: { x: l.x - bx, y: l.y - by, ax: a.x - bx, ay: a.y - by, rotation: l.rotation }
          }
        : { image: l }
    } else if (
      (follow && l.type === 'shape' && ['ellipse', 'polygon', 'star'].includes(l.shape)) ||
      l.rotation
    )
      shape = { outline }
    out.push({
      x,
      y,
      w,
      h,
      margin,
      side: x + w / 2 >= area.w / 2 ? 'right' : 'left',
      ...(shape ? { shape } : {})
    })
  }
  return out
}

/**
 * Per una riga del contorno (da y0 a y1), quanto spazio toglie il livello dal suo lato: dal bordo
 * destro dello spazio del testo per `right`, dal bordo sinistro per `left`. `extent` dà, per ogni
 * riga della forma, dove comincia e finisce la parte piena (mm dal bordo sinistro del livello), o
 * null se la riga è vuota; senza, il riquadro intero.
 */
export function obstacleDepths(
  o: WrapObstacle,
  width: number,
  extent?: (y0: number, y1: number) => [number, number] | null
): { y0: number; y1: number; depth: number }[] {
  const out: { y0: number; y1: number; depth: number }[] = []
  const outline =
    o.shape && typeof o.shape === 'object' && 'outline' in o.shape ? o.shape.outline : null
  const shape =
    extent ??
    (outline
      ? (y0: number, y1: number): [number, number] | null => outlineExtent(outline, y0, y1)
      : o.shape === 'ellipse'
        ? (y0: number, y1: number): [number, number] | null => {
            // la riga più larga dell'ellisse fra y0 e y1
            const ry = o.h / 2
            const rx = o.w / 2
            const mid = Math.min(Math.max(ry, y0), y1)
            const t = (mid - ry) / ry
            if (Math.abs(t) > 1) return null
            const half = rx * Math.sqrt(1 - t * t)
            return [rx - half, rx + half]
          }
        : undefined)
  for (let y = -o.margin; y < o.h + o.margin; y += WRAP_STEP) {
    const y0 = y
    const y1 = Math.min(y + WRAP_STEP, o.h + o.margin)
    // il margine vale anche sopra e sotto: la riga guarda la forma un margine più in là
    const ext = shape
      ? shape(Math.max(0, y0 - o.margin), Math.min(o.h, y1 + o.margin))
      : ([0, o.w] as [number, number])
    if (!ext) continue
    const depth = o.side === 'right' ? width - (o.x + ext[0] - o.margin) : o.x + ext[1] + o.margin
    if (depth <= 0) continue
    out.push({ y0: o.y + y0, y1: o.y + y1, depth: Math.min(width, depth) })
  }
  return out
}

/** Un pezzo di spazio libero da un lato: comincia `spacer` mm sotto la fine del pezzo prima */
export interface WrapPiece {
  spacer: number
  width: number
  height: number
  /** Contorno per shape-outside, in mm dentro il pezzo */
  polygon: [number, number][]
}

/**
 * I float che tengono libero lo spazio di un lato, dall'alto in basso: un float vuoto alto
 * `spacer` e sotto quello del livello, largo quanto il punto più profondo, con il contorno della
 * forma. Così riquadri e tabelle si stringono solo accanto al livello, non sopra.
 */
export function wrapPieces(
  rows: { y0: number; y1: number; depth: number }[],
  side: 'left' | 'right'
): WrapPiece[] {
  const valid = rows.filter((r) => r.y1 > 0 && r.depth > 0)
  if (!valid.length) return []
  const height = Math.max(...valid.map((r) => r.y1))
  const steps = Math.ceil(height / WRAP_STEP)
  const depth = new Array<number>(steps).fill(0)
  for (const r of valid) {
    const a = Math.max(0, Math.floor(Math.max(0, r.y0) / WRAP_STEP))
    const b = Math.min(steps, Math.ceil(r.y1 / WRAP_STEP))
    for (let i = a; i < b; i++) depth[i] = Math.max(depth[i], r.depth)
  }
  const pieces: WrapPiece[] = []
  let end = 0
  let i = 0
  while (i < steps) {
    if (!depth[i]) {
      i++
      continue
    }
    let j = i
    while (j + 1 < steps && depth[j + 1] > 0) j++
    const top = i * WRAP_STEP
    const bottom = (j + 1) * WRAP_STEP
    const width = Math.max(...depth.slice(i, j + 1))
    const edge = (d: number): number => (side === 'right' ? width - d : d)
    const base = side === 'right' ? width : 0
    const polygon: [number, number][] = [[base, 0]]
    let k = i
    while (k <= j) {
      let m = k
      while (m + 1 <= j && depth[m + 1] === depth[k]) m++
      polygon.push([edge(depth[k]), (k - i) * WRAP_STEP], [edge(depth[k]), (m + 1 - i) * WRAP_STEP])
      k = m + 1
    }
    polygon.push([base, bottom - top])
    pieces.push({ spacer: top - end, width, height: bottom - top, polygon })
    end = bottom
    i = j + 1
  }
  return pieces
}
