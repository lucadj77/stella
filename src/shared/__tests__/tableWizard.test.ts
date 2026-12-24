import { describe, expect, it } from 'vitest'
import { tableProblems } from '../tableCheck'
import {
  tableIsEmpty,
  wizardDecks,
  wizardDefaults,
  wizardFlowDefaults,
  wizardGrids,
  wizardId,
  wizardTable,
  type WizardSet,
  type WizardTexts
} from '../tableWizard'

const texts: WizardTexts = {
  common: 'Common',
  player: 'Player',
  hand: 'Hand',
  discardsId: 'discards',
  tableId: 'table',
  discards: (s) => `${s} discards`,
  reshuffle: (s) => `Reshuffle ${s}`,
  endGame: (s) => `${s} runs out`
}
const set = (name: string, kind: WizardSet['kind'], rows: number[], w = 63, h = 88): WizardSet => ({
  name,
  kind,
  w,
  h,
  rows,
  dice: kind === 'die' ? 1 : 0,
  headers: ['Name', 'Player']
})
const sets = [
  set('Market cards', 'card', [2, 2, 2, 2, 2, 2]),
  set('Boards', 'board', [1, 1, 1, 1], 150, 100),
  set('Map', 'board', [1], 300, 200),
  set('Coins', 'token', [10, 5], 20, 20),
  set('Die', 'die', [1, 1, 1, 1, 1, 1], 16, 16),
  set('Starter', 'card', [3, 3])
]
const names = sets.map((s) => s.name)

describe('table wizard', () => {
  it('makes simple names for references', () => {
    expect(wizardId('Carte Città')).toBe('carte-citta')
    expect(wizardId('!!')).toBe('x')
  })
  it('writes a table with decks, a market grid, discards and automations', () => {
    const text = wizardTable(
      {
        players: { min: 2, max: 4 },
        comps: [
          {
            ...wizardDefaults(sets[0]),
            hand: 3,
            grid: { rows: 1, cols: 4, face: 'up' },
            empty: 'reshuffle'
          },
          { ...wizardDefaults(sets[1]), area: 'player', perSeat: true },
          { ...wizardDefaults(sets[2]) },
          { ...wizardDefaults(sets[3]), count: 0 },
          { ...wizardDefaults(sets[4]) },
          { ...wizardDefaults(sets[5]), area: 'player', share: 'copy', empty: 'end' }
        ],
        pieces: [
          { shape: 'cube', count: 10, area: 'player' },
          { shape: 'pawn', count: 1, area: 'player' }
        ]
      },
      sets,
      texts
    )
    expect(tableProblems(text, names)).toEqual([])
    expect(text).toContain('card Map/1 0,0 name=map')
    expect(text).toContain('deck Market%20cards/1?side=back 0,210 name=market-cards "Market cards"')
    expect(text).toContain('zone 73,210 63x88 name=discards-market-cards')
    expect(text).toContain('grid market-cards-table')
    expect(text).toContain('fill market-cards-table all from=@market-cards face=up')
    expect(text).toContain('supply Coins/1')
    expect(text).not.toContain('count=10 name=coins-1')
    expect(text).toContain('card Boards/{seat} 0,0 name=boards')
    expect(text).toContain('deck Starter/1?side=back 0,110 name=starter each')
    expect(text).toContain('supply cube:{color}')
    expect(text).toMatch(/piece pawn:\{color\} [\d.]+,[\d.]+\n/)
    expect(text).toContain('area player "Player" size=160x90')
    expect(text).toContain('hand "Hand" others=back from=@market-cards count=3')
    expect(text).toContain('  shuffle @market-cards reshuffle=@discards-market-cards')
    expect(text).toContain('  on deck.empty @starter\n  end game')
  })
  it('divides a deck among the players and puts a grid on a board', () => {
    const text = wizardTable(
      {
        players: { min: 2, max: 2 },
        comps: [
          { ...wizardDefaults(sets[0]), area: 'player', share: 'divide' },
          { ...wizardDefaults(sets[2]) },
          { ...wizardDefaults(sets[5]), grid: { rows: 2, cols: 2, face: 'down', on: 'Map' } }
        ],
        pieces: []
      },
      sets,
      texts,
      (s) => (s === 'Map' ? { x: 12, y: 8, rows: 3, cols: 3, gap: 2 } : null)
    )
    expect(tableProblems(text, names)).toEqual([])
    expect(text).toContain('players 2\n')
    expect(text).toContain('name=market-cards leftover=box')
    expect(text).toContain('from=@market-cards count={FLOOR(12 / players)}')
    expect(text).toContain('grid starter-table 12,8 3x3 cell=Starter gap=2 snap on=@map')
  })
})

describe('empty tables', () => {
  it('tells an empty table from one with components', () => {
    expect(tableIsEmpty('players 1-4\narea common\n')).toBe(true)
    expect(tableIsEmpty('// mine\nplayers 2\ncolor #333 // green\narea player "Me"\n')).toBe(true)
    expect(tableIsEmpty('players 2\narea common\ndeck Cards 0,0\n')).toBe(false)
  })
  it('writes turns, phases, steps, recipes and scores', () => {
    const comps = [
      { ...wizardDefaults(sets[0]), grid: { rows: 1, cols: 4, face: 'up' as const } },
      { ...wizardDefaults(sets[5]), leftover: 'box' as const, hand: 2 }
    ]
    const a = { players: { min: 2, max: 4 }, comps, pieces: [] }
    expect(wizardDecks(a, sets)).toEqual(['Market cards'])
    expect(wizardGrids(a, sets)).toEqual(['Market cards'])
    const flow = {
      ...wizardFlowDefaults(),
      rounds: 8,
      first: 'random' as const,
      phases: [
        {
          name: 'Income',
          mode: 'auto' as const,
          steps: [],
          recipes: [{ kind: 'draw' as const, count: 1, deck: 'Market cards' }]
        },
        {
          name: 'Actions',
          mode: 'turn' as const,
          recipes: [],
          steps: [
            {
              name: 'Draw',
              recipes: [{ kind: 'draw' as const, count: 1, deck: 'Market cards' }]
            },
            {
              name: 'Buy',
              recipes: [
                { kind: 'mustPlay' as const },
                { kind: 'refill' as const, deck: 'Market cards' }
              ]
            }
          ]
        }
      ]
    }
    const text = wizardTable(
      {
        ...a,
        flow,
        scores: [
          { label: 'Cards', kind: 'count' },
          { label: 'Points', kind: 'sum', column: 'Name', set: 'Market cards' },
          { label: 'Bonus', kind: 'manual' }
        ]
      },
      sets,
      texts
    )
    expect(text).toContain('turns first=random')
    expect(text).toContain('round "Round" max=8')
    expect(text).toContain('phase "Income" mode=auto')
    expect(text).toContain('step "Buy"')
    expect(text).toContain('  on phase.start "Income"')
    expect(text).toContain('  deal 1 from=@market-cards "Hand"')
    expect(text).toContain('  refill @market-cards-table from=@market-cards face=up')
    expect(text).toContain('  if placed @area < 1')
    expect(text).toContain('score "Points" =SUM(area.Name, set="Market cards")')
    expect(tableProblems(text, names)).toEqual([])
    // un turno semplice: le ricette vanno al turno
    const simple = wizardTable(
      {
        ...a,
        flow: {
          ...wizardFlowDefaults(),
          phases: [
            {
              name: '',
              mode: 'turn',
              steps: [],
              recipes: [{ kind: 'mustPlay' }]
            }
          ]
        }
      },
      sets,
      texts
    )
    expect(simple).not.toContain('phase ')
    expect(simple).toContain('  on turn.end\n  if placed @area since=turn < 1')
    expect(tableProblems(simple, names)).toEqual([])
  })
})
