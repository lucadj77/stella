import { describe, expect, it } from 'vitest'
import { normalizeLayer, denormalizeLayer } from '../normalize'
import { flipPoint, flipTransform, fromContent, hitTest, toContent, toFrame } from '../geometry'
import { layerSegments, movePathPoint, pathPoint, withSegments } from '../pathEdit'
import type { GroupLayer, ShapeLayer } from '../template'

const shape = (props: Record<string, unknown>): ShapeLayer =>
  normalizeLayer({ type: 'shape', name: 's', ...props }, 0) as ShapeLayer

describe('riflessione dei livelli', () => {
  it('di base non specchia e non si salva', () => {
    const l = shape({ x: 0, y: 0, w: 10, h: 10 })
    expect(l.flipH).toBe(false)
    expect(l.flipV).toBe(false)
    expect(denormalizeLayer(l)).not.toHaveProperty('flipH')
    expect(denormalizeLayer({ ...l, flipH: true })).toHaveProperty('flipH', true)
    expect(flipTransform(l)).toBeUndefined()
  })

  it('specchia intorno al centro del riquadro', () => {
    const l = { x: 10, y: 20, w: 30, h: 10, flipH: true, flipV: false }
    expect(flipPoint(l, { x: 12, y: 22 })).toEqual({ x: 38, y: 22 })
    expect(flipPoint({ ...l, flipV: true }, { x: 12, y: 22 })).toEqual({ x: 38, y: 28 })
    expect(flipTransform(l)).toBe('translate(50 0) scale(-1 1)')
  })

  it('toContent e fromContent sono inversi, anche con la rotazione', () => {
    const l = shape({ x: 5, y: 5, w: 20, h: 10, rotation: 30, flipH: true, flipV: true })
    const p = { x: 9, y: 7 }
    const q = toContent(l, fromContent(l, p))
    expect(q.x).toBeCloseTo(p.x)
    expect(q.y).toBeCloseTo(p.y)
  })

  it('i figli di un gruppo specchiato si prendono dove sono disegnati', () => {
    const g = normalizeLayer(
      {
        type: 'group',
        name: 'g',
        flipH: true,
        children: [
          { type: 'shape', name: 'a', x: 0, y: 0, w: 5, h: 5 },
          { type: 'shape', name: 'b', x: 15, y: 0, w: 5, h: 5 }
        ]
      },
      0
    ) as GroupLayer
    // il figlio a sinistra si vede a destra
    const at = toFrame({ x: 17, y: 2 }, [g])
    expect(hitTest(g.children[0], at)).toBe(true)
    expect(hitTest(g.children[1], at)).toBe(false)
  })

  it('spostare un punto di una forma specchiata lascia gli altri dove sono', () => {
    const l = shape({
      shape: 'path',
      path: 'M0 0L1 0L1 1L0 1Z',
      x: 0,
      y: 0,
      w: 10,
      h: 10,
      flipH: true
    })
    const segs = layerSegments(l)
    const fixed = fromContent(l, pathPoint(segs, 0)!)
    // il secondo punto va più a destra nel contenuto: il riquadro si allarga
    const next = withSegments(l, movePathPoint(segs, 1, 0, { x: 20, y: 0 }))
    const after = fromContent(next, pathPoint(layerSegments(next), 0)!)
    expect(after.x).toBeCloseTo(fixed.x)
    expect(after.y).toBeCloseTo(fixed.y)
  })
})
