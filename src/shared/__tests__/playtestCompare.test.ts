import { describe, expect, it } from 'vitest'
import { playtestJsonl, type PlaytestRecord } from '../playtest'
import { compareEntries, compareStats, compareTables, playedCards } from '../playtestCompare'
import type { TableAction, TableState } from '../table'
import type { PlaytestData } from '../playtestData'

const game = (
  started: string,
  totals: number[],
  first: number,
  extra: Partial<PlaytestRecord> = {}
): PlaytestRecord => ({
  game: 'Bottega',
  started,
  ended: new Date(Date.parse(started) + 30 * 60000).toISOString(),
  table: 'Bottega (Normale)',
  tableBase: 'Bottega',
  names: {},
  hands: {},
  actions: [],
  scores: { players: ['Anna', 'Bruno'], rows: [], totals },
  firstSeat: first,
  rounds: 6,
  ...extra
})

const data = (cost: string): PlaytestData => ({
  Artigiani: {
    headers: ['nome', 'costo'],
    rows: [
      ['Fabbro', cost],
      ['Sarta', '2']
    ],
    names: ['Fabbro', 'Sarta']
  }
})

describe('compare games', () => {
  const logs = [
    {
      name: '2026-12-10 20.00 Bottega',
      text: playtestJsonl(
        game('2026-12-10T20:00:00.000Z', [10, 8], 0, {
          data: data('3'),
          played: { Artigiani: [1] },
          feedback: {
            questions: [{ text: 'Fun?', kind: 'scale', min: 1, max: 5 }],
            answers: [
              { player: 'Anna', values: [4] },
              { player: 'Bruno', values: [2] }
            ]
          }
        }),
        'Stella table'
      )
    },
    {
      name: '2026-12-11 20.00 Bottega',
      text: playtestJsonl(
        game('2026-12-11T20:00:00.000Z', [7, 9], 0, {
          data: data('4'),
          played: { Artigiani: [1] },
          feedback: {
            questions: [{ text: 'Fun?', kind: 'scale', min: 1, max: 5 }],
            answers: [{ player: 'Anna', values: [5] }]
          }
        }),
        'Stella table'
      )
    },
    {
      name: '2026-12-11 21.00 Bottega bot',
      text:
        JSON.stringify({
          kind: 'Stella bot games',
          table: 'Bottega',
          started: '2026-12-11T21:00:00.000Z',
          profiles: ['A', 'B'],
          summary: {
            games: 10,
            ended: 10,
            stuck: [],
            rounds: { mean: 6, min: 6, max: 6 },
            seats: [],
            byPosition: []
          }
        }) + '\n'
    },
    { name: 'tts', text: '{"n":0,"action":"start","table":"Tabletop Simulator"}\n' }
  ]

  it('groups the logs by table, oldest first, with the data changes in between', () => {
    expect(compareTables(logs)).toEqual({ Bottega: 3 })
    const list = compareEntries(logs, 'Bottega')
    expect(list.map((e) => e.kind)).toEqual(['game', 'game', 'bots'])
    expect(list[0].changes).toBeUndefined()
    expect(list[1].changes?.changes).toEqual([
      {
        set: 'Artigiani',
        kind: 'changed',
        name: 'Fabbro',
        row: 1,
        fromRow: 1,
        fields: [{ column: 'costo', from: '3', to: '4' }]
      }
    ])
    expect(list[1].winners).toEqual([1])
  })

  it('counts wins by seat, the first player, the answers and the cards', () => {
    const s = compareStats(compareEntries(logs, 'Bottega'))
    expect(s.games).toBe(2)
    expect(s.minutes).toBe(30)
    expect(s.seats).toEqual([
      { wins: 1, mean: 8.5 },
      { wins: 1, mean: 8.5 }
    ])
    expect(s.firstWins).toEqual({ wins: 1, games: 2 })
    expect(s.questions[0]).toMatchObject({ text: 'Fun?', answers: 3, mean: 3.7 })
    expect(s.cards).toEqual([{ set: 'Artigiani', games: 2, never: ['Sarta'], always: ['Fabbro'] }])
  })
})

it('played cards: those the players moved, not the automations', () => {
  const card = (id: string, row: number, x: number): TableState['pieces'][number] => ({
    id,
    kind: 'card' as const,
    cards: [{ set: 'A', row }],
    x,
    y: 0,
    w: 10,
    h: 10,
    rotate: 0,
    faceUp: true
  })
  const start = {
    pieces: [card('a', 1, 0), card('b', 2, 50), card('c', 3, 100)],
    nextId: 4
  } as TableState
  const head = { at: '', by: 'Anna' }
  const actions = [
    { ...head, n: 1, type: 'move', id: 'a', x: 10, y: 10 },
    {
      ...head,
      n: 2,
      type: 'auto',
      id: '',
      name: 'Riempi',
      steps: [{ type: 'move', id: 'b', x: 60, y: 10 }]
    }
  ] as TableAction[]
  expect(playedCards(start, actions)).toEqual({ A: [1] })
})
