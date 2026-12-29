import { describe, expect, it } from 'vitest'
import { normalizeLayer } from '../model/normalize'
import { writeCells } from '../model/writeCells'
import type { GridLayer } from '../model/template'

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
})
