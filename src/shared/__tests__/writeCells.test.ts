import { describe, expect, it } from 'vitest'
import { normalizeLayer } from '../model/normalize'
import { applyWrites, writeCells } from '../model/writeCells'
import type { GridLayer, Layer, ShapeLayer, TextLayer } from '../model/template'

const grid = (extra: Partial<GridLayer>): GridLayer =>
  ({
    ...(normalizeLayer(
      {
        type: 'grid',
        name: 'g',
        x: 10,
        y: 20,
        w: 40,
        h: 20
      } as never,
      0
    ) as GridLayer),
    rows: 2,
    columns: 2,
    gap: 0,
    ...extra
  }) as GridLayer

describe('writeCells', () => {
  it('gives no cells for a grid that is not writable', () => {
    expect(writeCells([grid({})])).toEqual([])
  })
  it('gives every cell of a writable grid, in card millimetres', () => {
    const cells = writeCells([grid({ writable: true })])
    expect(cells).toHaveLength(4)
    expect(cells.every((c) => c.x > 10 && c.x < 50 && c.y > 20 && c.y < 40)).toBe(true)
  })
  it('follows the cell looks of the rules: only writable cells, never hidden ones', () => {
    const base = { fill: null, stroke: null, radius: 0, hidden: false }
    const cells = writeCells([
      grid({
        looks: [
          { ...base, writable: true },
          base,
          { ...base, hidden: true, writable: true },
          { ...base, writable: true }
        ]
      })
    ])
    expect(cells.map((c) => c.key.split(':')[1])).toEqual(['0', '3'])
  })
  it('keys cells by layer name, the same on every load, and keeps the old id key', () => {
    const a = writeCells([grid({ writable: true })])
    const b = writeCells([grid({ writable: true })])
    expect(a.map((c) => c.key)).toEqual(['g:0', 'g:1', 'g:2', 'g:3'])
    expect(b.map((c) => c.key)).toEqual(a.map((c) => c.key))
    expect(a[0].legacy).toBe(`${a[0].legacy.split(':')[0]}:0`)
    expect(a[0].legacy).not.toBe(b[0].legacy)
  })
  it('gives one cell for a writable shape or text, centred on the layer', () => {
    const shape = normalizeLayer(
      { type: 'shape', name: 's', x: 10, y: 20, w: 30, h: 10, writable: true } as never,
      0
    ) as ShapeLayer
    const text = normalizeLayer(
      {
        type: 'text',
        name: 'Nome',
        text: 'Anna',
        x: 0,
        y: 0,
        w: 20,
        h: 8,
        writable: true
      } as never,
      1
    ) as TextLayer
    const cells = writeCells([shape, text, { ...shape, name: 'off', writable: undefined }])
    expect(cells.map((c) => c.key)).toEqual(['s:0', 'Nome:0'])
    expect(cells[0]).toMatchObject({ x: 25, y: 25, w: 30, h: 10, angle: 0 })
    expect(cells[0].replace).toBeUndefined()
    expect(cells[1]).toMatchObject({ x: 10, y: 4, replace: true, base: 'Anna' })
  })
  it('puts what is written in place of a writable text, also inside groups', () => {
    const text = normalizeLayer(
      { type: 'text', name: 'Nome', text: 'Anna', writable: true } as never,
      0
    ) as TextLayer
    const group = normalizeLayer({ type: 'group', name: 'gr', children: [text] } as never, 1)
    const layers: Layer[] = [group as Layer]
    const out = applyWrites(layers, { 'Nome:0': 'Bruno' })
    expect(((out[0] as { children: Layer[] }).children[0] as TextLayer).text).toBe('Bruno')
    expect(applyWrites(layers, { 'Nome:0': '' })).toBe(layers)
    expect(applyWrites(layers, { 'altro:0': 'x' })).toBe(layers)
    const fixed = [{ ...text, writable: undefined }]
    expect(applyWrites(fixed, { 'Nome:0': 'Bruno' })).toBe(fixed)
  })
})
