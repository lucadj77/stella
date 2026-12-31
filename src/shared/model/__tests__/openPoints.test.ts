import { describe, expect, it } from 'vitest'
import type { LoadedSet } from '../../project'
import type { Template } from '../template'
import {
  newPointId,
  openByRow,
  openCount,
  parsePoints,
  placeOf,
  pointsJson,
  pointsText,
  type OpenPoint
} from '../openPoints'

const templates = [
  { name: 'card', labelField: 'name', width: 63, height: 88, front: [], back: [] },
  { name: 'token', width: 20, height: 20, front: [], back: [] }
] as unknown as Template[]
const set = (name: string, template: string, rows: string[][]): LoadedSet =>
  ({ name, template, data: { name, headers: ['name', 'amount'], rows } }) as unknown as LoadedSet
const sets = [
  set('Specimens', 'card', [
    ['Fox', '1'],
    ['Owl', '1'],
    ['Bee', '1'],
    ['Owl', '2']
  ]),
  set('Tokens', 'token', [
    ['x', '5'],
    ['y', '5']
  ])
]
const point = (over: Partial<OpenPoint>): OpenPoint => ({
  id: 'a',
  text: 'Too strong?',
  at: '2027-01-02T10:00:00.000Z',
  ...over
})

describe('open points', () => {
  it('reads the file and drops what it cannot use', () => {
    const list = parsePoints(
      JSON.stringify({
        points: [
          { id: 'a', set: 'Specimens', card: 'Fox', row: 1, text: ' Too strong? ', by: 'anna' },
          { id: 'a', text: 'Second with the same id' },
          { id: 'c', text: '   ' },
          { card: 'Fox', row: 2, text: 'A card without a set is a point of the project' },
          'nonsense'
        ]
      })
    )
    expect(list.map((p) => p.id)).toEqual(['a', 'a-', 'p3'])
    expect(list[0]).toMatchObject({ set: 'Specimens', card: 'Fox', row: 1, text: 'Too strong?' })
    expect(list[2].card).toBeUndefined()
    expect(parsePoints('not json')).toEqual([])
    // quello che si scrive si rilegge uguale
    expect(parsePoints(pointsJson(list))).toEqual(list)
  })

  it('finds the component again after rows have moved', () => {
    // la riga di allora ha ancora quel nome
    expect(placeOf(point({ set: 'Specimens', card: 'Bee', row: 3 }), sets, templates)).toEqual({
      kind: 'card',
      set: 'Specimens',
      row: 3,
      name: 'Bee'
    })
    // spostata: l'unica riga con quel nome
    expect(
      placeOf(point({ set: 'Specimens', card: 'Fox', row: 4 }), sets, templates)
    ).toMatchObject({ kind: 'card', row: 1 })
    // due con lo stesso nome e la riga non torna: non si tira a indovinare
    expect(placeOf(point({ set: 'Specimens', card: 'Owl', row: 1 }), sets, templates)).toEqual({
      kind: 'lost',
      set: 'Specimens',
      name: 'Owl'
    })
    expect(
      placeOf(point({ set: 'Specimens', card: 'Owl', row: 4 }), sets, templates)
    ).toMatchObject({ kind: 'card', row: 4 })
    // senza un campo per il nome valgono le lettere della riga
    expect(placeOf(point({ set: 'Tokens', card: 'B', row: 2 }), sets, templates)).toMatchObject({
      kind: 'card',
      row: 2,
      name: 'B'
    })
    expect(placeOf(point({ set: 'Tokens' }), sets, templates)).toEqual({
      kind: 'set',
      set: 'Tokens'
    })
    expect(placeOf(point({ set: 'Gone', card: 'Fox' }), sets, templates).kind).toBe('lost')
    expect(placeOf(point({}), sets, templates)).toEqual({ kind: 'project' })
  })

  it('counts the open ones by row and writes them as text', () => {
    const points = [
      point({ id: 'a', set: 'Specimens', card: 'Fox', row: 1, by: 'anna' }),
      point({ id: 'b', set: 'Specimens', card: 'Fox', row: 1, text: 'Art missing' }),
      point({ id: 'c', set: 'Specimens', card: 'Bee', row: 3, done: '2027-01-03T10:00:00.000Z' }),
      point({ id: 'd', text: 'Decide the name of the game' })
    ]
    expect([...openByRow(points, sets[0], sets, templates)]).toEqual([[1, 2]])
    expect(openCount(points)).toBe(3)
    expect(pointsText(points, sets, templates, { project: 'Project', done: 'done' })).toBe(
      'Specimens\n- [ ] Fox: Too strong? (anna)\n- [ ] Fox: Art missing\n- [x] Bee: Too strong?\n\n' +
        'Project\n- [ ] Decide the name of the game'
    )
    expect(newPointId(points, '2027-01-02T10:00:00.000Z')).toBe('p20270102100000')
  })
})
