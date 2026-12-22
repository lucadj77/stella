import { describe, expect, it } from 'vitest'
import {
  newAutomation,
  parseAutoLine,
  pickCandidates,
  runAutomation,
  type AutoWorld
} from '../tableAuto'
import { formLine, lineForm } from '../tableAutoForm'
import { parseRequest } from '../tableNet'
import { applyAction, type TableAction, type TablePiece, type TableState } from '../table'

// un campo con due cestisti (set C) e il pallone (una pedina con nome), un contatore dei movimenti:
// tutti già spostati dalla loro posizione di partenza
const homes: Record<string, { x: number; y: number }> = {
  pallone: { x: 0, y: 0 },
  c1: { x: 20, y: 0 },
  c2: { x: 40, y: 0 },
  movimenti: { x: 0, y: 50 }
}
const sets: Record<string, string> = { c1: 'C', c2: 'C', pallone: 'P' }
const world: AutoWorld = {
  place(ref) {
    const name = ref.replace(/^@/, '')
    if (!homes[name]) return null
    return {
      kind: 'piece',
      name,
      home: homes[name],
      ...(name === 'movimenti' ? {} : { single: true })
    }
  },
  hands: () => [],
  random: () => 0,
  pieces: {
    areas: () => [{ x: 0, y: 0, w: 500, h: 500, cx: 250, cy: 250, rotate: 0 }],
    tags: () => [],
    field: () => undefined
  }
}

const card = (id: string, x: number, y: number, w: number): TablePiece =>
  ({
    id,
    name: id,
    kind: 'card',
    cards: [{ set: sets[id], row: 1 }],
    x,
    y,
    w,
    h: w,
    rotate: 0,
    faceUp: true
  }) as TablePiece

const start = (): TableState => ({
  nextId: 10,
  pieces: [
    card('c1', 200, 200, 20),
    card('c2', 300, 120, 20),
    card('pallone', 200, 200, 6),
    {
      id: 'movimenti',
      name: 'movimenti',
      kind: 'counter',
      cards: [{ set: '@counter', row: 1 }],
      x: 0,
      y: 50,
      w: 10,
      h: 10,
      rotate: 0,
      faceUp: true,
      value: 3
    } as TablePiece
  ]
})

const auto = (lines: string[]): ReturnType<typeof newAutomation> => {
  const a = newAutomation('Passaggio')
  for (const l of lines) expect(parseAutoLine(a, l), l).toBe(true)
  return a
}

const play = (s: TableState, steps: { type: string }[]): TableState =>
  steps.reduce((st, b) => applyAction(st, { ...b, n: 0, at: '', by: '' } as TableAction), s)

const at = (s: TableState, id: string): { x: number; y: number } => {
  const p = s.pieces.find((q) => q.id === id)!
  return { x: p.x, y: p.y }
}

describe('move di un pezzo con nome dove sta adesso', () => {
  it('porta il pallone sopra il cestista con nome, ovunque siano', () => {
    const a = auto(['move @pallone to=@c2', 'counter @movimenti -1'])
    const r = runAutomation(a, start(), world, 0)!
    const s = play(start(), r.steps)
    const p = at(s, 'pallone')
    expect(Math.abs(p.x - 300)).toBeLessThan(10)
    expect(Math.abs(p.y - 120)).toBeLessThan(10)
    expect(s.pieces.find((q) => q.id === 'movimenti')!.value).toBe(2)
    // il cestista resta una carta sola: niente mazzo
    expect(s.pieces.find((q) => q.id === 'c2')!.kind).toBe('card')
  })
  it('un pezzo non si sposta sopra se stesso', () => {
    const r = runAutomation(auto(['move @pallone to=@pallone']), start(), world, 0)
    expect(r?.steps ?? []).toEqual([])
  })
})

describe('pick', () => {
  it('si legge e si riscrive', () => {
    const a = auto(['pick @table set=C "A chi passi?"', 'move @pallone to=@this'])
    expect(a.pick).toEqual({ ref: '@table', filters: { set: 'C' }, prompt: 'A chi passi?' })
    const f = lineForm('pick @table set=C "A chi passi?"')!
    expect(f.kind).toBe('pick')
    expect(formLine(f)).toBe('pick @table set=C "A chi passi?"')
    // uno solo per automazione, e non @this
    expect(parseAutoLine(a, 'pick @table')).toBe(false)
    expect(parseAutoLine(newAutomation(''), 'pick @this')).toBe(false)
    expect(parseAutoLine(newAutomation(''), 'pick')).toBe(false)
  })
  it('sceglie fra i pezzi che passano i filtri', () => {
    const a = auto(['pick @table set=C', 'move @pallone to=@this'])
    expect(
      pickCandidates(
        a,
        start(),
        { ...world, pieces: { ...world.pieces!, field: () => undefined } },
        0
      )
        .map((p) => p.id)
        .sort()
    ).toEqual(['c1', 'c2'])
  })
  it('il pezzo scelto è @this', () => {
    const a = auto(['pick @table set=C', 'move @pallone to=@this', 'counter @movimenti -1'])
    const r = runAutomation(a, start(), world, 0, { piece: 'c2' })!
    const s = play(start(), r.steps)
    expect(Math.abs(at(s, 'pallone').x - 300)).toBeLessThan(10)
  })
  it('in rete il pezzo scelto arriva con la pressione', () => {
    expect(parseRequest({ kind: 'press', auto: 'Passaggio', seat: 0, piece: 'c2' })).toEqual({
      kind: 'press',
      auto: 'Passaggio',
      seat: 0,
      piece: 'c2'
    })
  })
  it('in rete la risposta dell’ospite a un pick a catena si legge', () => {
    expect(parseRequest({ kind: 'answer', ask: 'a1', ok: true, piece: 'c3' })).toEqual({
      kind: 'answer',
      ask: 'a1',
      ok: true,
      piece: 'c3'
    })
    // annullata (Esc), o con ok non booleano: vale come annullata
    expect(parseRequest({ kind: 'answer', ask: 'a1', ok: 'yes' })).toEqual({
      kind: 'answer',
      ask: 'a1',
      ok: false
    })
    expect(parseRequest({ kind: 'answer', ok: true })).toBeNull()
  })
})
