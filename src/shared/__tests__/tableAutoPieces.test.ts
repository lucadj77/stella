import { describe, expect, it } from 'vitest'
import {
  newAutomation,
  parseAutoLine,
  placeEvents,
  runAutomation,
  triggered,
  type AutoBox,
  type AutoWorld,
  type Automation
} from '../tableAuto'
import { lineForm, formLine } from '../tableAutoForm'
import { applyAction, type TableAction, type TablePiece, type TableState } from '../table'
import { parseTableSchema, schemaSource } from '../tableSchema'

// un tavolo di prova: una griglia di due caselle 10x10 (da 0,0), riserve di star (una per tipo e
// una dorata), un segnalino. Le produzioni (set P) dicono quale attore vogliono; le star (set M)
// hanno un tipo
const box = (x: number, y: number, w = 10, h = 10): AutoBox => ({
  x,
  y,
  w,
  h,
  cx: x + w / 2,
  cy: y + h / 2,
  rotate: 0
})

const data: Record<string, Record<string, string>> = {
  'P/1': { actor: 'drama' },
  'P/2': { actor: 'comic' },
  'M/1': { type: 'drama' },
  'M/2': { type: 'comic' },
  'M/3': { type: 'gold' }
}

const world: AutoWorld = {
  place(ref) {
    const name = ref.replace(/^@/, '')
    if (name === 'grid') return { kind: 'cells', cells: [box(0, 0), box(20, 0)] }
    if (name.startsWith('star-') || name === 'turned')
      return { kind: 'piece', name, home: { x: 100, y: 0 } }
    return null
  },
  hands: () => [],
  random: () => 0,
  pieces: {
    areas: () => [box(-10, -10, 90, 90)],
    tags: () => [],
    field: (c, col) => data[`${c.set}/${c.row}`]?.[col]
  }
}

const piece = (id: string, set: string, row: number, over: Partial<TablePiece>): TablePiece =>
  ({
    id,
    kind: 'card',
    cards: [{ set, row }],
    x: 0,
    y: 0,
    w: 10,
    h: 10,
    rotate: 0,
    faceUp: true,
    ...over
  }) as TablePiece

const supply = (name: string, row: number, y: number, count: number): TablePiece =>
  piece(name, 'M', row, { kind: 'supply', name, x: 100, y, w: 3, h: 3, count })

const start = (): TableState => ({
  nextId: 50,
  pieces: [
    piece('c1', 'P', 1, { x: 5, y: 5 }),
    piece('c2', 'P', 2, { x: 25, y: 5 }),
    supply('star-drama', 1, 0, 5),
    supply('star-comic', 2, 20, 5),
    supply('star-gold', 3, 40, 2)
  ]
})

const auto = (lines: string[]): Automation => {
  const a = newAutomation('Test')
  for (const l of lines) expect(parseAutoLine(a, l), l).toBe(true)
  a.lines = lines
  return a
}

const act = (s: TableState, b: Record<string, unknown>): TableState =>
  applyAction(s, { ...b, n: 0, at: '', by: '' } as unknown as TableAction)

/** Una mossa, poi le automazioni che fa scattare (come il tavolo, senza catene) */
function move(
  s: TableState,
  autos: Automation[],
  b: Record<string, unknown>
): { st: TableState; messages: string[] } {
  const after = act(s, b)
  const messages: string[] = []
  let st = after
  for (const ev of placeEvents(autos, s, after, world, 1, 0))
    for (const a of triggered(autos, [ev][0])) {
      const run = runAutomation(a, st, world, 0, { card: ev.card, piece: ev.piece })
      if (!run) continue
      messages.push(...run.messages)
      st = run.steps.reduce((x, y) => act(x, y as unknown as Record<string, unknown>), st)
    }
  return { st, messages }
}

const count = (s: TableState, name: string): number | null | undefined =>
  s.pieces.find((p) => p.name === name && p.kind === 'supply')?.count

const on = (s: TableState, id: string): string[] => {
  const t = s.pieces.find((p) => p.id === id)!
  return s.pieces
    .filter((p) => p.id !== id && p.kind === 'card' && p.w < t.w && Math.abs(p.x - t.x) <= 5)
    .map((p) => data[`${p.cards[0].set}/${p.cards[0].row}`].type)
}

const star = [
  'on flip @grid set=P face=down',
  'if count @this type={card.actor} > 0',
  'if count @area type=gold < 2',
  'move @this type={card.actor} to=@star-{card.actor}',
  'take 1 from=@star-gold to=@this',
  'message "Oscar for {card.actor}"',
  'else if count @this type={card.actor} > 0',
  'message "No more Oscars"',
  'else',
  'take 1 from=@star-{card.actor} to=@this'
]

describe('on flip, @this and supplies', () => {
  it('reads on flip with filters and a step, else and else if', () => {
    const a = auto([...star.slice(0, 1), 'on flip @grid step "Stage"', ...star.slice(1)])
    expect(a.on).toEqual([
      { kind: 'flip', ref: '@grid', filters: { set: 'P', face: 'down' } },
      { kind: 'flip', ref: '@grid', step: 'Stage' }
    ])
    expect(a.conds).toHaveLength(2)
    expect(a.steps.map((x) => x.verb)).toEqual(['move', 'move', 'message'])
    expect(a.alts).toHaveLength(2)
    expect(a.alts![0].conds).toHaveLength(1)
    expect(a.alts![1].conds).toHaveLength(0)
    expect(a.alts![1].steps[0]).toMatchObject({ verb: 'move', ref: '@star-{card.actor}', n: 1 })
    const b = newAutomation('x')
    for (const bad of [
      'on counter @x set=P',
      'on flip @grid step',
      'on flip @grid "Stage"',
      'on flip @star-{card.actor}',
      'else move @x to=@y',
      'take 0 from=@x to=@y',
      'take 1 to=@y'
    ])
      expect(parseAutoLine(b, bad), bad).toBe(false)
  })

  it('a flipped production takes a star of its actor, then an Oscar with a second one', () => {
    const autos = [auto(star)]
    let { st } = move(start(), autos, { type: 'flip', id: 'c1' })
    expect(on(st, 'c1')).toEqual(['drama'])
    expect(count(st, 'star-drama')).toBe(4)
    // girata di nuovo (scoperta: niente), poi coperta: c'è già una drammatica, quindi Oscar
    st = act(st, { type: 'flip', id: 'c1' })
    const r = move(st, autos, { type: 'flip', id: 'c1' })
    expect(on(r.st, 'c1')).toEqual(['gold'])
    expect(count(r.st, 'star-drama')).toBe(5)
    expect(count(r.st, 'star-gold')).toBe(1)
    expect(r.messages).toEqual(['Oscar for drama'])
  })

  it('else if: no Oscar with two gold stars in the area', () => {
    const autos = [auto(star)]
    const s = start()
    s.pieces.push(
      piece('g1', 'M', 3, { x: 60, y: 60, w: 3, h: 3 }),
      piece('g2', 'M', 3, { x: 70, y: 60, w: 3, h: 3 }),
      piece('d1', 'M', 1, { x: 5, y: 5, w: 3, h: 3 })
    )
    const r = move(s, autos, { type: 'flip', id: 'c1' })
    expect(r.messages).toEqual(['No more Oscars'])
    expect(on(r.st, 'c1')).toEqual(['drama'])
    expect(count(r.st, 'star-gold')).toBe(2)
  })

  it('flip events: only cards already there that changed face and pass the filters', () => {
    const a = auto(['on flip @grid set=P face=down', 'log "x"'])
    const s = start()
    // girata scoperta: il filtro face=down non passa
    const down = act(s, { type: 'flip', id: 'c1' })
    expect(placeEvents([a], s, down, world, 1, 0)).toMatchObject([
      { kind: 'flip', piece: 'c1', card: { set: 'P', row: 1 } }
    ])
    expect(placeEvents([a], down, act(down, { type: 'flip', id: 'c1' }), world, 1, 0)).toEqual([])
    // una carta che arriva già coperta non è stata voltata lì
    const t: TableState = {
      ...s,
      pieces: [...s.pieces, piece('c3', 'P', 1, { x: 300, y: 300 })]
    }
    const moved = act(act(t, { type: 'flip', id: 'c3' }), { type: 'move', id: 'c3', x: 25, y: 25 })
    expect(placeEvents([a], t, moved, world, 1, 0)).toEqual([])
  })

  it('step "…": only during that step', () => {
    const a = auto(['on flip @grid step "Stage"', 'log "x"'])
    const s: TableState = {
      ...start(),
      flow: {
        order: 'clockwise',
        first: 1,
        pass: false,
        roundLabel: 'Round',
        maxRounds: 9,
        phases: [{ name: 'Turn', mode: 'turn', steps: ['Take', 'Stage'] }]
      },
      turn: {
        round: 1,
        phase: 0,
        step: 0,
        active: 0,
        first: 0,
        played: [],
        passed: [],
        done: [],
        ended: false
      }
    }
    expect(placeEvents([a], s, act(s, { type: 'flip', id: 'c1' }), world, 1, 0)).toEqual([])
    const st = { ...s, turn: { ...s.turn!, step: 1 } }
    expect(placeEvents([a], st, act(st, { type: 'flip', id: 'c1' }), world, 1, 0)).toHaveLength(1)
  })

  it('two automations on the same place with different filters fire separately', () => {
    const a = auto(['on flip @grid set=P face=down', 'log "a"'])
    const b = auto(['on flip @grid face=up', 'log "b"'])
    const s = start()
    const evs = placeEvents([a, b], s, act(s, { type: 'flip', id: 'c1' }), world, 1, 0)
    expect(evs).toHaveLength(1)
    expect(triggered([a, b], evs[0])).toEqual([a])
  })

  it('move to a supply puts the piece back into it; filters on the source', () => {
    const s = start()
    s.pieces.push(
      piece('d1', 'M', 1, { x: 5, y: 5, w: 3, h: 3 }),
      piece('k1', 'M', 2, { x: 4, y: 5, w: 3, h: 3 })
    )
    const a = auto(['move @this type=drama to=@star-drama'])
    const run = runAutomation(a, s, world, 0, { piece: 'c1' })!
    const after = run.steps.reduce((x, y) => act(x, y as unknown as Record<string, unknown>), s)
    expect(count(after, 'star-drama')).toBe(6)
    expect(after.pieces.find((p) => p.id === 'd1')).toBeUndefined()
    expect(after.pieces.find((p) => p.id === 'k1')).toBeDefined()
    // move dalle caselle con un filtro: solo le star comiche, e senza @this niente
    const b = auto(['move @grid type=comic to=@star-comic'])
    const r2 = runAutomation(b, s, world, 0)!
    const after2 = r2.steps.reduce((x, y) => act(x, y as unknown as Record<string, unknown>), s)
    expect(count(after2, 'star-comic')).toBe(6)
    expect(after2.pieces.find((p) => p.id === 'c1')).toBeDefined()
    expect(runAutomation(auto(['move @this to=@star-drama']), s, world, 0)!.steps).toEqual([])
  })
})

describe('the guided editor', () => {
  it('keeps filters, step, else and else if', () => {
    for (const line of [
      'on flip @grid set=P face=down step "Stage"',
      'else',
      'else if count @this type={card.actor} > 0',
      'move @this to=@star-{card.actor} type={card.actor}'
    ])
      expect(formLine(lineForm(line)!), line).toBe(line)
    expect(formLine(lineForm('take 1 from=@star-gold to=@this')!)).toBe(
      'move @star-gold to=@this count=1'
    )
  })
})

describe('hidden counters', () => {
  it('reads and writes `counter … hidden`', () => {
    const text = ['players 1-2', '', 'area common "C"', 'counter 10,10 name=turned hidden'].join(
      '\n'
    )
    const lines = text.split('\n')
    const s = parseTableSchema(
      lines,
      lines.map((_, k) => k)
    )
    expect(s.areas[0].tokens[0]).toMatchObject({ kind: 'counter', name: 'turned', hidden: true })
    expect(schemaSource(s)).toContain('counter 10,10 name=turned hidden')
  })
})
