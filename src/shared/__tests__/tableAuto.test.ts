import { describe, expect, it } from 'vitest'
import {
  fillText,
  newAutomation,
  parseAutoLine,
  runAutomation,
  turnEvents,
  type AutoWorld
} from '../tableAuto'
import {
  applyAction,
  replayTable,
  type TableAction,
  type TablePiece,
  type TableState
} from '../table'
import { applyTurn, type TableFlow } from '../tableTurns'

const auto = (lines: string[]): ReturnType<typeof newAutomation> => {
  const a = newAutomation('Test')
  for (const l of lines) expect(parseAutoLine(a, l), l).toBe(true)
  return a
}

const card = (
  id: string,
  x: number,
  y: number,
  rows: number[],
  over: Partial<TablePiece> = {}
): TablePiece => ({
  id,
  kind: rows.length > 1 ? 'deck' : 'card',
  cards: rows.map((row) => ({ set: 'S', row })),
  x,
  y,
  w: 10,
  h: 10,
  rotate: 0,
  faceUp: false,
  ...over
})

const cell = (
  cx: number,
  cy: number
): {
  x: number
  y: number
  w: number
  h: number
  cx: number
  cy: number
  rotate: number
  faceUp: boolean
} => ({
  x: cx - 5,
  y: cy - 5,
  w: 10,
  h: 10,
  cx,
  cy,
  rotate: 0,
  faceUp: true
})

const world: AutoWorld = {
  place(ref) {
    if (ref === '@market') return { kind: 'cells', cells: [cell(0, 0), cell(20, 0), cell(40, 0)] }
    if (ref === '@discard') return { kind: 'zone', box: cell(100, 0) }
    if (ref === '@deck') return { kind: 'piece', name: 'deck', home: { x: 80, y: 0 } }
    return null
  },
  hands: (seat) => [{ name: 'Hand', zone: `hand:${seat}:Hand` }],
  random: () => 0
}

const play = (s: TableState, steps: ReturnType<typeof runAutomation>): TableState =>
  steps!.steps.reduce((x, b) => applyAction(x, { ...b, n: 0, at: '', by: '' } as TableAction), s)

describe('automation lines', () => {
  it('reads triggers, conditions and actions', () => {
    const a = auto([
      'on step.end "Take"',
      'ask',
      'if empty @market > 0',
      'if round >= 2',
      'refill @market from=@deck face=up reshuffle=@discard',
      'deal 2 from=@deck "Hand" each',
      'move @market to=@discard count=1',
      'counter @fame +3',
      'message "Check the awards"',
      'end turn'
    ])
    expect(a.on).toEqual([{ kind: 'step.end', name: 'Take' }])
    expect(a.ask).toBe(true)
    expect(a.conds).toEqual([
      { subject: 'empty', ref: '@market', cmp: '>', value: 0 },
      { subject: 'round', cmp: '>=', value: 2 }
    ])
    expect(a.steps.map((s) => s.verb)).toEqual([
      'refill',
      'deal',
      'move',
      'counter',
      'message',
      'end turn'
    ])
    const b = newAutomation('x')
    for (const bad of [
      'on later',
      'refill market from=@deck',
      'deal x from=@deck',
      'if price > 2',
      'jump'
    ])
      expect(parseAutoLine(b, bad), bad).toBe(false)
  })
})

describe('running automations', () => {
  it('refills empty cells from the deck, face up', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [
        card('d', 80, 0, [1, 2, 3, 4], { name: 'deck' }),
        card('m', 20, 0, [9], { faceUp: true })
      ]
    }
    const run = runAutomation(auto(['refill @market from=@deck']), s, world, 0)
    const after = play(s, run)
    const inMarket = after.pieces.filter((p) => p.y === 0 && p.x <= 40)
    expect(inMarket.map((p) => [p.x, p.faceUp])).toEqual(
      expect.arrayContaining([
        [0, true],
        [20, true],
        [40, true]
      ])
    )
    expect(after.pieces.find((p) => p.id === 'd')?.cards.length).toBe(2)
  })
  it('shuffles the discards back when the deck runs out', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [
        card('d', 80, 0, [1], { name: 'deck' }),
        card('x1', 100, 0, [5], { faceUp: true }),
        card('x2', 101, 1, [6], { faceUp: true })
      ]
    }
    const run = runAutomation(auto(['refill @market from=@deck reshuffle=@discard']), s, world, 0)
    const after = play(s, run)
    expect(after.pieces.filter((p) => p.x <= 40 && p.y === 0)).toHaveLength(3)
    expect(after.pieces.filter((p) => p.x === 100)).toHaveLength(0)
  })
  it('makes a new deck from the discards when it shuffles an empty deck', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [card('x1', 100, 0, [5], { faceUp: true }), card('x2', 101, 1, [6], { faceUp: true })]
    }
    expect(runAutomation(auto(['shuffle @deck']), s, world, 0)?.steps ?? []).toHaveLength(0)
    const after = play(s, runAutomation(auto(['shuffle @deck reshuffle=@discard']), s, world, 0))
    expect(after.pieces.filter((p) => p.x === 100)).toHaveLength(0)
    expect(after.pieces.find((p) => p.name === 'deck')?.cards).toHaveLength(2)
  })
  it('skips when a condition is false and deals into hands', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [card('d', 80, 0, [1, 2, 3], { name: 'deck' })],
      players: 2
    }
    expect(runAutomation(auto(['if empty @market = 0', 'log "x"']), s, world, 0)).toBeNull()
    const after = play(s, runAutomation(auto(['deal 1 from=@deck each']), s, world, 1))
    expect(after.pieces.filter((p) => p.zone).map((p) => p.zone)).toEqual([
      'hand:1:Hand',
      'hand:0:Hand'
    ])
  })
  it('checks the variants chosen for the game', () => {
    const s: TableState = { nextId: 10, pieces: [], players: 2 }
    const w: AutoWorld = { ...world, variant: (n) => n === 'Esperta' }
    expect(runAutomation(auto(['if variant "Esperta"', 'log "x"']), s, w, 0)).not.toBeNull()
    expect(runAutomation(auto(['if variant "Base"', 'log "x"']), s, w, 0)).toBeNull()
    expect(runAutomation(auto(['if variant "Base" = 0', 'log "x"']), s, w, 0)).not.toBeNull()
    expect(parseAutoLine(newAutomation('x'), 'if variant')).toBe(false)
  })
  it('locks, rotates and unlocks every piece of a place', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [card('a', 0, 0, [1]), card('b', 20, 0, [2]), card('far', 300, 0, [3])]
    }
    const locked = play(s, runAutomation(auto(['lock @market', 'rotate @market -90']), s, world, 0))
    const row = (id: string): TablePiece => locked.pieces.find((p) => p.id === id)!
    expect(['a', 'b', 'far'].map((id) => [id, !!row(id).locked, row(id).rotate])).toEqual([
      ['a', true, 270],
      ['b', true, 270],
      ['far', false, 0]
    ])
    const open = play(locked, runAutomation(auto(['unlock @market']), locked, world, 0))
    expect(open.pieces.every((p) => !p.locked)).toBe(true)
  })
  it('locks only the pieces that pass the filters, anywhere on the table', () => {
    const s: TableState = {
      nextId: 10,
      pieces: [
        card('a', 0, 0, [1], { faceUp: true }),
        card('b', 20, 0, [2]),
        card('far', 300, 0, [1], { faceUp: true })
      ]
    }
    const w: AutoWorld = {
      ...world,
      pieces: {
        areas: () => [],
        field: (c, col) => (col === 'tipo' ? (c.row === 1 ? 'Sponsor' : 'Altro') : undefined),
        tags: () => []
      }
    }
    const locked = (lines: string[]): string[] =>
      play(s, runAutomation(auto(lines), s, w, 0))
        .pieces.filter((p) => p.locked)
        .map((p) => p.id)
        .sort()
    expect(locked(['lock @market tipo=Sponsor'])).toEqual(['a'])
    expect(locked(['lock @table tipo=Sponsor'])).toEqual(['a', 'far'])
    expect(locked(['lock @table face=down'])).toEqual(['b'])
    expect(locked(['lock @table tipo="Sponsor"'])).toEqual(['a', 'far'])
  })
  it('replays the automation as one action', () => {
    const s: TableState = { nextId: 10, pieces: [card('d', 80, 0, [1, 2, 3, 4], { name: 'deck' })] }
    const run = runAutomation(auto(['refill @market from=@deck']), s, world, 0)!
    const end = replayTable(s, [
      { n: 1, at: '', by: '', type: 'auto', id: '', name: 'Test', steps: run.steps }
    ])
    expect(end.pieces).toHaveLength(4)
  })
})

describe('turn events', () => {
  it('lists the moments between two points of the game', () => {
    const f: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: '',
      maxRounds: 2,
      phases: [{ name: '', mode: 'turn', steps: ['Take', 'Play'] }]
    }
    const t0 = applyTurn(f, 2, undefined, { op: 'start', first: 0 })
    expect(turnEvents(f, undefined, t0).map((e) => e.kind)).toEqual([
      'game.start',
      'round.start',
      'turn.start',
      'step.start'
    ])
    const t1 = applyTurn(f, 2, t0, { op: 'step' })
    expect(turnEvents(f, t0, t1)).toEqual([
      { kind: 'step.end', name: 'Take', seat: 0 },
      { kind: 'step.start', name: 'Play', seat: 0 }
    ])
    const t2 = applyTurn(f, 2, applyTurn(f, 2, t1, { op: 'end' }), { op: 'end' })
    expect(turnEvents(f, applyTurn(f, 2, t1, { op: 'end' }), t2).map((e) => e.kind)).toEqual([
      'step.end',
      'turn.end',
      'round.end',
      'round.start',
      'turn.start',
      'step.start'
    ])
  })
})

describe('turn state survives piece actions', () => {
  it('keeps flow and turn after taking a card', () => {
    const f: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: '',
      maxRounds: null,
      phases: []
    }
    const s: TableState = {
      nextId: 5,
      pieces: [card('d', 0, 0, [1, 2, 3])],
      flow: f,
      players: 2,
      turn: applyTurn(f, 2, undefined, { op: 'start', first: 0 })
    }
    const after = applyAction(s, { n: 1, at: '', by: '', type: 'take', id: 'd', x: 50, y: 0 })
    expect(after.turn).toBe(s.turn)
    expect(after.flow).toBe(f)
  })
})

describe('named counters', () => {
  it('reads and writes name= on a counter and changes it', async () => {
    const { parseTableSchema, schemaSource } = await import('../tableSchema')
    const s = parseTableSchema(['counter 0,0 name=punti value=2 "Punti"'], [0])
    expect(s.areas[0].tokens[0].name).toBe('punti')
    expect(schemaSource(s)).toContain('counter 0,0 name=punti value=2 "Punti"')
    const st: TableState = {
      pieces: [{ ...card('c1', 0, 0, [0]), kind: 'counter', name: 'punti', value: 2 }],
      nextId: 2
    } as TableState
    const w: AutoWorld = {
      ...world,
      place: (ref) => (ref === '@punti' ? { kind: 'piece', name: 'punti' } : null)
    }
    const run = runAutomation(auto(['counter @punti +3']), st, w, 0)
    expect(play(st, run).pieces[0].value).toBe(5)
  })
})

describe('auto phases', () => {
  it('fire phase.start and phase.end even though they pass at once', () => {
    const flow: TableFlow = {
      order: 'clockwise',
      first: 0,
      pass: false,
      roundLabel: '',
      maxRounds: null,
      phases: [
        { name: 'Income', mode: 'auto', steps: [] },
        { name: 'Actions', mode: 'turn', steps: [] }
      ]
    } as unknown as TableFlow
    const t0 = applyTurn(flow, 2, undefined, { op: 'start', first: 0 })
    const start = turnEvents(flow, undefined, t0).map((e) => `${e.kind} ${e.name ?? ''}`)
    expect(start).toContain('phase.start Income')
    const t1 = applyTurn(flow, 2, t0, { op: 'end' })
    const t2 = applyTurn(flow, 2, t1, { op: 'end' })
    const next = turnEvents(flow, t1, t2).map((e) => `${e.kind} ${e.name ?? ''}`)
    expect(next).toContain('round.start ')
    expect(next).toContain('phase.end Income')
  })
})

describe('block', () => {
  it('stops leaving a step while the condition holds', async () => {
    const { blockedBy } = await import('../tableAuto')
    const a = auto(['on step.end "Check"', 'if hand > 1', 'block "{player}: too many cards"'])
    const hand = (n: number): TableState =>
      ({
        pieces: Array.from({ length: n }, (_, k) => ({
          ...card(`h${k}`, 0, 0, [k], { faceUp: true }),
          zone: 'hand:0:Hand'
        })),
        nextId: 9
      }) as unknown as TableState
    const w: AutoWorld = { ...world, seatName: () => 'Luca' }
    const ev = [{ kind: 'step.end' as const, name: 'Check', seat: 0 }]
    expect(blockedBy([a], ev, hand(3), w)).toBe('Luca: too many cards')
    expect(blockedBy([a], ev, hand(1), w)).toBeNull()
    expect(blockedBy([a], [{ kind: 'step.start', name: 'Check', seat: 0 }], hand(3), w)).toBeNull()
  })
})

describe('buttons', () => {
  it('reads and writes a button line', async () => {
    const { parseTableSchema, schemaSource } = await import('../tableSchema')
    const line = 'button 10,20 "Draw 2" run "Draw two" size=40x12 who=active key=D when "Draw"'
    const s = parseTableSchema([line], [0])
    expect(s.bad).toEqual([])
    const b = s.areas[0].buttons![0]
    expect(b).toMatchObject({
      x: 10,
      y: 20,
      w: 40,
      h: 12,
      run: 'Draw two',
      who: 'active',
      key: 'D'
    })
    expect(b.when).toBe('Draw')
    expect(schemaSource(s)).toContain(line)
    expect(parseTableSchema(['button 0,0 "No run"'], [0]).bad.length).toBe(1)
  })
})

describe('seat placeholders', () => {
  it('keeps {seat} and {color} in player area lines', async () => {
    const { parseTableSchema, schemaSource } = await import('../tableSchema')
    const lines = ['area player "A"', 'card Plance/{seat} 0,0', 'piece cube:{color} 10,10']
    const s = parseTableSchema(lines, [0, 20, 50])
    expect(s.bad).toEqual([])
    expect(s.areas[0].tokens[0].ref).toBe('@cube:{color}')
    expect(schemaSource(s)).toContain('piece cube:{color} 10,10')
  })

  it('fills the fields of message texts', () => {
    const flow: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: 'Giro',
      maxRounds: null,
      phases: [{ name: 'Gioco', mode: 'turn', steps: ['Prendi', 'Gioca'] }]
    }
    const s: TableState = {
      pieces: [
        card('c', 0, 0, [1], { kind: 'counter', name: 'oro', value: 7 } as Partial<TablePiece>)
      ],
      nextId: 2,
      players: 3,
      flow,
      turn: {
        round: 4,
        phase: 0,
        step: 1,
        active: 0,
        first: 0,
        played: [],
        passed: [],
        done: [],
        ended: false
      }
    } as TableState
    const w: AutoWorld = {
      ...world,
      place: (ref) => (ref === '@oro' ? { kind: 'piece', name: 'oro' } : null),
      seatName: (n) => `G${n + 1}`,
      variable: (n) => (n === 'gioco' ? 'Rising Stars' : undefined)
    }
    expect(
      fillText(
        '{gioco}: giro {round} di {players}, {phase}/{step}, {player} ha {@oro} {boh}',
        s,
        w,
        1
      )
    ).toBe('Rising Stars: giro 4 di 3, Gioco/Gioca, G2 ha 7 {boh}')
  })
})

describe('placed', () => {
  it('counts the cards that entered a place since the step began', async () => {
    const { blockedBy } = await import('../tableAuto')
    const f: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: '',
      maxRounds: null,
      phases: []
    }
    const a = auto(['on step.end', 'if placed @market < 1', 'block "Play a card"'])
    const ev = [{ kind: 'step.end' as const, seat: 0 }]
    const act = (s: TableState, b: Record<string, unknown>): TableState =>
      applyAction(s, { n: 0, at: '', by: '', id: '', ...b } as TableAction)
    let s: TableState = {
      nextId: 5,
      pieces: [card('a', 0, 0, [1], { faceUp: true }), card('b', 200, 0, [2], { faceUp: true })],
      flow: f,
      players: 2
    }
    s = act(s, { type: 'turn', op: 'start', first: 0 })
    // a card already in the market at the start of the step does not count
    expect(blockedBy([a], ev, s, world)).toBe('Play a card')
    s = act(s, { type: 'move', id: 'b', x: 20, y: 0 })
    expect(blockedBy([a], ev, s, world)).toBeNull()
    // next player's turn: a new step, nothing placed yet
    s = act(s, { type: 'turn', op: 'end' })
    expect(blockedBy([a], [{ kind: 'step.end' as const, seat: 1 }], s, world)).toBe('Play a card')
  })
})

describe('placed since', () => {
  it('counts the cards placed since the turn began, across steps', async () => {
    const { blockedBy } = await import('../tableAuto')
    const f: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: '',
      maxRounds: null,
      phases: [{ name: 'Gioco', mode: 'turn', steps: ['Prendi', 'Gioca'] }]
    }
    const step = auto(['on step.end', 'if placed @market != 1', 'block "x"'])
    const turn = auto(['on step.end', 'if placed @market since=turn != 1', 'block "x"'])
    expect(turn.conds[0].since).toBe('turn')
    const ev = [{ kind: 'step.end' as const, seat: 0 }]
    const act = (s: TableState, b: Record<string, unknown>): TableState =>
      applyAction(s, { n: 0, at: '', by: '', id: '', ...b } as TableAction)
    let s: TableState = {
      nextId: 5,
      pieces: [card('b', 200, 0, [2], { faceUp: true })],
      flow: f,
      players: 2
    }
    s = act(s, { type: 'turn', op: 'start', first: 0 })
    // the card goes into the market in the first step
    s = act(s, { type: 'move', id: 'b', x: 20, y: 0 })
    s = act(s, { type: 'turn', op: 'step' })
    expect(blockedBy([step], ev, s, world)).toBe('x')
    expect(blockedBy([turn], ev, s, world)).toBeNull()
    const game = auto(['on step.end', 'if placed @market since=game != 1', 'block "x"'])
    expect(blockedBy([game], ev, s, world)).toBeNull()
  })
})

describe('calculated values in conditions', () => {
  it('compares with a calculation using the round', async () => {
    const { blockedBy } = await import('../tableAuto')
    const a = auto(['on step.end', 'if count @market < 1 + {round}', 'block "Play a card"'])
    expect(a.conds[0].expr).toBe('1 + {round}')
    const f: TableFlow = {
      order: 'clockwise',
      first: 1,
      pass: false,
      roundLabel: '',
      maxRounds: null,
      phases: []
    }
    let s: TableState = {
      nextId: 5,
      pieces: [card('a', 0, 0, [1], { faceUp: true }), card('b', 200, 0, [2], { faceUp: true })],
      flow: f,
      players: 1
    }
    s = applyAction(s, {
      n: 0,
      at: '',
      by: '',
      id: '',
      type: 'turn',
      op: 'start',
      first: 0
    } as TableAction)
    const ev = [{ kind: 'step.end' as const, seat: 0 }]
    expect(blockedBy([a], ev, s, world)).toBe('Play a card')
    s = applyAction(s, { n: 0, at: '', by: '', type: 'move', id: 'b', x: 20, y: 0 })
    expect(blockedBy([a], ev, s, world)).toBeNull()
    const b = auto(['on step.end', 'if players >= =MAX(2; {seat})', 'block "x"'])
    expect(blockedBy([b], ev, s, world)).toBeNull()
  })
})

describe('blocks after a checked end', () => {
  it('says nothing when the end was already checked', () => {
    const a = auto(['on step.end', 'if round >= 0', 'block "Stop"'])
    const s = { nextId: 1, pieces: [] } as unknown as TableState
    expect(runAutomation(a, s, world, 0)?.messages).toEqual(['Stop'])
    expect(runAutomation(a, s, world, 0, { skipBlocks: true })?.messages).toEqual([])
  })
})

describe('card fields', () => {
  it('pays the cost of the card that entered: counter @coins -{card.cost}', async () => {
    const { placeEvents } = await import('../tableAuto')
    const coins = { ...card('m', 200, 200, [0]), kind: 'counter', name: 'coins', value: 10 }
    const w: AutoWorld = {
      ...world,
      place: (ref) =>
        ref === '@coins' ? { kind: 'piece', name: 'coins' } : world.place(ref, null),
      pieces: {
        areas: () => [],
        tags: () => [],
        field: (c, col) => (col === 'cost' ? String(c.row * 2) : undefined)
      }
    }
    const a = auto(['on enter @market', 'counter @coins -{card.cost}', 'log "Paid {card.cost}"'])
    const before: TableState = {
      pieces: [coins, card('c', 300, 300, [3])],
      nextId: 9
    } as TableState
    const after = applyAction(before, { type: 'move', id: 'c', x: 0, y: 0, n: 1, at: '', by: '' })
    const [ev] = placeEvents([a], before, after, w, 1, 0)
    expect(ev.card).toEqual({ set: 'S', row: 3 })
    const run = runAutomation(a, after, w, 0, { card: ev.card })
    expect(play(after, run).pieces.find((p) => p.id === 'm')!.value).toBe(4)
    expect(run!.logs).toEqual(['Paid 6'])
    // senza carta il campo resta com'è e il segnalino non cambia
    expect(runAutomation(auto(['counter @coins -{card.cost}']), after, w, 0)!.steps).toEqual([])
    expect(fillText('{card.cost}', after, w, 0)).toBe('{card.cost}')
  })
})

describe('filters in conditions', () => {
  it('if count @area set=meeple > 5 counts only those pieces, generic pieces and supplies too', () => {
    const area = { x: -10, y: -10, w: 200, h: 200, cx: 90, cy: 90, rotate: 0 }
    const w: AutoWorld = {
      ...world,
      pieces: {
        areas: (seat) => (seat === 0 ? [area] : []),
        tags: () => [],
        field: () => undefined
      }
    }
    const meeple = (id: string, x: number): TablePiece =>
      ({ ...card(id, x, 0, [1]), cards: [{ set: 'meeple', row: 1 }] }) as TablePiece
    const s: TableState = {
      pieces: [
        meeple('m1', 0),
        meeple('m2', 20),
        card('sp', 40, 0, [1, 2, 3]),
        { ...card('cu', 60, 0, [1]), cards: [{ set: '@cube:red', row: 0 }] },
        {
          ...card('su', 80, 0, [1]),
          kind: 'supply',
          count: 4,
          cards: [{ set: '@cube:red', row: 0 }]
        },
        { ...card('ct', 100, 0, [0]), kind: 'counter', value: 3 },
        meeple('far', 500)
      ],
      nextId: 9
    } as TableState
    const ok = (line: string): boolean => {
      const a = auto([line])
      return (
        runAutomation({ ...a, steps: [{ verb: 'log', text: 'x', opts: {} }] }, s, w, 0) !== null
      )
    }
    expect(ok('if count @area set=meeple = 2')).toBe(true)
    expect(ok('if count @area set=meeple > 2')).toBe(false)
    // carte 3 + 2 meeple + cubetto + 4 della riserva; il segnalino no
    expect(ok('if count @area = 10')).toBe(true)
    expect(ok('if count @area shape=cube = 5')).toBe(true)
    expect(ok('if count @table set=meeple = 3')).toBe(true)
    expect(ok('if count @market set=meeple = 2')).toBe(true)
    // filtri solo dove contano pezzi
    expect(parseAutoLine(newAutomation('x'), 'if round set=meeple > 1')).toBe(false)
  })
})
