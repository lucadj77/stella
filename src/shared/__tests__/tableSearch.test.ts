import { describe, expect, it } from 'vitest'
import {
  applyAction,
  pieceById,
  searchable,
  squarePlaces,
  type TableAction,
  type TablePiece,
  type TableState
} from '../table'

const head = { n: 1, at: '', by: 'Luca' }
const deck: TablePiece = {
  id: 'p1',
  kind: 'deck',
  cards: [1, 2, 3, 4].map((row) => ({ set: 'carte', row })),
  x: 0,
  y: 0,
  w: 60,
  h: 90,
  rotate: 0,
  faceUp: false
}
const start: TableState = { pieces: [deck], nextId: 2 }
const search = (s: TableState, body: Partial<TableAction>): TableState =>
  applyAction(s, { ...head, type: 'search', id: 'p1', faceUp: true, ...body } as TableAction)

describe('search a deck, bag or supply', () => {
  it('takes the chosen cards to their places, face up', () => {
    const s = search(start, {
      picks: [3, 1],
      places: [
        { x: 100, y: 0 },
        { x: 170, y: 0, faceUp: false, rotate: 90 }
      ]
    } as Partial<TableAction>)
    expect(pieceById(s, 'p1')?.cards.map((c) => c.row)).toEqual([1, 3])
    const a = pieceById(s, 'p2')!
    const b = pieceById(s, 'p3')!
    expect([a.cards[0].row, a.x, a.faceUp]).toEqual([4, 100, true])
    expect([b.cards[0].row, b.x, b.faceUp, b.rotate]).toEqual([2, 170, false, 90])
    expect(s.nextId).toBe(4)
  })
  it('puts them in a hand and empties the deck', () => {
    const s = search(start, {
      picks: [0, 1, 2, 3],
      zone: 'hand:0:mano',
      faceUp: false
    } as Partial<TableAction>)
    expect(pieceById(s, 'p1')).toBeUndefined()
    expect(s.pieces.filter((p) => p.zone === 'hand:0:mano')).toHaveLength(4)
  })
  it('leaves a single card when one is left', () => {
    const s = search(start, { picks: [0, 1, 2], zone: 'hand:0:mano' } as Partial<TableAction>)
    expect(pieceById(s, 'p1')?.kind).toBe('card')
  })
  it('refuses wrong picks or missing places', () => {
    expect(search(start, { picks: [7], zone: 'hand:0:mano' } as Partial<TableAction>)).toBe(start)
    expect(search(start, { picks: [1, 1], zone: 'hand:0:mano' } as Partial<TableAction>)).toBe(
      start
    )
    expect(search(start, { picks: [1], places: [] } as Partial<TableAction>)).toBe(start)
  })
  it('takes several pieces from a supply', () => {
    const supply: TablePiece = {
      ...deck,
      kind: 'supply',
      cards: [{ set: '@cube:red', row: 1 }],
      count: 3
    }
    const s0: TableState = { pieces: [supply], nextId: 2 }
    const s = search(s0, { picks: [0, 0], zone: 'hand:0:mano' } as Partial<TableAction>)
    expect(pieceById(s, 'p1')?.count).toBe(1)
    const all = search(s0, { picks: [0, 0, 0], zone: 'hand:0:mano' } as Partial<TableAction>)
    expect(pieceById(all, 'p1')).toBeUndefined()
    expect(search(s0, { picks: [0, 0, 0, 0], zone: 'hand:0:mano' } as Partial<TableAction>)).toBe(
      s0
    )
    expect(searchable({ ...supply, count: null })).toBe(true)
  })
  it('keeps an emptied bag and the sizes of what is inside', () => {
    const bag: TablePiece = {
      ...deck,
      kind: 'bag',
      cards: [
        { set: 'a', row: 1 },
        { set: 'b', row: 1 }
      ],
      sizes: [
        { w: 10, h: 10 },
        { w: 20, h: 30 }
      ]
    }
    const s = search({ pieces: [bag], nextId: 2 }, {
      picks: [1, 0],
      places: [
        { x: 0, y: 0 },
        { x: 30, y: 0 }
      ]
    } as Partial<TableAction>)
    expect(pieceById(s, 'p1')?.cards).toEqual([])
    expect([pieceById(s, 'p2')?.w, pieceById(s, 'p2')?.h]).toEqual([20, 30])
  })
})

describe('square layout', () => {
  it('makes rows and columns almost equal around the point', () => {
    const z = { w: 10, h: 20 }
    const five = squarePlaces([z, z, z, z, z], { x: 0, y: 0 }, 0)
    // 3 colonne, 2 righe
    expect(new Set(five.map((p) => p.x)).size).toBe(3)
    expect(new Set(five.map((p) => p.y)).size).toBe(2)
    expect(five[0]).toEqual({ x: -10, y: -10 })
    expect(squarePlaces([z, z, z, z], { x: 0, y: 0 }, 0)).toEqual([
      { x: -5, y: -10 },
      { x: 5, y: -10 },
      { x: -5, y: 10 },
      { x: 5, y: 10 }
    ])
  })
})
