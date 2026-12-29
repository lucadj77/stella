import { describe, expect, it } from 'vitest'
import {
  applyAction,
  arrangePlaces,
  boxDecks,
  splitDeck,
  dealFrom,
  genericDieFaces,
  genericOf,
  newTable,
  pieceById,
  replayTable,
  seededRandom,
  shuffledOrder,
  takenId,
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
  it('a deck with each takes a whole copy of the set, also after another deck', () => {
    const own = { ...inits[2], x: 300, own: true }
    const t = newTable([...inits, own, { ...own, x: 400 }], copies, 1)
    expect(t.pieces).toHaveLength(6)
    expect(pieceById(t, 'p3')!.cards).toHaveLength(6)
    // la copia intera: anche le carte che lo schema mette già sul tavolo
    expect(pieceById(t, 'p5')!.cards).toHaveLength(8)
    expect(pieceById(t, 'p6')!.cards).toHaveLength(8)
  })
  it('a deck with each still keeps only the chosen rows', () => {
    const own = { ...inits[2], own: true, rows: { prod: [1, 2] } }
    const t = newTable([own, { ...own, x: 300 }], copies, 1)
    expect(t.pieces.map((p) => p.cards.map((c) => c.row).sort())).toEqual([
      [1, 2],
      [1, 2]
    ])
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

describe('setting up from a table schema', () => {
  const deck: PieceInit = {
    kind: 'deck',
    card: { set: 'sponsor', row: 1 },
    x: 0,
    y: 0,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: false,
    name: 'sponsor'
  }
  const supply: PieceInit = {
    kind: 'supply',
    card: { set: 'star', row: 1 },
    x: 100,
    y: 0,
    w: 15,
    h: 15,
    rotate: 0,
    faceUp: true,
    count: 2
  }
  const start = newTable([deck, supply], () => set('sponsor', 5), 1)
  it('deals the top cards of a named deck to the spots', () => {
    const spots = [0, 1, 2].map((k) => ({ x: k * 80, y: 100, rotate: 0, faceUp: true }))
    const s = dealFrom(start, 'sponsor', spots)
    const dealt = s.pieces.filter((p) => p.y === 100)
    expect(dealt).toHaveLength(3)
    expect(dealt.every((p) => p.faceUp && p.kind === 'card' && p.w === 70)).toBe(true)
    expect(pieceById(s, 'p1')!.cards).toHaveLength(2)
    // le carte date sono quelle che erano in cima, dall'ultima
    const top = pieceById(start, 'p1')!.cards
    expect(dealt.map((p) => p.cards[0])).toEqual([top[4], top[3], top[2]])
  })
  it('stops when the deck runs out, and the deck goes away', () => {
    const spots = Array.from({ length: 7 }, (_, k) => ({ x: k, y: 100, rotate: 0, faceUp: true }))
    const s = dealFrom(start, 'sponsor', spots)
    expect(s.pieces.filter((p) => p.y === 100)).toHaveLength(5)
    expect(pieceById(s, 'p1')).toBeUndefined()
  })
  it('deals into a hand when the spot names a zone', () => {
    const zone = 'hand:1:Mano'
    const spots = [0, 1].map(() => ({ x: 0, y: 0, rotate: 0, faceUp: true, zone }))
    const s = dealFrom(start, 'sponsor', spots)
    const inHand = s.pieces.filter((p) => p.zone === zone)
    expect(inHand).toHaveLength(2)
    expect(inHand.every((p) => p.kind === 'card' && p.faceUp)).toBe(true)
    expect(pieceById(s, 'p1')!.cards).toHaveLength(3)
  })
  it('a dealt card goes under the smaller pieces already on its spot', () => {
    const s = dealFrom(start, 'sponsor', [{ x: 100, y: 0, rotate: 0, faceUp: true }])
    const ids = s.pieces.map((p) => p.id)
    expect(ids.indexOf('p3')).toBeLessThan(ids.indexOf('p2'))
  })
  it('an ordered deck keeps the sheet order, first row on top', () => {
    const s = newTable([{ ...deck, ordered: true }], () => set('sponsor', 5), 1)
    expect(topCard(pieceById(s, 'p1')!)).toEqual({ set: 'sponsor', row: 1 })
    expect(pieceById(s, 'p1')!.cards.map((c) => c.row)).toEqual([5, 4, 3, 2, 1])
  })
  it('decks split a set by rows, and mix in other sets', () => {
    const copies = (n: string): TableCard[] => set(n, n === 'sponsor' ? 6 : 2)
    const s = newTable(
      [
        { ...deck, rows: { sponsor: [1, 2, 3] } },
        { ...deck, x: 100 },
        { ...deck, x: 200, card: { set: 'premi', row: 1 }, with: ['extra'] }
      ],
      copies,
      1
    )
    const rows = (id: string): number[] =>
      pieceById(s, id)!
        .cards.map((c) => c.row)
        .sort((a, b) => a - b)
    expect(rows('p1')).toEqual([1, 2, 3])
    expect(rows('p2')).toEqual([4, 5, 6])
    expect(
      pieceById(s, 'p3')!
        .cards.map((c) => c.set)
        .sort()
    ).toEqual(['extra', 'extra', 'premi', 'premi'])
  })
  it('removes a piece, but not a locked one', () => {
    const s = applyAction(start, { ...head(1), type: 'remove', id: 'p2' })
    expect(pieceById(s, 'p2')).toBeUndefined()
    const locked = applyAction(start, { ...head(1), type: 'lock', id: 'p2', locked: true })
    expect(applyAction(locked, { ...head(2), type: 'remove', id: 'p2' })).toBe(locked)
  })
  it('splits a deck into nearly equal piles side by side', () => {
    const s0 = newTable([{ ...deck, label: 'Pesca' }], () => set('sponsor', 7), 1)
    const s = splitDeck(s0, 'p1', 3)
    const piles = s.pieces.filter((p) => p.kind === 'deck')
    expect(piles.map((p) => p.cards.length)).toEqual([3, 2, 2])
    expect(piles.map((p) => p.x)).toEqual([0, 74, 148])
    expect(piles.map((p) => p.label)).toEqual(['Pesca 1', 'Pesca 2', 'Pesca 3'])
    expect(new Set(piles.map((p) => p.id)).size).toBe(3)
  })
  it('a supply limit can change, or become endless', () => {
    let s = applyAction(start, { ...head(1), type: 'limit', id: 'p2', count: 5 })
    expect(pieceById(s, 'p2')!.count).toBe(5)
    s = applyAction(s, { ...head(2), type: 'limit', id: 'p2', count: null })
    expect(pieceById(s, 'p2')!.count).toBeNull()
    expect(applyAction(s, { ...head(3), type: 'limit', id: 'p2', count: 0 })).toBe(s)
  })
  it('a bag gives the piece picked, takes pieces and decks, and stays when empty', () => {
    const bag: PieceInit = {
      kind: 'bag',
      card: { set: '@bag', row: 1 },
      x: 300,
      y: 0,
      w: 28,
      h: 28,
      rotate: 0,
      faceUp: true,
      ordered: true,
      contents: [
        { card: { set: '@cube:red', row: 0 }, w: 10, h: 10 },
        { card: { set: 'star', row: 1 }, w: 15, h: 15 }
      ]
    }
    let s = newTable([deck, bag], () => set('sponsor', 2), 1)
    // in ordine: il primo scritto è in cima
    expect(pieceById(s, 'p2')!.cards.map((c) => c.set)).toEqual(['star', '@cube:red'])
    s = applyAction(s, { ...head(1), type: 'take', id: 'p2', x: 0, y: 50, pick: 1 })
    expect(pieceById(s, 'p3')).toMatchObject({ cards: [{ set: '@cube:red' }], w: 10 })
    s = applyAction(s, { ...head(2), type: 'take', id: 'p2', x: 0, y: 50 })
    expect(pieceById(s, 'p4')).toMatchObject({ cards: [{ set: 'star' }], w: 15 })
    expect(pieceById(s, 'p2')!.cards).toHaveLength(0)
    s = applyAction(s, { ...head(3), type: 'stack', id: 'p1', onto: 'p2' })
    expect(pieceById(s, 'p2')!.cards).toHaveLength(2)
    expect(pieceById(s, 'p2')!.sizes).toEqual([
      { w: 70, h: 70 },
      { w: 70, h: 70 }
    ])
    s = applyAction(s, {
      ...head(4),
      type: 'draw',
      id: 'p2',
      zone: 'hand:0:x',
      count: 1,
      picks: [0]
    })
    expect(s.pieces.filter((p) => p.zone)).toHaveLength(1)
  })
  it('a bag can draw in order and be shuffled', () => {
    const bag: PieceInit = {
      kind: 'bag',
      card: { set: '@bag', row: 1 },
      x: 0,
      y: 0,
      w: 28,
      h: 28,
      rotate: 0,
      faceUp: true,
      contents: [
        { card: { set: 'a', row: 1 }, w: 10, h: 10 },
        { card: { set: 'b', row: 1 }, w: 20, h: 20 }
      ]
    }
    let s = newTable([bag], () => [], 1)
    s = applyAction(s, { ...head(1), type: 'bagOrder', id: 'p1', ordered: true })
    expect(pieceById(s, 'p1')!.ordered).toBe(true)
    const before = pieceById(s, 'p1')!
    s = applyAction(s, { ...head(2), type: 'shuffle', id: 'p1', order: [1, 0] })
    const after = pieceById(s, 'p1')!
    expect(after.cards).toEqual([before.cards[1], before.cards[0]])
    expect(after.sizes).toEqual([before.sizes![1], before.sizes![0]])
  })
  it('boxes the named decks', () => {
    expect(pieceById(boxDecks(start, ['sponsor']), 'p1')).toBeUndefined()
  })
  it('a supply gives one piece at a time and disappears when empty', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p2', x: 5, y: 5 })
    expect(pieceById(s, 'p2')!.count).toBe(1)
    expect(pieceById(s, 'p3')).toMatchObject({ kind: 'card', x: 5, w: 15 })
    s = applyAction(s, { ...head(2), type: 'take', id: 'p2', x: 6, y: 6 })
    expect(pieceById(s, 'p2')).toBeUndefined()
    expect(s.pieces).toHaveLength(3)
  })
  it('a move onto a locked cell takes its rotation', () => {
    const s = applyAction(start, { ...head(1), type: 'move', id: 'p2', x: 0, y: 0, rotate: 90 })
    expect(pieceById(s, 'p2')!.rotate).toBe(90)
  })
})

describe('arranging in rows', () => {
  const four = [0, 1, 2, 3].map((k) => ({
    id: `p${k + 1}`,
    kind: 'card' as const,
    cards: [{ set: 'a', row: 1 }],
    x: 100 - k * 20,
    y: k,
    w: 10,
    h: 20,
    rotate: 0,
    faceUp: true
  }))
  const rowsOf = (places: { y: number }[]): number[] => {
    const ys = [...new Set(places.map((p) => p.y))].sort((a, b) => a - b)
    return ys.map((y) => places.filter((p) => p.y === y).length)
  }
  it('splits the pieces in rows like Tabletop Simulator', () => {
    expect(rowsOf(arrangePlaces(four, 1))).toEqual([4])
    expect(rowsOf(arrangePlaces(four, 2))).toEqual([2, 2])
    expect(rowsOf(arrangePlaces(four, 3))).toEqual([2, 1, 1])
  })
  it('starts at the top left corner of the group, with a gap', () => {
    const p = arrangePlaces(four, 1)
    expect(p[0]).toEqual({ id: 'p1', x: 40, y: 0 })
    expect(p[1].x).toBe(53)
  })
  it('the arrange action moves each piece and what lies on it', () => {
    const tok = { ...four[0], id: 'p5', w: 5, h: 5, x: 100, y: 0 }
    const s0 = { pieces: [...four, tok], nextId: 6 }
    const s = applyAction(s0, {
      ...head(1),
      type: 'arrange',
      id: 'p1',
      places: [{ id: 'p1', x: 0, y: 0 }]
    })
    expect(pieceById(s, 'p5')).toMatchObject({ x: 0, y: 0 })
  })
})

describe('private areas and writing', () => {
  const head = { n: 1, at: '', by: 'Luca' }
  const s0 = newTable([], () => [], 1)
  it('remembers which private areas are shown', () => {
    let s = applyAction(s0, { ...head, type: 'reveal', id: 'private:1:0', shown: true })
    expect(s.revealed).toEqual(['private:1:0'])
    s = applyAction(s, { ...head, type: 'reveal', id: 'private:1:0', shown: false })
    expect(s.revealed).toEqual([])
  })
  it('writes in cells and on text markers, and keeps the writing through piece actions', () => {
    let s = applyAction(s0, {
      ...head,
      type: 'spawn',
      id: 'p1',
      piece: {
        kind: 'note',
        cards: [{ set: '@note', row: 0 }],
        x: 0,
        y: 0,
        w: 36,
        h: 14,
        rotate: 0,
        faceUp: true,
        text: ''
      }
    })
    s = applyAction(s, { ...head, type: 'write', id: '0:1:indizi:1,2', text: 'X' })
    s = applyAction(s, { ...head, type: 'write', id: 'p1', text: 'Mostarda' })
    s = applyAction(s, { ...head, type: 'move', id: 'p1', x: 10, y: 10 })
    expect(s.writes).toEqual({ '0:1:indizi:1,2': 'X' })
    expect(pieceById(s, 'p1')!.text).toBe('Mostarda')
    // un segnalino tiene appunti lunghi, una casella al massimo 200 caratteri
    s = applyAction(s, { ...head, type: 'write', id: 'p1', text: 'a'.repeat(1200) })
    expect(pieceById(s, 'p1')!.text).toHaveLength(1000)
    s = applyAction(s, { ...head, type: 'write', id: '0:1:x', text: 'a'.repeat(300) })
    expect(s.writes!['0:1:x']).toHaveLength(200)
    s = applyAction(s, { ...head, type: 'write', id: '0:1:x', text: '' })
    s = applyAction(s, { ...head, type: 'write', id: 'p1', text: 'Mostarda' })
    s = applyAction(s, { ...head, type: 'write', id: '0:1:indizi:1,2', text: '' })
    expect(s.writes).toEqual({})
  })
  it('moves what is written on a supply to the piece taken from it', () => {
    let s = applyAction(s0, {
      ...head,
      type: 'spawn',
      id: 'p1',
      piece: {
        kind: 'supply',
        cards: [{ set: 'Sheet', row: 1 }],
        x: 0,
        y: 0,
        w: 63,
        h: 88,
        rotate: 0,
        faceUp: true,
        count: 1
      }
    })
    s = applyAction(s, { ...head, type: 'write', id: 'card:p1:grid:4', text: 'A' })
    const nid = `p${s.nextId}`
    s = applyAction(s, { ...head, type: 'take', id: 'p1', x: 5, y: 5 })
    expect(s.writes).toEqual({ [`card:${nid}:grid:4`]: 'A' })
  })
  it('moves a cell written with the old layer-id key to the new layer-name key', () => {
    let s = applyAction(s0, { ...head, type: 'write', id: 'card:p1:lmy7w8:0', text: 'A' })
    s = applyAction(s, {
      ...head,
      type: 'write',
      id: 'card:p1:righe:0',
      text: 'A',
      was: 'card:p1:lmy7w8:0'
    })
    expect(s.writes).toEqual({ 'card:p1:righe:0': 'A' })
  })
})

describe('hands', () => {
  const card = (row: number, x: number, w = 70): PieceInit => ({
    kind: 'card',
    card: { set: 'prod', row },
    x,
    y: 0,
    w,
    h: w,
    rotate: 90,
    faceUp: false
  })
  const start = newTable([card(1, 0), card(2, 5, 15)], () => [], 1)
  it('a card goes into a hand with the face it had, and is no longer on the table', () => {
    const s = applyAction(start, { ...head(1), type: 'stow', id: 'p1', zone: 'hand:0:Mano' })
    expect(pieceById(s, 'p1')).toMatchObject({ zone: 'hand:0:Mano', faceUp: false })
    // il token che c'era sopra non è più su niente
    const moved = applyAction(s, { ...head(2), type: 'move', id: 'p2', x: 500, y: 0 })
    expect(pieceById(moved, 'p2')!.x).toBe(500)
  })
  it('playing it from the hand puts it on the table, upright', () => {
    let s = applyAction(start, { ...head(1), type: 'stow', id: 'p1', zone: 'hand:0:Mano' })
    s = applyAction(s, { ...head(2), type: 'move', id: 'p1', x: 300, y: 40 })
    const p = pieceById(s, 'p1')!
    expect(p.zone).toBeUndefined()
    expect(p).toMatchObject({ x: 300, y: 40, rotate: 0, faceUp: false })
  })
  it('a card turned in the hand keeps its place and is played turned', () => {
    let s = applyAction(start, { ...head(1), type: 'stow', id: 'p1', zone: 'hand:0:Mano' })
    s = applyAction(s, { ...head(2), type: 'stow', id: 'p2', zone: 'hand:0:Mano' })
    const order = s.pieces.map((p) => p.id)
    s = applyAction(s, { ...head(3), type: 'rotate', id: 'p1', deg: 90 })
    expect(s.pieces.map((p) => p.id)).toEqual(order)
    s = applyAction(s, { ...head(4), type: 'move', id: 'p1', x: 300, y: 40 })
    expect(pieceById(s, 'p1')).toMatchObject({ rotate: 90 })
  })
})

describe('spawning from the tray', () => {
  it('adds the piece with the given id and moves nextId on', () => {
    const s0 = newTable([], () => [], 1)
    const piece = {
      kind: 'deck' as const,
      cards: set('a', 3),
      x: 10,
      y: 20,
      w: 63,
      h: 88,
      rotate: 0,
      faceUp: false
    }
    const s = applyAction(s0, { ...head(1), type: 'spawn', id: takenId(s0), piece })
    expect(pieceById(s, 'p1')).toMatchObject({ kind: 'deck', x: 10 })
    expect(takenId(s)).toBe('p2')
    expect(applyAction(s, { ...head(2), type: 'spawn', id: 'p1', piece })).toBe(s)
  })
})

describe('locked pieces', () => {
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
  const start = applyAction(
    newTable([card(1, 0), card(2, 5, 15)], () => [], 1),
    {
      ...head(1),
      type: 'lock',
      id: 'p2',
      locked: true
    }
  )
  it('do not move, alone or carried', () => {
    expect(
      pieceById(applyAction(start, { ...head(2), type: 'move', id: 'p2', x: 99, y: 0 }), 'p2')!.x
    ).toBe(5)
    const s = applyAction(start, { ...head(2), type: 'move', id: 'p1', x: 100, y: 0 })
    expect(pieceById(s, 'p1')!.x).toBe(100)
    expect(pieceById(s, 'p2')!.x).toBe(5)
  })
  it('move again once unlocked', () => {
    const s = applyAction(start, { ...head(2), type: 'lock', id: 'p2', locked: false })
    expect(
      pieceById(applyAction(s, { ...head(3), type: 'move', id: 'p2', x: 99, y: 0 }), 'p2')!.x
    ).toBe(99)
  })
})

describe('drawing into a hand', () => {
  const deck: PieceInit = {
    kind: 'deck',
    card: { set: 'prod', row: 1 },
    x: 0,
    y: 0,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: false
  }
  const start = newTable([deck], () => set('prod', 3), 1)
  const inHand = (s: ReturnType<typeof newTable>): string[] =>
    s.pieces.filter((p) => p.zone === 'hand:0:Mano').map((p) => p.id)
  it('draws n cards, face up in the hand', () => {
    const s = applyAction(start, {
      ...head(1),
      type: 'draw',
      id: 'p1',
      zone: 'hand:0:Mano',
      count: 2
    })
    expect(inHand(s)).toEqual(['p2', 'p3'])
    expect(pieceById(s, 'p1')!.kind).toBe('card')
  })
  it('drawing more than the deck holds takes the last card too', () => {
    const s = applyAction(start, {
      ...head(1),
      type: 'draw',
      id: 'p1',
      zone: 'hand:0:Mano',
      count: 5
    })
    expect(inHand(s)).toHaveLength(3)
    expect(s.pieces.filter((p) => !p.zone)).toHaveLength(0)
  })
  it('reorders a card inside the hand', () => {
    let s = applyAction(start, {
      ...head(1),
      type: 'draw',
      id: 'p1',
      zone: 'hand:0:Mano',
      count: 3
    })
    expect(inHand(s)).toEqual(['p2', 'p3', 'p1'])
    s = applyAction(s, { ...head(2), type: 'stow', id: 'p1', zone: 'hand:0:Mano', index: 0 })
    expect(inHand(s)).toEqual(['p1', 'p2', 'p3'])
  })
})

describe('putting a card back', () => {
  const deck: PieceInit = {
    kind: 'deck',
    card: { set: 'prod', row: 1 },
    x: 0,
    y: 0,
    w: 70,
    h: 70,
    rotate: 0,
    faceUp: false
  }
  const supply: PieceInit = {
    ...deck,
    kind: 'supply',
    card: { set: 'star', row: 1 },
    x: 200,
    count: 2,
    faceUp: true
  }
  const start = newTable([deck, supply], () => set('prod', 3), 1)
  it('a card taken from a deck goes back on top of it', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p1', x: 100, y: 0 })
    const taken = pieceById(s, 'p3')!.cards[0]
    s = applyAction(s, { ...head(2), type: 'stack', id: 'p3', onto: 'p1' })
    expect(pieceById(s, 'p3')).toBeUndefined()
    expect(topCard(pieceById(s, 'p1')!)).toEqual(taken)
    expect(pieceById(s, 'p1')!.cards).toHaveLength(3)
  })
  it('with bottom, the card goes to the bottom of the deck', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p1', x: 100, y: 0 })
    const taken = pieceById(s, 'p3')!.cards[0]
    s = applyAction(s, { ...head(2), type: 'stack', id: 'p3', onto: 'p1', bottom: true })
    expect(pieceById(s, 'p1')!.cards[0]).toEqual(taken)
    expect(topCard(pieceById(s, 'p1')!)).not.toEqual(taken)
  })
  it('G groups cards and decks of the same size into one deck', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p1', x: 100, y: 0 })
    s = applyAction(s, { ...head(2), type: 'take', id: 'p1', x: 300, y: 0 })
    // p1 è ormai una carta sola; p3 e p4 le prese; la riserva p2 resta fuori
    s = applyAction(s, { ...head(3), type: 'group', id: 'p3', ids: ['p3', 'p4', 'p1', 'p2'] })
    expect(pieceById(s, 'p3')).toMatchObject({ kind: 'deck', x: 100 })
    expect(pieceById(s, 'p3')!.cards).toHaveLength(3)
    expect(pieceById(s, 'p1')).toBeUndefined()
    expect(pieceById(s, 'p2')!.count).toBe(2)
  })
  it('a piece goes back into its supply', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p2', x: 100, y: 0 })
    expect(pieceById(s, 'p2')!.count).toBe(1)
    s = applyAction(s, { ...head(2), type: 'stack', id: 'p3', onto: 'p2' })
    expect(pieceById(s, 'p2')!.count).toBe(2)
    expect(pieceById(s, 'p3')).toBeUndefined()
  })
  it('a card on another card makes a deck', () => {
    let s = applyAction(start, { ...head(1), type: 'take', id: 'p1', x: 100, y: 0 })
    s = applyAction(s, { ...head(2), type: 'take', id: 'p1', x: 300, y: 0 })
    // il mazzo ora è una carta sola: p1; p3 e p4 sono le prese
    s = applyAction(s, { ...head(3), type: 'stack', id: 'p4', onto: 'p3' })
    expect(pieceById(s, 'p3')).toMatchObject({ kind: 'deck', x: 100 })
    expect(pieceById(s, 'p3')!.cards).toHaveLength(2)
  })
  it('a different piece does not go into a supply', () => {
    const s = applyAction(start, { ...head(1), type: 'take', id: 'p1', x: 100, y: 0 })
    expect(applyAction(s, { ...head(2), type: 'stack', id: 'p3', onto: 'p2' })).toBe(s)
  })
})

describe('dice, counters and generic pieces', () => {
  const die: PieceInit = {
    kind: 'die',
    card: { set: '@d6:white', row: 1 },
    faces: genericDieFaces(6, 'white'),
    x: 0,
    y: 0,
    w: 16,
    h: 16,
    rotate: 0,
    faceUp: true
  }
  const counter: PieceInit = {
    kind: 'counter',
    card: { set: '@counter', row: 0 },
    x: 50,
    y: 0,
    w: 24,
    h: 18,
    rotate: 0,
    faceUp: true,
    value: 3,
    label: 'Gold'
  }
  const cube: PieceInit = { ...counter, kind: 'card', card: { set: '@cube:red', row: 0 }, x: 100 }
  const start = newTable([die, counter, cube], () => [], 1)
  it('a roll shows the face it names, and replays the same', () => {
    expect(topCard(pieceById(start, 'p1')!).row).toBe(1)
    const s = applyAction(start, { ...head(1), type: 'roll', id: 'p1', value: 4 })
    expect(topCard(pieceById(s, 'p1')!)).toEqual({ set: '@d6:white', row: 5 })
    expect(applyAction(start, { ...head(1), type: 'roll', id: 'p1', value: 6 })).toBe(start)
  })
  it('a counter changes its number; dice and counters do not flip or shuffle', () => {
    expect(pieceById(start, 'p2')!.value).toBe(3)
    const s = applyAction(start, { ...head(1), type: 'count', id: 'p2', value: 2 })
    expect(pieceById(s, 'p2')!.value).toBe(2)
    expect(applyAction(start, { ...head(1), type: 'flip', id: 'p1' })).toBe(start)
    expect(
      applyAction(start, { ...head(1), type: 'shuffle', id: 'p1', order: [5, 4, 3, 2, 1, 0] })
    ).toBe(start)
  })
  it('generic pieces do not make decks', () => {
    const other = applyAction(start, {
      ...head(1),
      type: 'spawn',
      id: 'p9',
      piece: { ...pieceById(start, 'p3')!, x: 100 }
    })
    expect(applyAction(other, { ...head(2), type: 'stack', id: 'p9', onto: 'p3' })).toBe(other)
    expect(genericOf({ set: '@cube:red', row: 0 })).toEqual({ shape: 'cube', color: 'red' })
  })
})
