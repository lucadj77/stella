import { describe, expect, it } from 'vitest'
import { gridPath, hexHeight, newSnapGrid, snapToGrid } from '../tableGrid'
import { parseTableSchema, schemaSource } from '../tableSchema'

describe('snap grid', () => {
  const sq = { ...newSnapGrid(), w: 20, h: 10 }
  it('squares: centre, corners, both', () => {
    expect(snapToGrid(sq, { x: 27, y: 3 })).toEqual({ x: 30, y: 5 })
    expect(snapToGrid({ ...sq, snap: 'lines' }, { x: 27, y: 3 })).toEqual({ x: 20, y: 0 })
    expect(snapToGrid({ ...sq, snap: 'both' }, { x: 21, y: 1 })).toEqual({ x: 20, y: 0 })
    expect(snapToGrid({ ...sq, ox: 5, oy: 5 }, { x: 6, y: 6 })).toEqual({ x: 15, y: 10 })
  })
  it('hexagons: odd rows shifted by half a cell', () => {
    const hx = { ...newSnapGrid(), hex: true, w: 20, h: hexHeight(20) }
    expect(snapToGrid(hx, { x: 11, y: 12 })).toEqual({ x: 10, y: hx.h / 2 })
    const row1 = snapToGrid(hx, { x: 21, y: hx.h * 0.75 + hx.h / 2 })
    expect(row1.x).toBe(20)
    const flat = snapToGrid({ ...hx, flat: true }, { x: 12, y: 11 })
    expect(flat).toEqual({ x: hx.h / 2, y: 10 })
  })
  it('draws lines inside the box', () => {
    expect(gridPath(sq, { x: 0, y: 0, w: 40, h: 10 })).toBe(
      'M0 0V10M20 0V10M40 0V10M0 0H40M0 10H40'
    )
    expect(gridPath({ ...sq, hex: true }, { x: 0, y: 0, w: 40, h: 40 })).toContain('Z')
  })
  it('schema line round trip', () => {
    const lines = [
      'area player "P"',
      'snapgrid 25 hex flat offset=2,3 snap=both hide color=#ff0000'
    ]
    const s = parseTableSchema(lines, [0, lines[0].length + 1])
    expect(s.bad).toEqual([])
    const g = s.areas[0].snapGrid!
    expect(g).toMatchObject({
      w: 25,
      h: hexHeight(25),
      hex: true,
      flat: true,
      ox: 2,
      oy: 3,
      snap: 'both',
      show: false
    })
    expect(schemaSource(s)).toContain(
      'snapgrid 25 hex flat offset=2,3 snap=both hide color=#ff0000'
    )
    expect(parseTableSchema(['snapgrid 20x10'], [0]).areas[0].snapGrid).toMatchObject({
      w: 20,
      h: 10
    })
    expect(parseTableSchema(['snapgrid big'], [0]).bad.length).toBe(1)
  })
  it('area size and grow', () => {
    const s = parseTableSchema(['area common "T" size=200x120 grow'], [0])
    expect(s.bad).toEqual([])
    expect(s.areas[0]).toMatchObject({ grow: true, size: { w: 200, h: 120 } })
    expect(schemaSource(s)).toContain('area common "T" size=200x120 grow')
    expect(parseTableSchema(['area common size=big'], [0]).bad.length).toBe(1)
  })
})
