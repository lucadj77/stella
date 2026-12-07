import { describe, expect, it } from 'vitest'
import {
  applyAction,
  newTable,
  pieceById,
  replayTable,
  seededRandom,
  shuffledOrder,
  topCard,
  type PieceInit,
  type TableAction,
  type TableCard
} from '../table'

const set = (name: string, n: number): TableCard[] =>
  Array.from({ length: n }, (_, i) => ({ set: name, row: i + 1 }))

const inits: PieceInit[] = [
  {
    kind: 'card',
    card: { set: 'prod', row: 2 },
    x: 10,
    y: 10,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: true
  },
  {
    kind: 'card',
    card: { set: 'prod', row: 5 },
    x: 80,
    y: 10,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: true
  },
  {
    kind: 'deck',
    card: { set: 'prod', row: 1 },
    x: 200,
    y: 10,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: false
  },
  {
    kind: 'card',
    card: { set: 'premi', row: 1 },
    x: 10,
    y: 100,
    w: 70,
    h: 70,
    rotate: 90,
    faceUp: true
  }
]
const copies = (s: string): TableCard[] => (s === 'prod' ? set('prod', 8) : set('premi', 3))
const head = (n: number): { n: number; at: string; by: string } => ({ n, at: '', by: 'Luca' })

describe('newTable', () => {
  it('the deck holds the set without the cards already on the table', () => {
    const t = newTable(inits, copies, 42)
    const deck = pieceById(t, 'p3')!
    expect(deck.kind).toBe('deck')
    expect(deck.cards).toHaveLength(6)
    expect(deck.cards.map((c) => c.row).sort()).toEqual([1, 3, 4, 6, 7, 8])
    expect(deck.faceUp).toBe(false)
  })
  it('the same seed gives the same order, another seed usually not', () => {
    const a = pieceById(newTable(inits, copies, 42), 'p3')!.cards
    const b = pieceById(newTable(inits, copies, 42), 'p3')!.cards
    const c = pieceById(newTable(inits, copies, 7), 'p3')!.cards
    expect(a).toEqual(b)
    expect(a).not.toEqual(c)
  })
  it('a second deck of the same set gets nothing and disappears', () => {
    const t = newTable([...inits, { ...inits[2], x: 300 }], copies, 1)
    expect(t.pieces).toHaveLength(4)
  })
  it('copies are removed one at a time', () => {
    const twice = (s: string): TableCard[] => [...copies(s), ...copies(s)]
    const deck = pieceById(newTable(inits, twice, 3), 'p3')!
    expect(deck.cards.filter((c) => c.row === 2)).toHaveLength(1)
  })
})

describe('actions', () => {
  const start = newTable(inits, copies, 42)
  it('move changes the position and brings the piece on top', () => {
    const s = applyAction(start, { ...head(1), type: 'move', id: 'p1', x: 50, y: 60 })
    const p = s.pieces[s.pieces.length - 1]
    expect(p.id).toBe('p1')
    expect([p.x, p.y]).toEqual([50, 60])
    expect(start.pieces[0].x).toBe(10)
  })
  it('flip turns a deck upside down', () => {
    const before = pieceById(start, 'p3')!
    const s = applyAction(start, { ...head(1), type: 'flip', id: 'p3' })
    const after = pieceById(s, 'p3')!
    expect(after.faceUp).toBe(true)
    expect(topCard(after)).toEqual(before.cards[0])
  })
  it('rotate stays within 0-359', () => {
    let s = applyAction(start, { ...head(1), type: 'rotate', id: 'p4', deg: 90 })
    s = applyAction(s, { ...head(2), type: 'rotate', id: 'p4', deg: 90 })
    expect(pieceById(s, 'p4')!.rotate).toBe(270)
    s = applyAction(s, { ...head(3), type: 'rotate', id: 'p4', deg: -360 })
    expect(pieceById(s, 'p4')!.rotate).toBe(270)
  })
  it('take moves the top card of a deck to a new piece', () => {
    const deck = pieceById(start, 'p3')!
    const s = applyAction(start, { ...head(1), type: 'take', id: 'p3', x: 250, y: 20 })
    expect(pieceById(s, 'p3')!.cards).toHaveLength(5)
    const card = pieceById(s, 'p5')!
    expect(card.cards).toEqual([topCard(deck)])
    expect(card.faceUp).toBe(false)
    expect(s.nextId).toBe(6)
  })
  it('the last card but one turns the deck into a single card', () => {
    let s = start
    for (let n = 1; n <= 5; n++)
      s = applyAction(s, { ...head(n), type: 'take', id: 'p3', x: 0, y: 0 })
    expect(pieceById(s, 'p3')!.kind).toBe('card')
    const again = applyAction(s, { ...head(6), type: 'take', id: 'p3', x: 0, y: 0 })
    expect(again).toBe(s)
  })
  it('shuffle applies the stored order', () => {
    const deck = pieceById(start, 'p3')!
    const order = shuffledOrder(deck.cards.length, seededRandom(9))
    const s = applyAction(start, { ...head(1), type: 'shuffle', id: 'p3', order })
    expect(pieceById(s, 'p3')!.cards).toEqual(order.map((k) => deck.cards[k]))
  })
  it('an action on a missing piece changes nothing', () => {
    expect(applyAction(start, { ...head(1), type: 'flip', id: 'x' })).toBe(start)
  })
  it('replay gives the same state as applying one by one', () => {
    const actions: TableAction[] = [
      { ...head(1), type: 'take', id: 'p3', x: 1, y: 2 },
      { ...head(2), type: 'flip', id: 'p5' },
      { ...head(3), type: 'move', id: 'p5', x: 9, y: 9 }
    ]
    let s = start
    for (const a of actions) s = applyAction(s, a)
    expect(replayTable(start, actions)).toEqual(s)
  })
})

describe('what lies on what', () => {
  // una carta grande in 0,0 e due token piccoli sopra; un terzo token più in là
  const big: PieceInit = {
    kind: 'card',
    card: { set: 'prod', row: 1 },
    x: 0,
    y: 0,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: true
  }
  const tok = (row: number, x: number, y: number): PieceInit => ({
    kind: 'card',
    card: { set: 'star', row },
    x,
    y,
    w: 15,
    h: 15,
    rotate: 0,
    faceUp: true
  })
  const start = newTable([big, tok(1, 10, 10), tok(2, -20, 5), tok(3, 200, 0)], () => [], 1)
  const order = (s: ReturnType<typeof newTable>): string[] => s.pieces.map((p) => p.id)

  it('moving a card carries the smaller pieces lying on it', () => {
    const s = applyAction(start, { ...head(1), type: 'move', id: 'p1', x: 100, y: 50 })
    expect(pieceById(s, 'p2')).toMatchObject({ x: 110, y: 60 })
    expect(pieceById(s, 'p3')).toMatchObject({ x: 80, y: 55 })
    expect(pieceById(s, 'p4')).toMatchObject({ x: 200, y: 0 })
    expect(order(s)).toEqual(['p4', 'p1', 'p2', 'p3'])
  })
  it('a card dropped onto a token goes under it', () => {
    const s = applyAction(start, { ...head(1), type: 'move', id: 'p1', x: 195, y: 0 })
    expect(order(s)).toEqual(['p1', 'p2', 'p3', 'p4'])
  })
  it('a token dropped onto a card stays on top', () => {
    const s = applyAction(start, { ...head(1), type: 'move', id: 'p4', x: 0, y: 0 })
    expect(order(s).at(-1)).toBe('p4')
  })
  it('raise and lower ignore sizes', () => {
    const up = applyAction(start, { ...head(1), type: 'raise', id: 'p1' })
    expect(order(up).at(-1)).toBe('p1')
    const down = applyAction(start, { ...head(1), type: 'lower', id: 'p4' })
    expect(order(down)[0]).toBe('p4')
  })
  it('a rotated card carries what lies inside its turned rectangle', () => {
    const wide: PieceInit = { ...big, w: 100, h: 20, rotate: 90 }
    const s0 = newTable([wide, tok(1, 0, 40), tok(2, 40, 0)], () => [], 1)
    const s = applyAction(s0, { ...head(1), type: 'move', id: 'p1', x: 0, y: 10 })
    expect(pieceById(s, 'p2')).toMatchObject({ y: 50 })
    expect(pieceById(s, 'p3')).toMatchObject({ y: 0 })
  })
})

describe('moving several pieces', () => {
  const card = (row: number, x: number, w = 70): PieceInit => ({
    kind: 'card',
    card: { set: 'prod', row },
    x,
    y: 0,
    w,
    h: w,
    rotate: 0,
    faceUp: true
  })
  // due carte, un token sulla prima, una terza carta ferma
  const start = newTable([card(1, 0), card(2, 100), card(3, 5, 15), card(4, 300)], () => [], 1)
  it('moves the chosen pieces and what lies on them by the same amount', () => {
    const s = applyAction(start, {
      ...head(1),
      type: 'moveGroup',
      id: 'p1',
      ids: ['p1', 'p2'],
      dx: 10,
      dy: 20
    })
    expect(pieceById(s, 'p1')).toMatchObject({ x: 10, y: 20 })
    expect(pieceById(s, 'p2')).toMatchObject({ x: 110, y: 20 })
    expect(pieceById(s, 'p3')).toMatchObject({ x: 15, y: 20 })
    expect(pieceById(s, 'p4')).toMatchObject({ x: 300, y: 0 })
    expect(s.pieces.map((p) => p.id)).toEqual(['p4', 'p1', 'p2', 'p3'])
  })
  it('a piece that is both chosen and carried moves once', () => {
    const s = applyAction(start, {
      ...head(1),
      type: 'moveGroup',
      id: 'p1',
      ids: ['p1', 'p3'],
      dx: 10,
      dy: 0
    })
    expect(pieceById(s, 'p3')).toMatchObject({ x: 15 })
  })
})
