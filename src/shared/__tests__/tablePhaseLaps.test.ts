import { describe, expect, it } from 'vitest'
import {
  newAutomation,
  parseAutoLine,
  placeEvents,
  triggered,
  turnEvents,
  type AutoBox,
  type AutoWorld
} from '../tableAuto'
import { applyAction, type TablePiece, type TableState } from '../table'
import { parseTableSchema, flowLines } from '../tableSchema'
import { applyTurn, nextChoices, type TableFlow, type TurnOp, type TurnState } from '../tableTurns'
import { lineForm, formLine } from '../tableAutoForm'
import { tableProblems } from '../tableCheck'
import { wizardFlowDefaults, wizardTable, type WizardSet } from '../tableWizard'

// Porta Portese: tre giri di piazzamento, tre giri di ripresa al contrario, poi tutti insieme
const portaPortese: TableFlow = {
  order: 'clockwise',
  first: 1,
  pass: false,
  roundLabel: '',
  maxRounds: null,
  phases: [
    { name: 'Piazza', mode: 'turn', steps: [], laps: 3 },
    { name: 'Riprendi', mode: 'turn', steps: [], laps: 3, order: 'reverse' },
    { name: 'Mercato', mode: 'simultaneous', steps: [] }
  ]
}

const run = (f: TableFlow, players: number, ops: TurnOp[]): TurnState | undefined =>
  ops.reduce<TurnState | undefined>((t, op) => applyTurn(f, players, t, op), undefined)

describe('phases with laps and their own order', () => {
  it('goes around three times, then three times from the last to the first', () => {
    let t = run(portaPortese, 3, [{ op: 'start', first: 0 }])
    const seen: [number, number | null, number][] = []
    for (let k = 0; k < 18; k++) {
      seen.push([t!.phase, t!.active, t!.lap ?? 0])
      t = applyTurn(portaPortese, 3, t, { op: 'end' })
    }
    expect(seen.slice(0, 9).map((x) => x[1])).toEqual([0, 1, 2, 0, 1, 2, 0, 1, 2])
    expect(seen.slice(0, 9).map((x) => x[2])).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2])
    expect(seen.slice(9).every((x) => x[0] === 1)).toBe(true)
    expect(seen.slice(9).map((x) => x[1])).toEqual([2, 1, 0, 2, 1, 0, 2, 1, 0])
    // poi la fase di tutti insieme
    expect(t).toMatchObject({ phase: 2, active: null, round: 1 })
    t = applyTurn(portaPortese, 3, t, { op: 'done', seat: 0 })
    t = applyTurn(portaPortese, 3, t, { op: 'done', seat: 1 })
    t = applyTurn(portaPortese, 3, t, { op: 'done', seat: 2 })
    expect(t).toMatchObject({ round: 2, phase: 0, active: 0, lap: 0 })
  })
  it('repeats a simultaneous phase and turns counterclockwise in one phase only', () => {
    const f: TableFlow = {
      ...portaPortese,
      phases: [
        { name: 'A', mode: 'simultaneous', steps: [], laps: 2 },
        { name: 'B', mode: 'turn', steps: [], order: 'counterclockwise' }
      ]
    }
    let t = run(f, 3, [{ op: 'start', first: 1 }])
    for (const s of [0, 1, 2]) t = applyTurn(f, 3, t, { op: 'done', seat: s })
    expect(t).toMatchObject({ phase: 0, lap: 1, done: [] })
    for (const s of [0, 1, 2]) t = applyTurn(f, 3, t, { op: 'done', seat: s })
    expect(t).toMatchObject({ phase: 1, active: 1 })
    t = applyTurn(f, 3, t, { op: 'end' })
    expect(t!.active).toBe(0)
    t = applyTurn(f, 3, t, { op: 'end' })
    expect(t!.active).toBe(2)
  })
  it('lets the player choose again in a new lap', () => {
    const f: TableFlow = {
      ...portaPortese,
      order: 'choose',
      phases: [{ name: 'Piazza', mode: 'turn', steps: [], laps: 2 }]
    }
    let t = run(f, 2, [{ op: 'start', first: 0 }])
    t = applyTurn(f, 2, t, { op: 'end' })
    expect(t).toMatchObject({ active: 1, lap: 0 })
    // l'ultimo del giro: si sceglie chi apre il giro dopo
    expect(nextChoices(f, 2, t, { op: 'end' })).toEqual([0, 1])
  })
  it('marks a new lap as a new turn, with the name of the phase', () => {
    const f: TableFlow = { ...portaPortese, phases: [portaPortese.phases[0]] }
    const t0 = run(f, 1, [{ op: 'start', first: 0 }])
    const t1 = applyTurn(f, 1, t0, { op: 'end' })
    expect(t1).toMatchObject({ active: 0, lap: 1 })
    expect(turnEvents(f, t0, t1)).toEqual([
      { kind: 'turn.end', name: 'Piazza', seat: 0 },
      { kind: 'turn.start', name: 'Piazza', seat: 0 }
    ])
    const a = newAutomation('x')
    parseAutoLine(a, 'on turn.start "Piazza"')
    const b = newAutomation('y')
    parseAutoLine(b, 'on turn.start')
    const c = newAutomation('z')
    parseAutoLine(c, 'on turn.start "Riprendi"')
    expect(triggered([a, b, c], turnEvents(f, t0, t1)[1]).map((x) => x.name)).toEqual(['x', 'y'])
  })
  it('reads and writes laps= and order= on the phase line', () => {
    const src = [
      'turns first=1',
      'round "Round"',
      'phase "Piazza" laps=3',
      'phase "Riprendi" laps=3 order=reverse',
      'phase "Mercato" mode=simultaneous'
    ]
    const s = parseTableSchema(src, [0])
    expect(s.bad).toEqual([])
    expect(s.flow!.phases).toEqual([
      { name: 'Piazza', mode: 'turn', steps: [], laps: 3 },
      { name: 'Riprendi', mode: 'turn', steps: [], laps: 3, order: 'reverse' },
      { name: 'Mercato', mode: 'simultaneous', steps: [] }
    ])
    expect(flowLines(s.flow!).slice(2)).toEqual(src.slice(2))
    // un ordine solo per le fasi a turno; niente giri nelle fasi automatiche
    const bad = (l: string): number => parseTableSchema([l], [0]).bad.length
    expect(bad('phase "X" mode=simultaneous order=reverse')).toBe(1)
    expect(bad('phase "X" mode=auto laps=2')).toBe(1)
    expect(bad('phase "X" laps=0')).toBe(1)
  })
})

const piece = (id: string, x: number, y: number): TablePiece =>
  ({
    id,
    kind: 'token',
    cards: [],
    shape: 'pawn',
    x,
    y,
    w: 10,
    h: 10,
    rotate: 0,
    faceUp: true
  }) as unknown as TablePiece

describe('on enter @common / @area, only in one phase', () => {
  const box = (x: number): AutoBox => ({
    x,
    y: 0,
    w: 100,
    h: 100,
    cx: x + 50,
    cy: 50,
    rotate: 0
  })
  const world: AutoWorld = {
    place: () => null,
    hands: () => [],
    random: () => 0,
    pieces: {
      areas: (seat) => (seat === null ? [box(0)] : [box(200 + seat * 200)]),
      tags: () => [],
      field: () => undefined
    }
  }
  const state = (phase: number): TableState =>
    ({
      pieces: [piece('p', 250, 50)],
      nextId: 5,
      flow: portaPortese,
      turn: {
        round: 1,
        phase,
        step: 0,
        lap: 0,
        active: 0,
        first: 0,
        played: [],
        passed: [],
        done: [],
        ended: false
      }
    }) as unknown as TableState
  it('fires when a piece enters the common area during that phase', () => {
    const a = newAutomation('Avanti')
    for (const l of ['on enter @common phase "Piazza"', 'end turn'])
      expect(parseAutoLine(a, l), l).toBe(true)
    expect(a.on[0]).toMatchObject({ kind: 'enter', ref: '@common', phase: 'Piazza' })
    const move = (s: TableState): TableState =>
      applyAction(s, { type: 'move', id: 'p', x: 50, y: 50, n: 1, at: '', by: '' })
    expect(placeEvents([a], state(0), move(state(0)), world, 2, 0)).toHaveLength(1)
    expect(placeEvents([a], state(1), move(state(1)), world, 2, 0)).toHaveLength(0)
  })
  it('keeps phase "…" in the line form', () => {
    const f = lineForm('on enter @common phase "Piazza"')!
    expect(f).toMatchObject({ trigger: 'enter', name: 'Piazza', within: 'phase' })
    expect(formLine(f)).toBe('on enter @common phase "Piazza"')
  })
})

describe('wizard: laps, order, counters and the new recipes', () => {
  const sets: WizardSet[] = [
    { name: 'Merci', kind: 'card', w: 63, h: 88, rows: [2, 2], dice: 0, headers: ['Name'] },
    { name: 'Dado', kind: 'die', w: 16, h: 16, rows: [1, 1, 1, 1, 1, 1], dice: 2, headers: [] }
  ]
  it('writes a Porta Portese round', () => {
    const text = wizardTable(
      {
        players: { min: 2, max: 4 },
        comps: [
          {
            set: 'Merci',
            use: true,
            area: 'common',
            hand: 0,
            leftover: 'deck',
            grid: { rows: 1, cols: 3, face: 'down' }
          },
          { set: 'Dado', use: true, area: 'common' }
        ],
        pieces: [{ shape: 'pawn', count: 3, area: 'player' }],
        counters: [{ name: 'Soldi', value: 5, area: 'player' }],
        flow: {
          ...wizardFlowDefaults(),
          phases: [
            {
              name: 'Piazza',
              mode: 'turn',
              steps: [],
              laps: 3,
              recipes: [
                { kind: 'dealAll', count: 2, deck: 'Merci' },
                { kind: 'roll', die: 'Dado' },
                { kind: 'reveal', deck: 'Merci' },
                { kind: 'advance', where: 'common' }
              ]
            },
            {
              name: 'Riprendi',
              mode: 'turn',
              steps: [],
              laps: 3,
              order: 'reverse',
              recipes: [{ kind: 'endAt', counter: 'Soldi', value: 30 }]
            }
          ]
        }
      },
      sets,
      {
        common: 'Common',
        player: 'Player',
        hand: 'Hand',
        discardsId: 'discards',
        tableId: 'table',
        discards: (s) => `${s} discards`,
        reshuffle: (s) => `Reshuffle ${s}`,
        endGame: (s) => `${s} runs out`
      }
    )
    expect(text).toContain('phase "Piazza" laps=3')
    expect(text).toContain('phase "Riprendi" laps=3 order=reverse')
    expect(text).toContain('counter ')
    expect(text).toMatch(/counter [\d.]+,[\d.]+ value=5 name=soldi "Soldi"/)
    expect(text).toContain('  on phase.start "Piazza"\n  deal 2 from=@merci "Hand" each')
    expect(text).toContain('  on turn.start "Piazza"\n  roll @dado\n  roll @dado-2')
    expect(text).toContain('  flip @merci-table face=up')
    expect(text).toContain('  on enter @common phase "Piazza"\n  end turn')
    expect(text).toContain('  on counter @soldi\n  if counter @soldi >= 30\n  end game')
    expect(tableProblems(text, ['Merci', 'Dado'])).toEqual([])
  })
})
