import { findLayer, transformInto, translateLayer, updateLayers, type Bounds } from './edit'
import { anchorPoint, normalizeAngle, rotateAround, worldBounds, type Point } from './geometry'
import type { Layer, Side, Template } from './template'

// Più livelli scelti che si spostano, si ridimensionano, si ruotano e si specchiano insieme, come
// se fossero in un gruppo: la scheda «Livello» del pannello delle proprietà. Ogni livello tiene
// le sue proprietà; cambiano posizione, misura, rotazione e riflessione. I livelli scelti stanno
// nello stesso contenitore (la carta o un gruppo), come quando si scelgono sulla tela.

/** Il centro del livello come si vede, con la sua rotazione */
function visualCenter(l: Layer): Point {
  return rotateAround({ x: l.x + l.w / 2, y: l.y + l.h / 2 }, anchorPoint(l), l.rotation)
}

/** Il livello con misura e rotazione date, spostato perché il suo centro visibile stia in `c` */
function placeAt(l: Layer, c: Point, w: number, h: number, rotation: number): Layer {
  const sized = { ...l, w, h, rotation } as Layer
  // il punto di ancoraggio sta sempre allo stesso posto nel riquadro: si calcola su x = y = 0
  const a = anchorPoint({ ...sized, x: 0, y: 0 })
  const mid = rotateAround({ x: w / 2, y: h / 2 }, a, rotation)
  const x = c.x - mid.x
  const y = c.y - mid.y
  // i figli dei gruppi e il contenuto delle griglie seguono il riquadro
  return { ...transformInto(l, { x, y, w, h }), rotation } as Layer
}

const round = (n: number): number => Math.round(n * 1000) / 1000

function tidy(l: Layer): Layer {
  return { ...l, x: round(l.x), y: round(l.y), w: round(l.w), h: round(l.h) }
}

/** Ingombro dei livelli scelti, con le loro rotazioni */
export function selectionBounds(t: Template, side: Side, ids: string[]): Bounds | null {
  const layers = ids.flatMap((id) => findLayer(t[side], id) ?? [])
  if (!layers.length) return null
  const boxes = layers.map((l) => worldBounds(l))
  const x = Math.min(...boxes.map((b) => b.x))
  const y = Math.min(...boxes.map((b) => b.y))
  const x2 = Math.max(...boxes.map((b) => b.x + b.w))
  const y2 = Math.max(...boxes.map((b) => b.y + b.h))
  return { x, y, w: x2 - x, h: y2 - y }
}

/** Porta i livelli scelti dall'ingombro `from` a `to`, in proporzione, come i figli di un gruppo */
export function transformSelection(
  t: Template,
  side: Side,
  ids: string[],
  from: Bounds,
  to: Bounds
): Template {
  const sx = from.w ? to.w / from.w : 1
  const sy = from.h ? to.h / from.h : 1
  // solo uno spostamento: i livelli restano come sono, anche i gruppi che dispongono i figli
  if (Math.abs(sx - 1) < 1e-9 && Math.abs(sy - 1) < 1e-9) {
    const dx = to.x - from.x
    const dy = to.y - from.y
    return updateLayers(t, side, (l) => (ids.includes(l.id) ? translateLayer(l, dx, dy) : l))
  }
  return updateLayers(t, side, (l) => {
    if (!ids.includes(l.id)) return l
    const c = visualCenter(l)
    const at = { x: to.x + (c.x - from.x) * sx, y: to.y + (c.y - from.y) * sy }
    return tidy(placeAt(l, at, Math.max(0.5, l.w * sx), Math.max(0.5, l.h * sy), l.rotation))
  })
}

/** Ruota i livelli scelti di `delta` gradi intorno al centro del loro ingombro */
export function rotateSelection(t: Template, side: Side, ids: string[], delta: number): Template {
  const box = selectionBounds(t, side, ids)
  if (!box || !delta) return t
  const pivot = { x: box.x + box.w / 2, y: box.y + box.h / 2 }
  return updateLayers(t, side, (l) => {
    if (!ids.includes(l.id)) return l
    const at = rotateAround(visualCenter(l), pivot, delta)
    return tidy(placeAt(l, at, l.w, l.h, normalizeAngle(l.rotation + delta)))
  })
}

/**
 * Specchia i livelli scelti intorno al centro del loro ingombro: ognuno va al posto riflesso,
 * si specchia a sua volta e ruota al contrario
 */
export function flipSelection(t: Template, side: Side, ids: string[], axis: 'h' | 'v'): Template {
  const box = selectionBounds(t, side, ids)
  if (!box) return t
  const cx = box.x + box.w / 2
  const cy = box.y + box.h / 2
  return updateLayers(t, side, (l) => {
    if (!ids.includes(l.id)) return l
    const c = visualCenter(l)
    const at = axis === 'h' ? { x: 2 * cx - c.x, y: c.y } : { x: c.x, y: 2 * cy - c.y }
    const moved = placeAt(l, at, l.w, l.h, normalizeAngle(-l.rotation))
    return tidy(
      (axis === 'h' ? { ...moved, flipH: !l.flipH } : { ...moved, flipV: !l.flipV }) as Layer
    )
  })
}
