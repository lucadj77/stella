import { describe, expect, it } from 'vitest'
import { normalizeLayer } from '../normalize'
import { findLayer } from '../edit'
import { flipSelection, rotateSelection, selectionBounds, transformSelection } from '../selection'
import type { Layer, ShapeLayer, Template } from '../template'

const shape = (name: string, props: Record<string, unknown>): ShapeLayer =>
  normalizeLayer({ type: 'shape', name, ...props }, 0) as ShapeLayer

const card = (front: Layer[]): Template => ({ front, back: [] }) as unknown as Template

const at = (t: Template, id: string): Layer => findLayer(t.front, id)!

describe('più livelli come un gruppo', () => {
  const a = shape('a', { x: 10, y: 10, w: 10, h: 10 })
  const b = shape('b', { x: 30, y: 20, w: 20, h: 10 })
  const t = card([a, b])
  const ids = [a.id, b.id]

  it("l'ingombro contiene tutti i livelli scelti", () => {
    expect(selectionBounds(t, 'front', ids)).toEqual({ x: 10, y: 10, w: 40, h: 20 })
  })

  it('spostare il riquadro sposta tutti, senza cambiare le misure', () => {
    const next = transformSelection(
      t,
      'front',
      ids,
      { x: 10, y: 10, w: 40, h: 20 },
      {
        x: 15,
        y: 5,
        w: 40,
        h: 20
      }
    )
    expect(at(next, a.id)).toMatchObject({ x: 15, y: 5, w: 10, h: 10 })
    expect(at(next, b.id)).toMatchObject({ x: 35, y: 15, w: 20, h: 10 })
  })

  it('ridimensionare il riquadro ridimensiona tutti in proporzione', () => {
    const from = { x: 10, y: 10, w: 40, h: 20 }
    const next = transformSelection(t, 'front', ids, from, { x: 10, y: 10, w: 80, h: 20 })
    expect(at(next, a.id)).toMatchObject({ x: 10, y: 10, w: 20, h: 10 })
    expect(at(next, b.id)).toMatchObject({ x: 50, y: 20, w: 40, h: 10 })
    expect(selectionBounds(next, 'front', ids)).toEqual({ x: 10, y: 10, w: 80, h: 20 })
  })

  it('ruotare gira tutti intorno al centro della selezione', () => {
    const next = rotateSelection(t, 'front', ids, 180)
    // il centro della selezione è (30, 20): a va dall'altra parte
    const ra = at(next, a.id)
    expect(ra.rotation).toBe(180)
    expect(ra.x + ra.w / 2).toBeCloseTo(45)
    expect(ra.y + ra.h / 2).toBeCloseTo(25)
    // un giro completo torna al punto di partenza
    const back = rotateSelection(next, 'front', ids, 180)
    expect(at(back, a.id)).toMatchObject({ x: 10, y: 10, rotation: 0 })
  })

  it('specchiare scambia le posizioni e rifletti ogni livello', () => {
    const next = flipSelection(t, 'front', ids, 'h')
    expect(at(next, a.id)).toMatchObject({ x: 40, y: 10, flipH: true })
    expect(at(next, b.id)).toMatchObject({ x: 10, y: 20, flipH: true })
    const twice = flipSelection(next, 'front', ids, 'h')
    expect(at(twice, a.id)).toMatchObject({ x: 10, y: 10, flipH: false })
  })

  it('i livelli non scelti restano dove sono', () => {
    const c = shape('c', { x: 0, y: 0, w: 5, h: 5 })
    const t3 = card([a, b, c])
    const next = rotateSelection(t3, 'front', ids, 90)
    expect(at(next, c.id)).toBe(c)
  })
})
