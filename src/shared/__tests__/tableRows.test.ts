import { describe, expect, it } from 'vitest'
import { remapGame, rowData, rowMap, type RowPrint } from '../tableRows'
import type { TableAction, TableState } from '../table'

const p = (name: string, data = name): RowPrint => ({ name, data })

describe('rowMap', () => {
  it('keeps unchanged rows', () => {
    expect(rowMap([p('a'), p('b')], [p('a'), p('b')])).toEqual([1, 2])
  })
  it('follows moved and inserted rows by data', () => {
    expect(rowMap([p('a'), p('b'), p('c')], [p('x'), p('c'), p('a'), p('b')])).toEqual([3, 4, 2])
  })
  it('keeps an edited card in place by name, finds a renamed one by data', () => {
    expect(rowMap([p('a', '1'), p('b', '2')], [p('a', '9'), p('z', '2')])).toEqual([1, 2])
  })
  it('finds an edited and moved card by its unique name', () => {
    expect(rowMap([p('a', '1'), p('b', '2')], [p('b', '3'), p('a', '4')])).toEqual([2, 1])
  })
  it('gives up on deleted rows and repeated names', () => {
    expect(rowMap([p('a', '1'), p('b', '2')], [p('c', '3'), p('x', '4'), p('b', '5'), p('b', '6')])).toEqual([
      null,
      null
    ])
  })
})

describe('rowData', () => {
  it('ignores column order', () => {
    expect(rowData(['a', 'b'], ['1', '2'])).toBe(rowData(['b', 'a'], ['2', '1']))
    expect(rowData(['a', 'b'], ['1', '2'])).not.toBe(rowData(['a', 'b'], ['1', '3']))
  })
})

describe('remapGame', () => {
  it('moves cards of the start state and of spawned pieces', () => {
    const piece = { kind: 'card' as const, x: 0, y: 0, w: 10, h: 10, rotate: 0, faceUp: true }
    const start: TableState = {
      nextId: 3,
      pieces: [
        { ...piece, id: 'p1', cards: [{ set: 'S', row: 1 }] },
        { ...piece, id: 'p2', cards: [{ set: '@cube:red', row: 1 }] }
      ]
    }
    const actions: TableAction[] = [
      {
        n: 1,
        at: '',
        by: '',
        type: 'spawn',
        id: 'p3',
        piece: { ...piece, cards: [{ set: 'S', row: 2 }] }
      }
    ]
    const r = remapGame(start, actions, { S: [p('a'), p('b')] }, { S: [p('b'), p('new'), p('a')] })
    expect(r.start.pieces[0].cards[0].row).toBe(3)
    expect(r.start.pieces[1].cards[0]).toEqual({ set: '@cube:red', row: 1 })
    expect((r.actions[0] as { piece: { cards: { row: number }[] } }).piece.cards[0].row).toBe(1)
    expect(r.report).toEqual({ moved: 2, missing: [] })
  })
  it('reports cards that are gone', () => {
    const start: TableState = {
      nextId: 2,
      pieces: [
        {
          id: 'p1',
          kind: 'card',
          x: 0,
          y: 0,
          w: 1,
          h: 1,
          rotate: 0,
          faceUp: true,
          cards: [{ set: 'S', row: 2 }]
        }
      ]
    }
    const r = remapGame(start, [], { S: [p('a'), p('b')] }, { S: [p('a')] })
    expect(r.report.missing).toEqual(['b'])
    expect(r.start.pieces[0].cards[0].row).toBe(2)
  })
})
