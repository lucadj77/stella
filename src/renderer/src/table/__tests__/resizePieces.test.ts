import { describe, expect, it } from 'vitest'
import { parseTableSchema, schemaSource } from '../../../../shared/tableSchema'
import { applyAction, newTable, pieceById, type PieceInit } from '../../../../shared/table'
import { addTrayElement } from '../schemaEdit'
import { tokenInit } from '../start'

const schema = (text: string): ReturnType<typeof parseTableSchema> => {
  const lines = text.split('\n')
  return parseTableSchema(
    lines,
    lines.map(() => 0)
  )
}

describe('pieces that are not components', () => {
  it('reads and writes scale= on pieces, dice and counters', () => {
    const s = schema(
      'players 2\n\narea common\npiece pawn:red 10,10 scale=150%\ndie @d6:white 30,10 scale=50%\ncounter 50,10 scale=200% value=3'
    )
    const [p, d, c] = s.areas[0].tokens
    expect([p.scale, d.scale, c.scale]).toEqual([1.5, 0.5, 2])
    const out = schemaSource(s)
    expect(out).toContain('piece pawn:red 10,10 scale=150%')
    expect(out).toContain('die d6:white 30,10 scale=50%')
    expect(out).toContain('counter 50,10 scale=200% value=3')
    // la misura passa al pezzo sul tavolo
    const init = tokenInit(p, [], [])!
    expect(init.w).toBeCloseTo(13 * 1.5)
    expect(init.scale).toBe(1.5)
  })

  it('resizes a pawn in proportion and keeps the scale', () => {
    const pawn: PieceInit = {
      kind: 'card',
      card: { set: '@pawn:red', row: 0 },
      x: 50,
      y: 50,
      w: 13,
      h: 20,
      rotate: 0,
      faceUp: true
    }
    const card: PieceInit = { ...pawn, card: { set: 'Carte', row: 1 }, w: 63, h: 88 }
    const s0 = newTable([pawn, card], () => [], 1)
    const s1 = applyAction(s0, {
      n: 1,
      at: '',
      by: 'a',
      type: 'resize',
      id: 'p1',
      w: 26,
      h: 30,
      x: 60,
      y: 60
    })
    const p = pieceById(s1, 'p1')!
    expect([p.w, p.h, p.scale]).toEqual([26, 40, 2])
    // le carte del progetto non si ridimensionano
    const s2 = applyAction(s1, {
      n: 2,
      at: '',
      by: 'a',
      type: 'resize',
      id: 'p2',
      w: 100,
      h: 100,
      x: 0,
      y: 0
    })
    expect(pieceById(s2, 'p2')!.w).toBe(63)
  })

  it('adds a tray component to the area where it is dropped', () => {
    const s = schema('players 2\n\narea common\n\narea player')
    const r = addTrayElement(
      s,
      1,
      { kind: 'card', card: { set: '@cube:#ff0000', row: 0 } },
      { x: 20, y: 20 },
      { w: 10, h: 10 }
    )
    expect(r.ref).toEqual({ area: 1, kind: 'token', index: 0 })
    expect(r.schema.areas[1].tokens[0]).toMatchObject({
      kind: 'piece',
      ref: '@cube:{color}',
      x: 15,
      y: 15
    })
    const deck = addTrayElement(
      s,
      0,
      { kind: 'card', card: { set: 'Mecenati', row: 3 } },
      { x: 40, y: 50 },
      { w: 20, h: 30 }
    )
    expect(deck.schema.areas[0].setup.items[0]).toMatchObject({ kind: 'card', card: 'Mecenati/3' })
    const die = addTrayElement(
      s,
      0,
      { kind: 'die', card: { set: 'Dadi', row: 1 }, die: 2 },
      { x: 10, y: 10 },
      { w: 16, h: 16 }
    )
    expect(die.schema.areas[0].tokens[0]).toMatchObject({ kind: 'die', ref: 'Dadi', die: 2 })
    const sup = addTrayElement(
      s,
      0,
      { kind: 'card', card: { set: '@cube:red', row: 0 }, supply: true },
      { x: 10, y: 10 },
      { w: 10, h: 10 }
    )
    expect(sup.schema.areas[0].supplies[0]).toMatchObject({ card: '@cube:red', count: null })
  })
})
