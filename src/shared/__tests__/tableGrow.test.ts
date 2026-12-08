import { describe, expect, it } from 'vitest'
import { applyAction, type TableAction, type TablePiece, type TableState } from '../table'

const piece = (id: string, x: number, y: number, w = 10, h = 10): TablePiece => ({
  id,
  kind: 'card',
  cards: [{ set: 'S', row: 1 }],
  x,
  y,
  w,
  h,
  rotate: 0,
  faceUp: true
})
const head = { n: 1, at: '', by: '' }
const base = (): TableState => ({
  pieces: [piece('a', 50, 25), piece('b', 50, 100), piece('c', 180, 100)],
  nextId: 1,
  areas: [
    { x: 0, y: 0, w: 100, h: 50, row: 0, grow: true, dx: 0, dy: 0 },
    { x: 0, y: 80, w: 100, h: 50, row: 1, grow: true, dx: 0, dy: 0 },
    { x: 130, y: 80, w: 100, h: 50, row: 1, grow: true, dx: 0, dy: 0 }
  ]
})
const move = (id: string, x: number, y: number): TableAction =>
  ({ ...head, type: 'move', id, x, y }) as TableAction

describe('growing areas', () => {
  it('a piece on the bottom edge grows the area and pushes the row below', () => {
    const s = applyAction(base(), move('a', 50, 60))
    expect(s.areas![0].h).toBe(69)
    expect(s.areas![1]).toMatchObject({ y: 99, dy: 19 })
    expect(s.pieces.find((p) => p.id === 'b')!.y).toBe(119)
    expect(s.pieces.find((p) => p.id === 'c')!.y).toBe(119)
  })
  it('a player area growing right pushes the seat beside it', () => {
    const s = applyAction(base(), move('b', 105, 100))
    expect(s.areas![1].w).toBe(114)
    expect(s.areas![2]).toMatchObject({ x: 144, dx: 14 })
    expect(s.pieces.find((p) => p.id === 'c')!.x).toBe(194)
    expect(s.areas![0]).toMatchObject({ dx: 0, dy: 0 })
  })
  it('far from every area nothing grows; inside nothing changes', () => {
    expect(applyAction(base(), move('a', 300, 300)).areas).toEqual(base().areas)
    expect(applyAction(base(), move('a', 40, 20)).areas).toEqual(base().areas)
  })
  it('areas without grow stay as they are', () => {
    const s0 = base()
    s0.areas = s0.areas!.map((a) => ({ ...a, grow: false }))
    expect(applyAction(s0, move('a', 50, 60)).areas).toEqual(s0.areas)
  })
})
