import { describe, expect, it } from 'vitest'
import {
  applyTurn,
  nextChoices,
  seatOrder,
  type TableFlow,
  type TurnOp,
  type TurnState
} from '../tableTurns'
import { parseTableSchema, schemaSource } from '../tableSchema'

const flow = (over: Partial<TableFlow> = {}): TableFlow => ({
  order: 'clockwise',
  first: 'random',
  pass: false,
  roundLabel: '',
  maxRounds: null,
  phases: [],
  ...over
})

const run = (f: TableFlow, players: number, ops: TurnOp[]): TurnState | undefined =>
  ops.reduce<TurnState | undefined>((t, op) => applyTurn(f, players, t, op), undefined)

describe('turns', () => {
  it('orders seats from the first player', () => {
    expect(seatOrder(flow(), 4, 2)).toEqual([2, 3, 0, 1])
    expect(seatOrder(flow({ order: 'counterclockwise' }), 4, 2)).toEqual([2, 1, 0, 3])
  })
  it('goes through steps, turns and rounds, and ends after the last round', () => {
    const f = flow({ maxRounds: 2, phases: [{ name: '', mode: 'turn', steps: ['a', 'b'] }] })
    let t = run(f, 2, [{ op: 'start', first: 1 }])
    expect(t).toMatchObject({ round: 1, active: 1, step: 0 })
    t = applyTurn(f, 2, t, { op: 'step' })
    expect(t).toMatchObject({ active: 1, step: 1 })
    t = applyTurn(f, 2, t, { op: 'step' })
    expect(t).toMatchObject({ active: 0, step: 0, round: 1 })
    t = applyTurn(f, 2, t, { op: 'end' })
    expect(t).toMatchObject({ active: 1, round: 2 })
    t = run(f, 2, [
      { op: 'start', first: 0 },
      { op: 'end' },
      { op: 'end' },
      { op: 'end' },
      { op: 'end' }
    ])
    expect(t?.ended).toBe(true)
  })
  it('handles simultaneous and automatic phases', () => {
    const f = flow({
      phases: [
        { name: 'Plan', mode: 'simultaneous', steps: [] },
        { name: 'Upkeep', mode: 'auto', steps: [] },
        { name: 'Act', mode: 'turn', steps: [] }
      ]
    })
    let t = run(f, 3, [{ op: 'start', first: 0 }])
    expect(t).toMatchObject({ phase: 0, active: null })
    t = applyTurn(f, 3, t, { op: 'done', seat: 2 })
    t = applyTurn(f, 3, t, { op: 'done', seat: 0 })
    expect(t?.phase).toBe(0)
    t = applyTurn(f, 3, t, { op: 'done', seat: 1 })
    expect(t).toMatchObject({ phase: 2, active: 0 })
  })
  it('skips players who passed until the round ends', () => {
    const f = flow({ pass: true })
    let t = run(f, 3, [{ op: 'start', first: 0 }, { op: 'pass' }])
    expect(t?.active).toBe(1)
    t = run(f, 3, [{ op: 'start', first: 0 }, { op: 'pass' }, { op: 'end' }, { op: 'end' }])
    expect(t).toMatchObject({ round: 2, active: 0, passed: [] })
  })
  it('lets the administrator correct the position', () => {
    const f = flow({ phases: [{ name: '', mode: 'turn', steps: ['a', 'b', 'c'] }] })
    let t = run(f, 3, [{ op: 'start', first: 0 }])
    t = applyTurn(f, 3, t, { op: 'set', round: 4, phase: 0, step: 2, active: 1 })
    expect(t).toMatchObject({ round: 4, step: 2, active: 1, played: [0] })
    t = applyTurn(f, 3, t, { op: 'end' })
    expect(t).toMatchObject({ round: 4, active: 2 })
  })
})

describe('turn lines in the schema', () => {
  const parse = (text: string): ReturnType<typeof parseTableSchema> => {
    const lines = text.split('\n')
    const starts: number[] = []
    let at = 0
    for (const l of lines) {
      starts.push(at)
      at += l.length + 1
    }
    return parseTableSchema(lines, starts)
  }
  it('reads and writes turns, round, phases and steps', () => {
    const s = parse(
      'players 2-4\nturns first=choose pass=yes\nround "Giro" max=9\nstep "Prendi"\nstep "Gioca"\narea common\n'
    )
    expect(s.bad).toEqual([])
    expect(s.flow).toEqual({
      order: 'clockwise',
      first: 'choose',
      pass: true,
      roundLabel: 'Giro',
      maxRounds: 9,
      phases: [{ name: '', mode: 'turn', steps: ['Prendi', 'Gioca'] }]
    })
    const again = parse(schemaSource(s))
    expect(again.flow).toEqual(s.flow)
    const p = parse('phase "Plan" mode=simultaneous\nphase "Act"\nstep "Move"\nturns order=up')
    expect(p.flow?.phases.map((x) => x.mode)).toEqual(['simultaneous', 'turn'])
    expect(p.bad.length).toBe(1)
    expect(parse(schemaSource(p)).flow).toEqual(p.flow)
  })
})

describe('order chosen at each turn', () => {
  it('asks among who has not played yet, then starts the next round with the chosen one', () => {
    const f = flow({ order: 'choose', phases: [{ name: '', mode: 'turn', steps: ['a', 'b'] }] })
    let t = run(f, 4, [{ op: 'start', first: 0 }])
    // un passo dentro il turno: niente da scegliere
    expect(nextChoices(f, 4, t, { op: 'step' })).toEqual([])
    t = applyTurn(f, 4, t, { op: 'step' })
    expect(nextChoices(f, 4, t, { op: 'step' })).toEqual([1, 2, 3])
    t = applyTurn(f, 4, t, { op: 'end', next: 2 })
    expect(t).toMatchObject({ active: 2, step: 0, round: 1 })
    expect(nextChoices(f, 4, t, { op: 'end' })).toEqual([1, 3])
    t = applyTurn(f, 4, t, { op: 'end', next: 3 })
    // resta solo un giocatore: nessuna domanda
    expect(nextChoices(f, 4, t, { op: 'end' })).toEqual([])
    t = applyTurn(f, 4, t, { op: 'end' })
    expect(t).toMatchObject({ active: 1, round: 1 })
    // fine del giro: il primo del giro nuovo si sceglie tra tutti
    expect(nextChoices(f, 4, t, { op: 'end' })).toEqual([0, 1, 2, 3])
    t = applyTurn(f, 4, t, { op: 'end', next: 3 })
    expect(t).toMatchObject({ active: 3, round: 2 })
    // un posto che ha già giocato non si può scegliere: si va in ordine
    t = applyTurn(f, 4, t, { op: 'end', next: 3 })
    expect(t).toMatchObject({ active: 0, round: 2 })
    expect(nextChoices(flow(), 4, t, { op: 'end' })).toEqual([])
  })
  it('reads and writes turns order=choose', () => {
    const s = parseTableSchema(['turns order=choose', 'step "Play"'], [0])
    expect(s.flow?.order).toBe('choose')
    expect(schemaSource(s)).toContain('turns order=choose')
  })
})

describe('free order and the first player marker', () => {
  it('lets the same player play again until someone ends the round', () => {
    const f = flow({ order: 'free' })
    let t = run(f, 3, [{ op: 'start', first: 0 }])
    expect(nextChoices(f, 3, t, { op: 'end' })).toEqual([0, 1, 2])
    t = applyTurn(f, 3, t, { op: 'end', next: 0 })
    expect(t).toMatchObject({ active: 0, round: 1 })
    t = applyTurn(f, 3, t, { op: 'end', next: 2 })
    expect(t).toMatchObject({ active: 2, round: 1 })
    t = applyTurn(f, 3, t, { op: 'end', next: -1 })
    expect(t).toMatchObject({ round: 2 })
  })
  it('passes the first player marker every round', () => {
    const f = flow({ rotateFirst: true })
    let t = run(f, 3, [{ op: 'start', first: 1 }])
    t = applyTurn(f, 3, t, { op: 'end' })
    t = applyTurn(f, 3, t, { op: 'end' })
    t = applyTurn(f, 3, t, { op: 'end' })
    expect(t).toMatchObject({ round: 2, first: 2, active: 2 })
    for (let k = 0; k < 3; k++) t = applyTurn(f, 3, t, { op: 'end' })
    expect(t).toMatchObject({ round: 3, first: 0, active: 0 })
    // con l'ordine scelto, il round nuovo parte dal segnalino senza chiedere
    const g = flow({ order: 'choose', rotateFirst: true })
    let u = run(g, 2, [{ op: 'start', first: 0 }])
    u = applyTurn(g, 2, u, { op: 'end' })
    expect(nextChoices(g, 2, u, { op: 'end' })).toEqual([])
    u = applyTurn(g, 2, u, { op: 'end' })
    expect(u).toMatchObject({ round: 2, active: 1 })
  })
  it('reads and writes order=free and rotatefirst=yes', () => {
    const s = parseTableSchema(['turns order=free rotatefirst=yes', 'step "Play"'], [0])
    expect(s.flow).toMatchObject({ order: 'free', rotateFirst: true })
    expect(schemaSource(s)).toContain('turns order=free rotatefirst=yes')
  })
  it('reads and writes the first player marker, keeping its case', () => {
    const s = parseTableSchema(['turns rotatefirst=yes marker=@Primo', 'step "Play"'], [0])
    expect(s.flow).toMatchObject({ rotateFirst: true, firstMarker: 'Primo' })
    expect(s.bad).toEqual([])
    expect(schemaSource(s)).toContain('turns rotatefirst=yes marker=@Primo')
    expect(parseTableSchema(['turns marker=@'], [0]).bad.length).toBe(1)
  })
})
