import { describe, expect, it } from 'vitest'
import { obstacleDepths, wrapObstacles, wrapPieces } from '../model/textWrap'
import type { Layer, TextLayer } from '../model/template'

const text = {
  type: 'text',
  name: 'text',
  blocks: true,
  visible: true,
  x: 10,
  y: 10,
  w: 100,
  h: 100,
  padding: 0
} as unknown as TextLayer
const layer = (o: Record<string, unknown>): Layer =>
  ({ type: 'shape', shape: 'rect', name: 'x', visible: true, ...o }) as unknown as Layer

describe('wrapObstacles', () => {
  it('only layers above the text, with text around, that touch its box', () => {
    const right = layer({ x: 80, y: 30, w: 30, h: 20, textAround: 'box' })
    const none = layer({ x: 20, y: 30, w: 30, h: 20 })
    const outside = layer({ x: 200, y: 30, w: 30, h: 20, textAround: 'box' })
    const below = layer({ x: 20, y: 30, w: 30, h: 20, textAround: 'box' })
    const out = wrapObstacles([right, none, outside, text, below], text)
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ x: 70, y: 20, w: 30, h: 20, side: 'right', margin: 2 })
  })
  it('an empty image takes no room', () => {
    const img = layer({ type: 'image', src: '', x: 20, y: 30, w: 30, h: 20, textAround: 'shape' })
    expect(wrapObstacles([img, text], text)).toEqual([])
  })
})

describe('wrapPieces', () => {
  it('a box on the right leaves a piece below a spacer, as deep as the box plus the margin', () => {
    const o = { x: 70, y: 20, w: 30, h: 20, margin: 2, side: 'right' as const }
    const [p] = wrapPieces(obstacleDepths(o, 100), 'right')
    expect(p.spacer).toBeCloseTo(18)
    expect(p.height).toBeCloseTo(24)
    expect(p.width).toBeCloseTo(32)
  })
  it('an ellipse is narrower at the top than in the middle', () => {
    const o = {
      x: 0,
      y: 0,
      w: 40,
      h: 40,
      margin: 0,
      side: 'left' as const,
      shape: 'ellipse' as const
    }
    const rows = obstacleDepths(o, 100)
    expect(rows[0].depth).toBeLessThan(rows[40].depth)
  })
})

describe('shapes and rotation', () => {
  it('a square turned 45° becomes a diamond: narrow at the top, wide in the middle', () => {
    const sq = layer({
      x: 20,
      y: 30,
      w: 20,
      h: 20,
      rotation: 45,
      anchor: 'middle',
      textAround: 'box'
    })
    const [o] = wrapObstacles([sq, text], text)
    expect(o.w).toBeCloseTo(20 * Math.SQRT2)
    expect(o.y).toBeCloseTo(20 + 10 - 10 * Math.SQRT2)
    const rows = obstacleDepths({ ...o, margin: 0 }, 100)
    const mid = rows[Math.floor(rows.length / 2)]
    expect(rows[0].depth).toBeLessThan(mid.depth - 10)
  })
  it('a triangle follows its sides', () => {
    const tri = layer({
      shape: 'polygon',
      sides: 3,
      x: 80,
      y: 10,
      w: 30,
      h: 30,
      anchor: 'middle',
      rotation: 0,
      textAround: 'shape'
    })
    const [o] = wrapObstacles([tri, text], text)
    expect(o.side).toBe('right')
    const rows = obstacleDepths({ ...o, margin: 0 }, 100)
    expect(rows[0].depth).toBeLessThan(rows[rows.length - 1].depth - 10)
  })
})
