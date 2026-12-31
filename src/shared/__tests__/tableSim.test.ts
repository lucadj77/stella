import { describe, expect, it } from 'vitest'
import { parseBot, type BotWorld } from '../tableBot'
import type { TablePiece, TableState } from '../table'
import { simulateGame, summarize, type SimEvent, type SimSetup } from '../tableSim'
import type { AutoBox } from '../tableAuto'

// un mercato di 6 carte in fila (caselle 10x10): ogni turno il bot ne prende una; vince chi ha in
// mano la somma più alta
const box = (x: number): AutoBox => ({ x, y: 0, w: 10, h: 10, cx: x + 5, cy: 5, rotate: 0 })
const cells = Array.from({ length: 6 }, (_, k) => box(k * 10))
const card = (row: number): TablePiece =>
  ({
    id: `c${row}`,
    kind: 'card',
    cards: [{ set: 'S', row }],
    x: (row - 1) * 10 + 5,
    y: 5,
    w: 8,
    h: 8,
    rotate: 0,
    faceUp: true
  }) as TablePiece

const start = (): TableState => ({
  pieces: [1, 2, 3, 4, 5, 6].map(card),
  nextId: 100,
  players: 2,
  flow: {
    order: 'clockwise',
    first: 1,
    pass: false,
    roundLabel: 'Round',
    maxRounds: 3,
    phases: [{ name: 'Turno', mode: 'turn', steps: ['Prendi'] }]
  }
})

const handSum = (s: TableState, seat: number): number =>
  s.pieces
    .filter((p) => p.zone?.startsWith(`hand:${seat}:`))
    .reduce((n, p) => n + p.cards[0].row, 0)

const world: BotWorld = {
  place: (ref) => (ref === '@mercato' ? { kind: 'cells', cells } : null),
  hands: (seat) => [{ name: 'Mano', zone: `hand:${seat}:Mano` }],
  random: () => 0,
  score: (s, seat) => handSum(s, seat),
  pieces: {
    place: (ref) => world.place(ref, 0),
    areas: () => [],
    field: (c, col) => (col === 'v' ? String(c.row) : undefined),
    tags: () => [],
    cells: () => [],
    template: () => undefined
  }
}

const setup = (profile: string): SimSetup => ({
  automations: [],
  buttons: [],
  world,
  players: 2,
  bots: [parseBot(profile), parseBot(profile)],
  sheet: (s: TableState) => ({ rows: [], totals: [handSum(s, 0), handSum(s, 1)] })
})

describe('bot-only games', () => {
  it('plays a whole game and counts the scores', () => {
    const g = simulateGame(start(), setup('bot "G"\nrule\n  take 1 from=@mercato best=v'), 0)
    expect(g.ended).toBe(true)
    expect(g.rounds).toBe(3)
    // il primo prende 6, 4, 2; il secondo 5, 3, 1
    expect(g.totals).toEqual([12, 9])
    expect(g.rules[0]).toEqual({ '#1': 3 })
  })

  it('summarizes wins by seat and by position', () => {
    const s = setup('bot "G"\nrule\n  take 1 from=@mercato best=v')
    const games = [simulateGame(start(), s, 0), simulateGame(start(), s, 1)]
    const sum = summarize(games, 2)
    expect(sum.ended).toBe(2)
    expect(sum.seats.map((x) => x.wins)).toEqual([1, 1])
    expect(sum.byPosition).toEqual([2, 0])
    expect(sum.seats[0].mean).toBe(10.5)
  })

  it('stops a game that a block holds still', () => {
    const s = {
      ...setup('bot "G"\nrule\n  pass'),
      automations: [
        {
          name: 'Stop',
          on: [{ kind: 'step.end' as const, name: 'Prendi' }],
          conds: [],
          steps: [{ verb: 'block' as const, text: 'take a card first' }]
        }
      ]
    }
    const g = simulateGame(start(), s as never, 0)
    expect(g.ended).toBe(false)
    expect(g.stuck).toBe('take a card first')
  })
  it('tells the story of a game, move by move', () => {
    const events: SimEvent[] = []
    const s = { ...setup('bot "G"\nrule "Best card"\n  take 1 from=@mercato best=v') }
    const g = simulateGame(start(), { ...s, trace: (e) => events.push(e) }, 0)
    expect(g.totals).toEqual([12, 9])
    // sei mosse: una regola per turno, con la carta presa e i punti dopo
    const moves = events.filter((e) => e.kind === 'rule')
    expect(moves.map((e) => [e.round, e.seat, e.cards[0]?.row, e.totals])).toEqual([
      [1, 0, 6, [6, 0]],
      [1, 1, 5, [6, 5]],
      [2, 0, 4, [10, 5]],
      [2, 1, 3, [10, 8]],
      [3, 0, 2, [12, 8]],
      [3, 1, 1, [12, 9]]
    ])
    expect(moves[0].text).toBe('Best card')
    expect(moves[0].phase).toBe('Turno')
    // senza chi ascolta la partita è la stessa
    expect(simulateGame(start(), s, 0).totals).toEqual(g.totals)
  })

  it('ends the story with the reason of a stop', () => {
    const events: SimEvent[] = []
    const s = {
      ...setup('bot "G"\nrule\n  pass'),
      trace: (e: SimEvent) => events.push(e),
      automations: [
        {
          name: 'Stop',
          on: [{ kind: 'step.end' as const, name: 'Prendi' }],
          conds: [],
          steps: [{ verb: 'block' as const, text: 'take a card first' }]
        }
      ]
    }
    simulateGame(start(), s as never, 0)
    expect(events[events.length - 1]).toMatchObject({ kind: 'stuck', text: 'take a card first' })
  })
})
